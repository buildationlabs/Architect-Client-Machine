import { NextRequest, NextResponse } from 'next/server';
import {
  getApifyRuntimeConfig,
  verifyApifyAccount,
  runApifyActor,
  startApifyActorChain,
  pollApifyRunWithFallback,
  processApifyWebhookDelivery,
  listRegisteredApifyActors,
  registerApifyActor,
  getApifyCostLedgerSummary,
  setApifyConcurrencyLimit,
  normaliseApifyDatasetItem,
  type ApifyActorCategory,
} from '../../../packages/integrations/providers/apify-client';

export async function GET() {
  const runtime = getApifyRuntimeConfig();
  const verification = await verifyApifyAccount();
  const registry = listRegisteredApifyActors();
  const ledger = getApifyCostLedgerSummary();

  return NextResponse.json({
    ok: true,
    configured: runtime.configured,
    userId: runtime.userId,
    tokenMasked: runtime.token
      ? `${runtime.token.slice(0, 12)}...${runtime.token.slice(-4)}`
      : null,
    webhookUrl: runtime.webhookUrl,
    accountRamLimitMb: runtime.accountRamLimitMb,
    maxConcurrency: runtime.maxConcurrency,
    creditBudgetUsd: runtime.creditBudgetUsd,
    accountVerification: verification,
    registry,
    ledger,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action || 'run-actor';

    // 1. Update sequential / parallel concurrency limit (16 GB RAM guardrail)
    if (action === 'set-concurrency') {
      const limit = setApifyConcurrencyLimit(Number(body.concurrencyLimit ?? 1));
      return NextResponse.json({
        ok: true,
        maxConcurrency: limit,
        ledger: getApifyCostLedgerSummary(),
      });
    }

    // 2. Register or update a plug-and-play Actor in the registry
    if (action === 'register-actor') {
      const {
        registryKey,
        actorId,
        label,
        category,
        description,
        defaultMemoryMbytes,
        personalData,
      } = body ?? {};
      if (!registryKey || !actorId) {
        return NextResponse.json(
          { ok: false, error: 'registryKey and actorId are required' },
          { status: 400 }
        );
      }
      const entry = registerApifyActor({
        registryKey: String(registryKey),
        actorId: String(actorId),
        label: String(label || registryKey),
        category: (category as ApifyActorCategory) || 'custom',
        description: String(description || 'Custom registered Apify Actor'),
        defaultMemoryMbytes: Number(defaultMemoryMbytes || 4096),
        defaultTimeoutSecs: 180,
        estimatedCostPerRunUsd: 0.05,
        estimatedCostPerItemUsd: 0.003,
        personalData: Boolean(personalData),
        defaultInput: {},
      });
      return NextResponse.json({
        ok: true,
        entry,
        registry: listRegisteredApifyActors(),
      });
    }

    // 3. Trigger an on-demand Sequential Actor Chain (e.g. Maps -> SERP -> Email Verify -> B2B/B2C)
    if (action === 'run-chain') {
      const stepKeys: string[] = Array.isArray(body.steps) && body.steps.length > 0
        ? body.steps
        : ['maps.scraper', 'serp.check', 'email.verification', 'b2c.planning'];
      const targetLeadCount = Number(body.targetLeadCount ?? 500);
      const concurrencyLimit = Number(body.concurrencyLimit ?? getApifyRuntimeConfig().maxConcurrency);
      const mode = body.mode === 'async-webhook' ? 'async-webhook' : 'sync-wait';
      const allowPersonalData = Boolean(body.allowPersonalData ?? true);

      const outcome = await startApifyActorChain({
        name: body.name || `On-Demand Lead Engine Chain (${targetLeadCount} leads target)`,
        steps: stepKeys.map((key) => ({
          registryKeyOrActorId: key,
          maxItems: Math.min(targetLeadCount, 50),
        })),
        targetLeadCount,
        concurrencyLimit,
        mode,
        allowPersonalData,
      });

      return NextResponse.json({
        ok: true,
        chain: outcome.chain,
        runs: outcome.runs,
        opportunities: outcome.opportunities,
        ledger: getApifyCostLedgerSummary(),
      });
    }

    // 4. Poll a pending run via `apify-client` fallback (if webhook did not arrive)
    if (action === 'poll-fallback') {
      const runId = String(body.runId || '');
      if (!runId) {
        return NextResponse.json(
          { ok: false, error: 'runId is required for polling fallback' },
          { status: 400 }
        );
      }
      const outcome = await pollApifyRunWithFallback(runId);
      return NextResponse.json({
        ok: outcome.ok,
        runRecord: outcome.runRecord,
        triggeredNextRun: outcome.triggeredNextRun ?? null,
        chain: outcome.chain ?? null,
        ledger: getApifyCostLedgerSummary(),
      });
    }

    // 5. Simulate / deliver a signed webhook event from the Admin UI for testing async chains
    if (action === 'simulate-webhook') {
      const runId = String(body.runId || '');
      if (!runId) {
        return NextResponse.json(
          { ok: false, error: 'runId is required' },
          { status: 400 }
        );
      }
      const outcome = await processApifyWebhookDelivery({
        eventId: body.eventId || `evt-${Date.now()}`,
        eventType: body.eventType || 'ACTOR.RUN.SUCCEEDED',
        resource: {
          id: runId,
          status: 'SUCCEEDED',
          defaultDatasetId: `ds-${runId}`,
        },
      });
      return NextResponse.json({
        ok: outcome.ok,
        duplicate: outcome.duplicate,
        idempotencyKey: outcome.idempotencyKey,
        runRecord: outcome.runRecord,
        triggeredNextRun: outcome.triggeredNextRun ?? null,
        chain: outcome.chain ?? null,
        ledger: getApifyCostLedgerSummary(),
      });
    }

    // 6. Default: Run a single Actor via the generic Actor Runner (`runApifyActor`)
    const { actorId, registryKey, input, mode, kind, targetLeadCount, allowPersonalData } = body ?? {};
    const targetKey = String(registryKey || actorId || '').trim();

    if (!targetKey) {
      return NextResponse.json(
        {
          ok: false,
          error: 'actorId or registryKey is required (e.g. "maps.scraper" or "username~actor-name")',
        },
        { status: 400 }
      );
    }

    const mappedMode =
      mode === 'async-webhook'
        ? 'async-webhook'
        : mode === 'latest-dataset'
          ? 'latest-dataset'
          : 'sync-wait';

    const result = await runApifyActor<Record<string, unknown>>({
      registryKeyOrActorId: targetKey,
      input: typeof input === 'object' && input ? input : {},
      mode: mappedMode,
      maxItems: Number(body.maxItems ?? 25),
      targetLeadCount: Number(targetLeadCount ?? 500),
      allowPersonalData: allowPersonalData !== false,
    });

    const defaultKind =
      kind === 'tender' || result.runRecord.category === 'b2b'
        ? 'tender'
        : 'planning';

    const normalised = result.items
      .map((item) =>
        normaliseApifyDatasetItem(item, result.runRecord.actorId, defaultKind)
      )
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return NextResponse.json({
      ok: result.ok,
      actorId: result.runRecord.actorId,
      registryKey: result.runRecord.registryKey,
      runRecord: result.runRecord,
      webhooksRegistered: result.webhooksRegistered,
      sourceMode: result.items.length > 0 ? 'live-apify' : 'empty',
      rawCount: result.items.length,
      normalisedCount: normalised.length,
      opportunities: normalised,
      ledger: getApifyCostLedgerSummary(),
      error: result.error,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to execute Apify Actor request',
      },
      { status: 500 }
    );
  }
}
