import { NextRequest, NextResponse } from 'next/server';
import {
  verifyApifyWebhookSignature,
  processApifyWebhookDelivery,
  getApifyRuntimeConfig,
  type ApifyWebhookPayload,
} from '../../../../packages/integrations/providers/apify-client';

/**
 * GET /api/apify/webhook
 * Returns webhook endpoint readiness & supported Apify event types.
 */
export async function GET() {
  const runtime = getApifyRuntimeConfig();
  return NextResponse.json({
    ok: true,
    endpoint: runtime.webhookUrl,
    supportedEventTypes: [
      'ACTOR.RUN.SUCCEEDED',
      'ACTOR.RUN.FAILED',
      'ACTOR.RUN.TIMED_OUT',
      'ACTOR.RUN.ABORTED',
    ],
    verificationHeader: 'X-Apify-Webhook-Secret',
    idempotency: 'Deduplicated by eventId + runId + eventType',
  });
}

/**
 * POST /api/apify/webhook
 * Receives per-run HTTP webhooks registered dynamically via `apify-client`.
 * - Verifies `X-Apify-Webhook-Secret` header
 * - Enforces idempotency on duplicate deliveries
 * - Updates run status & cost ledger
 * - Automatically triggers the next step in the sequential Actor Chain
 */
export async function POST(req: NextRequest) {
  try {
    const secretHeader =
      req.headers.get('x-apify-webhook-secret') ||
      req.headers.get('X-Apify-Webhook-Secret');

    if (!verifyApifyWebhookSignature(secretHeader)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Unauthorized: Invalid or missing X-Apify-Webhook-Secret header',
        },
        { status: 401 }
      );
    }

    const payload = (await req.json()) as ApifyWebhookPayload;
    if (!payload || typeof payload !== 'object' || !payload.eventType) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Bad Request: Missing Apify webhook eventType payload',
        },
        { status: 400 }
      );
    }

    const outcome = await processApifyWebhookDelivery(payload);

    return NextResponse.json({
      ok: outcome.ok,
      duplicate: outcome.duplicate,
      idempotencyKey: outcome.idempotencyKey,
      runRecord: outcome.runRecord,
      triggeredNextRun: outcome.triggeredNextRun ?? null,
      chain: outcome.chain ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Webhook processing failed',
      },
      { status: 500 }
    );
  }
}
