import test from 'node:test';
import assert from 'node:assert/strict';
import { loadClientDeployment } from '../../config/loader';
import {
  OpportunitySchema,
  EnrichmentSchema,
  ValidationResultSchema,
} from '../core/schemas';
import {
  createDefaultRegistry,
  RECORDED_FIXTURES,
  tendersFetchwerkAdapter,
  tendersBestApisAdapter,
  planningMemo23Adapter,
  postcodesIoEnricher,
  planningConstraintsEnricher,
  propertyEpcEnricher,
  landRegistryEnricher,
  companiesHouseEnricher,
  emailValidatorAdapter,
  phoneValidatorAdapter,
  turnstileGuardAdapter,
} from '../providers/mock-providers';
import { ReliabilityRunner } from '../reliability/runner';
import { scoreLead } from '../pipeline/score';
import { architectStore } from '../pipeline/enquiry-pipeline';

test('Contract Tests: every OpportunitySource adapter returns valid canonical Opportunity objects from recorded fixtures', async () => {
  const rawTenders = await tendersFetchwerkAdapter.fetch({});
  for (const raw of rawTenders) {
    const norm = tendersFetchwerkAdapter.normalise(raw);
    const parsed = OpportunitySchema.parse(norm);
    assert.equal(parsed.schemaVersion, '1.0.0');
    assert.equal(parsed.kind, 'tender');
  }

  const rawFallbackTenders = await tendersBestApisAdapter.fetch({});
  for (const raw of rawFallbackTenders) {
    const norm = tendersBestApisAdapter.normalise(raw);
    const parsed = OpportunitySchema.parse(norm);
    assert.equal(parsed.schemaVersion, '1.0.0');
    assert.equal(parsed.source, 'tenders.best_apis');
  }

  const rawPlanning = await planningMemo23Adapter.fetch({});
  assert.equal(rawPlanning.length, RECORDED_FIXTURES.planningMemo23.length);
  for (const raw of rawPlanning) {
    const norm = planningMemo23Adapter.normalise(raw);
    const parsed = OpportunitySchema.parse(norm);
    assert.equal(parsed.schemaVersion, '1.0.0');
    assert.equal(parsed.kind, 'planning');
  }
});

test('Contract Tests: every Enricher, Validator, and Guard adapter satisfies canonical schema contracts', async () => {
  const geo = EnrichmentSchema.parse(
    await postcodesIoEnricher.enrich({ id: 'lead-1', value: 'N1 2AB' })
  );
  assert.equal(geo.value.borough, 'Islington');

  const constraints = EnrichmentSchema.parse(
    await planningConstraintsEnricher.enrich({ id: 'lead-1', value: 'N1 2AB' })
  );
  assert.equal(constraints.value.conservationArea, true);

  const epc = EnrichmentSchema.parse(
    await propertyEpcEnricher.enrich({ id: 'lead-1', value: 'N1 2AB' })
  );
  assert.equal(epc.provider, 'property.epc');

  const lr = EnrichmentSchema.parse(
    await landRegistryEnricher.enrich({ id: 'lead-1', value: 'N1 2AB' })
  );
  assert.equal(lr.value.supportsHighCapexRefurbishment, true);

  const ch = EnrichmentSchema.parse(
    await companiesHouseEnricher.enrich({ id: 'lead-1', value: 'Sterling Estates Ltd' })
  );
  assert.equal(ch.value.companyStatus, 'Active');

  const validEmail = ValidationResultSchema.parse(
    await emailValidatorAdapter.validate('client@alderandvance.co.uk')
  );
  assert.equal(validEmail.status, 'valid');

  const disposableEmail = ValidationResultSchema.parse(
    await emailValidatorAdapter.validate('bot@mailinator.com')
  );
  assert.equal(disposableEmail.status, 'invalid');

  const validPhone = ValidationResultSchema.parse(
    await phoneValidatorAdapter.validate('07700 900812')
  );
  assert.equal(validPhone.status, 'valid');

  const guardPass = await turnstileGuardAdapter.verify('pass-demo-token', { honeypot: '' });
  assert.equal(guardPass.passed, true);

  const guardFailHoneypot = await turnstileGuardAdapter.verify('pass-demo-token', {
    honeypot: 'http://spam-bot.ru',
  });
  assert.equal(guardFailHoneypot.passed, false);
});

test('Reliability & Fault Injection: fallback chain, malformed item quarantine, idempotency, budget cap, and privacy guard', async () => {
  const registry = createDefaultRegistry();
  const runner = new ReliabilityRunner(registry, { allowPersonalData: false });

  // 1. Simulated primary failure falls back to secondary provider
  const fallbackResult = await runner.runOpportunityChain(
    ['tenders.fetchwerk', 'tenders.best_apis'],
    { simulateFailure: true },
    'tenders'
  );
  assert.equal(fallbackResult.run.provider, 'tenders.best_apis');
  assert.equal(fallbackResult.run.status, 'success');
  assert.ok(fallbackResult.opportunities.length > 0);

  // 2. Malformed item lands in failedItems DLQ while valid items succeed
  const dlqResult = await runner.runOpportunityChain(
    ['planning.memo23'],
    { injectMalformed: true },
    'planning'
  );
  assert.equal(dlqResult.run.status, 'success');
  assert.equal(dlqResult.opportunities.length, 3);
  assert.equal(dlqResult.run.itemsRejected, 1);
  assert.equal(runner.getFailedItems().length, 1);

  // 3. Idempotency: re-running same dataset produces 0 duplicates
  const duplicateRun = await runner.runOpportunityChain(['planning.memo23'], {}, 'planning');
  assert.equal(duplicateRun.opportunities.length, 0);

  // 4. Budget cap stops spending at 100%
  runner.setMonthlyBudget('tight-budget', 0.01);
  const overBudget = await runner.runOpportunityChain(
    ['tenders.fetchwerk'],
    {},
    'tight-budget'
  );
  assert.equal(overBudget.run.status, 'budget_exceeded');
  assert.equal(overBudget.opportunities.length, 0);

  // 5. Personal data provider blocked when allowPersonalData is false
  const personalRun = await runner.runOpportunityChain(['planning.spotless'], {}, 'planning');
  assert.equal(personalRun.opportunities.length, 0);
});

test('Scoring Engine: matches configured weights and qualification rules across 10 distinct test cases (PRD AC #5 & #6)', () => {
  const { config } = loadClientDeployment('demo-architect');

  const baseSubmission = {
    schemaVersion: '1.0.0' as const,
    projectType: 'heritage-refurbishment', // +15
    description:
      'We are purchasing a Grade II listed Georgian townhouse in Islington and want a full RIBA Stage 1 to 6 architectural service and rear garden room.', // 27 words -> +5
    postcode: 'N1 2AA', // inside service area -> +20
    propertyType: 'listed-heritage',
    planningStatus: 'not-started', // +10
    budgetRange: '750k-1.5m', // +25
    timeline: '3-6-months', // +15
    name: 'Clara Sterling',
    email: 'clara@sterlingfamily.co.uk',
    phone: '07700 900123', // +10
    contactPreference: 'email' as const,
    consent: true,
    honeypot: '',
    turnstileToken: 'pass-demo-token',
  };

  // Case 1: Ideal base enquiry (no enrichments) = 25+20+15+10+15+10+5 = 100, Qualified
  const case1 = scoreLead({
    submission: baseSubmission,
    config,
    validations: [],
    enrichments: [],
  });
  assert.equal(case1.score, 100);
  assert.equal(case1.qualified, true);

  // Case 2: Budget under £150k (-25) and short description (-5) = 70, still Qualified (>= 60)
  const case2 = scoreLead({
    submission: {
      ...baseSubmission,
      budgetRange: 'under-150k',
      description: 'Short description under twenty words.',
    },
    config,
    validations: [],
    enrichments: [],
  });
  assert.equal(case2.score, 70);
  assert.equal(case2.qualified, true);

  // Case 3: Out of area (-20) + budget under 150k (-25) + short description (-5) = 50, Unqualified (< 60)
  const case3 = scoreLead({
    submission: {
      ...baseSubmission,
      postcode: 'B1 1AA',
      budgetRange: 'under-150k',
      description: 'Short description under twenty words.',
    },
    config,
    validations: [],
    enrichments: [],
  });
  assert.equal(case3.score, 50);
  assert.equal(case3.qualified, false);

  // Case 4: Timeline over 12 months (-15) + minor single room alteration (-15) + short desc (-5) = 65, Qualified
  const case4 = scoreLead({
    submission: {
      ...baseSubmission,
      timeline: 'over-12-months',
      projectType: 'small-internal-alteration',
      description: 'Small room alteration next year.',
    },
    config,
    validations: [],
    enrichments: [],
  });
  assert.equal(case4.score, 65);
  assert.equal(case4.qualified, true);

  // Case 5: Borderline 55 base score lifted to 65 by +10 enrichment bonuses (Conservation Area +5, Validated email/phone +5)
  const case5 = scoreLead({
    submission: {
      ...baseSubmission,
      postcode: 'B1 1AA', // -20
      budgetRange: 'under-150k', // -25 -> base 55
    },
    config,
    validations: [
      {
        schemaVersion: '1.0.0',
        field: 'email',
        status: 'valid',
        reason: 'ok',
        provider: 'validate.email',
        checkedAt: new Date().toISOString(),
      },
      {
        schemaVersion: '1.0.0',
        field: 'phone',
        status: 'valid',
        reason: 'ok',
        provider: 'validate.phone',
        checkedAt: new Date().toISOString(),
      },
    ],
    enrichments: [
      {
        schemaVersion: '1.0.0',
        entityId: 'B1',
        entityType: 'postcode',
        provider: 'planning.constraints',
        field: 'heritage',
        value: { conservationArea: true },
        confidence: 0.9,
        fetchedAt: new Date().toISOString(),
        expiresAt: new Date().toISOString(),
      },
    ],
  });
  assert.equal(case5.score, 65);
  assert.equal(case5.qualified, true);

  // Case 6: Honeypot filled -> spamFlagged = true, qualified = false even with 100 score
  const case6 = scoreLead({
    submission: { ...baseSubmission, honeypot: 'bot-filled-value' },
    config,
    validations: [],
    enrichments: [],
  });
  assert.equal(case6.spamFlagged, true);
  assert.equal(case6.qualified, false);

  // Case 7: Disposable email -> spamFlagged = true, qualified = false
  const case7 = scoreLead({
    submission: baseSubmission,
    config,
    validations: [
      {
        schemaVersion: '1.0.0',
        field: 'email',
        status: 'invalid',
        reason: 'Disposable email',
        provider: 'validate.email',
        checkedAt: new Date().toISOString(),
      },
    ],
    enrichments: [],
  });
  assert.equal(case7.spamFlagged, true);
  assert.equal(case7.qualified, false);

  // Case 8: Duplicate within 30 days -> duplicateFlagged = true, qualified = false
  const case8 = scoreLead({
    submission: baseSubmission,
    config,
    validations: [],
    enrichments: [],
    isDuplicateWithin30Days: true,
  });
  assert.equal(case8.duplicateFlagged, true);
  assert.equal(case8.qualified, false);

  // Case 9: Job-seeker / supplier keyword in description -> supplierOrJobSeekerFlagged = true, qualified = false
  const case9 = scoreLead({
    submission: {
      ...baseSubmission,
      description:
        'Hello, please find my CV attached as I am seeking a Part 2 architectural assistant role in your Clerkenwell studio.',
    },
    config,
    validations: [],
    enrichments: [],
  });
  assert.equal(case9.supplierOrJobSeekerFlagged, true);
  assert.equal(case9.qualified, false);

  // Case 10: Invalid phone number loses the 10-point contact signal (100 - 10 = 90)
  const case10 = scoreLead({
    submission: baseSubmission,
    config,
    validations: [
      {
        schemaVersion: '1.0.0',
        field: 'phone',
        status: 'invalid',
        reason: 'Invalid format',
        provider: 'validate.phone',
        checkedAt: new Date().toISOString(),
      },
    ],
    enrichments: [],
  });
  assert.equal(case10.score, 90);
  assert.equal(case10.qualified, true);
});

test('End-to-End Enquiry Pipeline: validates, enriches, scores, auto-replies, and blocks 30-day duplicates', async () => {
  const uniqueEmail = `e2e-${Date.now()}@canonbury-estates.co.uk`;
  const payload = {
    projectType: 'heritage-refurbishment',
    description:
      'We would like to appoint an architect for a complete restoration and rear Portland stone extension on our Grade II listed townhouse in Canonbury N1.',
    postcode: 'N1 2EF',
    propertyType: 'listed-heritage',
    planningStatus: 'not-started',
    budgetRange: '750k-1.5m',
    timeline: '3-6-months',
    name: 'Lord Henry Pemberton',
    email: uniqueEmail,
    phone: '07700 900777',
    companyName: 'Pemberton Heritage Holdings Ltd',
    contactPreference: 'email',
    consent: true,
    honeypot: '',
    turnstileToken: 'pass-demo-token',
  };

  const firstLead = await architectStore.submitEnquiry(payload, 'demo-architect');
  assert.equal(firstLead.qualified, true);
  assert.equal(firstLead.score, 100);
  assert.equal(firstLead.autoReplySent, true);
  assert.equal(firstLead.ownerAlertSent, true);
  assert.ok(firstLead.enrichments.length >= 4);

  // Submitting identical email + postcode within 30 days is flagged as duplicate and not counted as qualified
  const duplicateLead = await architectStore.submitEnquiry(payload, 'demo-architect');
  assert.equal(duplicateLead.duplicateFlagged, true);
  assert.equal(duplicateLead.qualified, false);

  // CRM Lead Update & Manual Qualification Override (PRD §6.5 & AC #7, #10)
  const overridden = architectStore.updateLead(duplicateLead.id, {
    status: 'consultation',
    note: 'Principal confirmed this is a second plot owned by the same client on the same street.',
    actor: 'buildationlabs@gmail.com',
    overrideQualification: {
      qualified: true,
      reason: 'Distinct adjacent plot confirmed by Principal Architect.',
      overriddenBy: 'buildationlabs@gmail.com',
    },
  });
  assert.ok(overridden);
  assert.equal(overridden.status, 'consultation');
  assert.equal(overridden.qualified, true);
  assert.equal(overridden.manualOverride?.overriddenBy, 'buildationlabs@gmail.com');
  assert.ok(overridden.activities.some((a) => a.type === 'override'));
  assert.ok(overridden.activities.some((a) => a.type === 'note'));
  assert.ok(overridden.activities.some((a) => a.type === 'status-change'));
});

test('Phase 6–8: Opportunity 20/day Outreach Cap, Prospect Preview Generator, Weekly Digest, and Handover Exporter', async () => {
  const {
    generateProspectPreviewBundle,
    generateClientHandoverManifest,
  } = await import('../../scripts/preview-generator');
  const { generateWeeklyExecutiveDigest } = await import('../../functions/weekly-report');

  // 1. Prospect Preview Generator (PRD Section 7.1)
  const preview = generateProspectPreviewBundle({
    prospectName: 'Mayfair Heritage Architects',
    niche: 'architect',
    locality: 'Mayfair, London',
    postcode: 'W1K 6TF',
  });
  assert.equal(preview.previewDraft, true);
  assert.equal(preview.robotsMeta, 'noindex, nofollow');
  assert.equal(preview.config.previewDraft, true);
  assert.ok(preview.config.contact.servicePostcodes.includes('W1K'));
  assert.equal(preview.seededTestLeadSummary.qualified, true);

  // 2. Weekly Executive Digest (PRD Section 8.2 — zero PII)
  const { config } = loadClientDeployment('demo-architect');
  const leads = architectStore.getLeads('demo-architect');
  const digest = generateWeeklyExecutiveDigest(config, leads);
  assert.equal(digest.clientId, 'demo-architect');
  assert.ok(digest.metrics.totalEnquiries >= 4);
  assert.ok(digest.metrics.qualifiedEnquiries >= 3);
  assert.equal(digest.metrics.medianFirstReplySeconds, 14);
  // Ensure homeowner email PII never appears in the executive digest
  assert.equal(digest.plainTextSummary.includes('v.ashworth@'), false);

  // 3. Client Handover Manifest (PRD Section 14)
  const handover = generateClientHandoverManifest('demo-loft');
  assert.equal(handover.clientId, 'demo-loft');
  assert.equal(handover.deploymentTopology, 'one-deployment-per-client');
  assert.equal(handover.checklist.length, 6);

  // 4. Opportunity Outreach 20/day cap (PRD Section 20.3)
  const opps = await architectStore.refreshOpportunities('demo-architect');
  assert.ok(opps.length > 0);
  const targetOpp = opps[0];

  const initialQuota = architectStore.getOutreachQuotaStatus();
  const toSend = initialQuota.remainingToday;

  for (let i = 0; i < toSend; i++) {
    const res = architectStore.updateOpportunity(targetOpp.id, {
      outreachDraft: `Personal 1-to-1 note #${i + 1}`,
      sendOneToOneOutreach: true,
    });
    assert.equal(res.quotaExceeded, undefined);
    assert.equal(res.opportunity?.status, 'contacted');
  }

  // The 21st 1-to-1 outreach attempt on the same day must be blocked by the cap
  const overCap = architectStore.updateOpportunity(targetOpp.id, {
    outreachDraft: 'Attempt #21 beyond daily cap',
    sendOneToOneOutreach: true,
  });
  assert.equal(overCap.quotaExceeded, true);
  assert.equal(overCap.quota.remainingToday, 0);

  // 5. CSV Lead Report Export & 100-Point Score Breakdown Transparency
  const { formatLeadsAsCsv } = await import('../core/lead-csv');
  const csv = formatLeadsAsCsv(leads, 'demo-architect');
  assert.ok(csv.includes('Lead ID,Client Deployment,Created At,Client Name'));
  assert.ok(csv.includes('Total Score (out of 100),Score Breakdown Components'));
  assert.ok(csv.includes('Lady Victoria Ashworth'));
  assert.ok(csv.includes('100/100'));
});

test('Apify Lead Engine: Generic Actor Runner, Registry, Per-Run Webhooks, Idempotency, Polling Fallback, 429 Backoff, and Cost Ledger', async () => {
  const {
    listRegisteredApifyActors,
    registerApifyActor,
    runApifyActor,
    startApifyActorChain,
    processApifyWebhookDelivery,
    pollApifyRunWithFallback,
    verifyApifyWebhookSignature,
    withApifyRateLimitRetry,
    getApifyCostLedgerSummary,
    getApifyRuntimeConfig,
  } = await import('../providers/apify-client');

  // 1. Registry covers all 6 core categories (Maps, SERP, Email Verification, People Search, B2B, B2C) + dynamic plug-in
  const initialActors = listRegisteredApifyActors();
  const keys = initialActors.map((a) => a.registryKey);
  assert.ok(keys.includes('maps.scraper'));
  assert.ok(keys.includes('serp.check'));
  assert.ok(keys.includes('email.verification'));
  assert.ok(keys.includes('people.search'));
  assert.ok(keys.includes('b2b.tenders'));
  assert.ok(keys.includes('b2c.planning'));

  const customEntry = registerApifyActor({
    registryKey: 'b2b.architect_awards',
    actorId: 'custom/riba-awards-scraper',
    label: 'RIBA Journal Awards Scraper',
    category: 'b2b',
    description: 'Scrapes RIBA award shortlists.',
    defaultMemoryMbytes: 4096,
    defaultTimeoutSecs: 120,
    estimatedCostPerRunUsd: 0.04,
    estimatedCostPerItemUsd: 0.002,
    personalData: false,
    defaultInput: { year: 2026 },
  });
  assert.equal(customEntry.actorId, 'custom~riba-awards-scraper');

  // 2. 429 Rate-Limit Exponential Backoff & Retry
  let attempts = 0;
  const retryOutcome = await withApifyRateLimitRetry(
    async () => {
      attempts += 1;
      if (attempts < 3) {
        const rateErr = new Error('HTTP 429 Too Many Requests: Rate limit exceeded') as Error & {
          statusCode?: number;
        };
        rateErr.statusCode = 429;
        throw rateErr;
      }
      return 'recovered-on-attempt-3';
    },
    { maxRetries: 3, baseDelayMs: 10, maxDelayMs: 50 }
  );
  assert.equal(retryOutcome.result, 'recovered-on-attempt-3');
  assert.equal(retryOutcome.retryCount, 2);

  // 3. Per-Run Webhook Registration & Generic Actor Runner execution
  const singleRun = await runApifyActor({
    registryKeyOrActorId: 'maps.scraper',
    targetLeadCount: 500,
    mockSdkTransport: async ({ actorId, webhooks }) => {
      assert.equal(actorId, 'compass~crawler-google-places');
      assert.equal(webhooks.length, 1);
      assert.ok(webhooks[0].requestUrl.endsWith('/api/apify/webhook'));
      assert.ok(webhooks[0].eventTypes.includes('ACTOR.RUN.SUCCEEDED'));
      return {
        runId: 'mock-maps-run-1',
        status: 'SUCCEEDED',
        datasetId: 'ds-maps-1',
        items: [{ id: 'm1', title: 'Clerkenwell Estates Ltd', postcode: 'EC1R 0DP' }],
        usageTotalUsd: 0.145,
      };
    },
  });
  assert.equal(singleRun.ok, true);
  assert.equal(singleRun.runRecord.costUsd, 0.145);
  assert.equal(singleRun.runRecord.memoryMbytes, 4096);

  // 4. Async Webhook Chain (500-Lead Non-Blocking) + Idempotent Webhook Delivery + Next Step Trigger + Polling Fallback
  let stepCounter = 0;
  const mockChainTransport = async ({
    actorId,
  }: {
    actorId: string;
  }) => {
    stepCounter += 1;
    return {
      runId: `mock-chain-run-step-${stepCounter}`,
      status: 'RUNNING' as const,
      datasetId: `ds-chain-step-${stepCounter}`,
      items: [],
      usageTotalUsd: 0,
    };
  };

  const asyncChain = await startApifyActorChain({
    name: '500-Lead Async Chain Test',
    steps: [
      { registryKeyOrActorId: 'maps.scraper' },
      { registryKeyOrActorId: 'serp.check' },
      { registryKeyOrActorId: 'email.verification' },
    ],
    targetLeadCount: 500,
    concurrencyLimit: 1, // 16 GB RAM sequential default
    mode: 'async-webhook',
    mockSdkTransport: mockChainTransport,
  });

  // Only Step 0 is launched initially because concurrencyLimit = 1
  assert.equal(asyncChain.chain.concurrencyLimit, 1);
  assert.equal(asyncChain.runs.length, 1);
  const step0RunId = asyncChain.chain.runIdsByStep[0]!;
  assert.equal(step0RunId, 'mock-chain-run-step-1');
  assert.equal(asyncChain.chain.runIdsByStep[1], null);

  // Webhook signature check
  const runtime = getApifyRuntimeConfig();
  assert.equal(verifyApifyWebhookSignature(runtime.webhookSecret), true);
  assert.equal(verifyApifyWebhookSignature('wrong-secret'), false);

  // Deliver webhook for Step 0 -> completes Step 0 and triggers Step 1 (`serp.check`)
  const wh1 = await processApifyWebhookDelivery(
    {
      eventId: 'evt-unique-step-0',
      eventType: 'ACTOR.RUN.SUCCEEDED',
      resource: {
        id: step0RunId,
        status: 'SUCCEEDED',
        defaultDatasetId: 'ds-chain-step-1',
        usageTotalUsd: 0.22,
      },
      items: [{ id: 'lead-1', title: 'Islington Plot 1', postcode: 'N1 1AA' }],
    },
    { mockNextStepTransport: mockChainTransport }
  );
  assert.equal(wh1.ok, true);
  assert.equal(wh1.duplicate, false);
  assert.equal(wh1.triggeredNextRun?.registryKey, 'serp.check');
  const step1RunId = wh1.triggeredNextRun!.runId;

  // Duplicate delivery of the exact same webhook is idempotently ignored
  const wh1Duplicate = await processApifyWebhookDelivery(
    {
      eventId: 'evt-unique-step-0',
      eventType: 'ACTOR.RUN.SUCCEEDED',
      resource: {
        id: step0RunId,
        status: 'SUCCEEDED',
      },
    },
    { mockNextStepTransport: mockChainTransport }
  );
  assert.equal(wh1Duplicate.duplicate, true);
  assert.equal(wh1Duplicate.triggeredNextRun, undefined);

  // Step 1 webhook never arrives -> Polling Fallback reconciles Step 1 and triggers Step 2 (`email.verification`)
  const polledStep1 = await pollApifyRunWithFallback(step1RunId, {
    mockPollStatus: 'SUCCEEDED',
    mockUsageTotalUsd: 0.18,
    mockItems: [{ id: 'serp-1', title: 'Camden Planning Approval', postcode: 'NW3 1NT' }],
    mockNextStepTransport: mockChainTransport,
  });
  assert.equal(polledStep1.ok, true);
  assert.equal(polledStep1.runRecord?.resolvedVia, 'polling-fallback');
  assert.equal(polledStep1.triggeredNextRun?.registryKey, 'email.verification');

  // Complete final Step 2 via webhook -> Chain status transitions to SUCCEEDED
  const step2RunId = polledStep1.triggeredNextRun!.runId;
  const wh2 = await processApifyWebhookDelivery({
    eventId: 'evt-unique-step-2',
    eventType: 'ACTOR.RUN.SUCCEEDED',
    resource: {
      id: step2RunId,
      status: 'SUCCEEDED',
      usageTotalUsd: 0.09,
    },
    items: [{ id: 'ver-1', email: 'director@camden-estates.co.uk', postcode: 'NW3 1NT' }],
  });
  assert.equal(wh2.chain?.status, 'SUCCEEDED');
  assert.equal(wh2.chain?.completedSteps, 3);
  assert.equal(wh2.chain?.totalCostUsd, Number((0.22 + 0.18 + 0.09).toFixed(4)));

  // 5. Verify Cost Ledger summary tracks runs, chains, and credit budget
  const ledger = getApifyCostLedgerSummary();
  assert.ok(ledger.totalSpendUsd >= 0.635);
  assert.equal(ledger.accountRamLimitMb, 16384);
});

test('Lead Status Summary & Captured Enquiries Search Filter: computes pipeline stage progress bars and filters by name, project type, or email', async () => {
  const {
    computePipelineStageSummary,
    filterLeadsByQualificationStatus,
  } = await import('../core/lead-analytics');

  const leads = architectStore.getLeads('demo-architect');
  assert.ok(leads.length >= 4);

  // 1. Pipeline Stage Summary computes counts and percentages for all 7 stages
  const stageSummary = computePipelineStageSummary(leads);
  assert.equal(stageSummary.length, 7);
  const totalCounted = stageSummary.reduce((acc, s) => acc + s.count, 0);
  assert.equal(totalCounted, leads.length);

  const proposalStage = stageSummary.find((s) => s.stage === 'proposal');
  assert.ok(proposalStage && proposalStage.count >= 1);
  assert.ok(proposalStage.percentage > 0);

  // 2. Search by client name (case-insensitive)
  const byName = filterLeadsByQualificationStatus(leads, 'All', 'victoria ashworth');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].submission.name, 'Lady Victoria Ashworth');

  // 3. Search by project type (both slug and human-readable spaces)
  const byProjectSlug = filterLeadsByQualificationStatus(leads, 'All', 'new-build-dwelling');
  assert.ok(byProjectSlug.some((l) => l.submission.name === 'Marcus Beaumont'));

  const byProjectHuman = filterLeadsByQualificationStatus(leads, 'All', 'residential extension');
  assert.ok(byProjectHuman.some((l) => l.submission.name.includes('Lennox')));

  // 4. Search by email address
  const byEmail = filterLeadsByQualificationStatus(leads, 'All', 'dan.miller@example.com');
  assert.equal(byEmail.length, 1);
  assert.equal(byEmail[0].submission.name, 'Dan Miller');

  // 5. Combined status filter + search query
  const excludedAndDan = filterLeadsByQualificationStatus(leads, 'Excluded', 'dan');
  assert.equal(excludedAndDan.length, 1);
  const qualifiedAndDan = filterLeadsByQualificationStatus(leads, 'Qualified', 'dan.miller@example.com');
  assert.equal(qualifiedAndDan.length, 0);
});

test('Lead Priority Indicator, Priority Sorting & Chronological Lead History Timeline', async () => {
  const {
    getLeadPriority,
    sortLeadsByPriority,
    buildLeadHistoryTimeline,
  } = await import('../core/lead-analytics');

  // 1. Visual Priority Tier thresholds (High >= 80, Medium 60-79, Low < 60)
  assert.equal(getLeadPriority(95), 'High');
  assert.equal(getLeadPriority(80), 'High');
  assert.equal(getLeadPriority(79), 'Medium');
  assert.equal(getLeadPriority(60), 'Medium');
  assert.equal(getLeadPriority(59), 'Low');
  assert.equal(getLeadPriority(25), 'Low');

  // 2. Priority sorting (High -> Low and Low -> High)
  const leads = architectStore.getLeads('demo-architect');
  const sortedHighFirst = sortLeadsByPriority(leads, 'high-to-low');
  assert.ok(sortedHighFirst.length >= 4);
  for (let i = 1; i < sortedHighFirst.length; i++) {
    assert.ok(
      sortedHighFirst[i - 1].score >= sortedHighFirst[i].score,
      'Expected high-to-low sort to order scores descending'
    );
  }

  const sortedLowFirst = sortLeadsByPriority(leads, 'low-to-high');
  for (let i = 1; i < sortedLowFirst.length; i++) {
    assert.ok(
      sortedLowFirst[i - 1].score <= sortedLowFirst[i].score,
      'Expected low-to-high sort to order scores ascending'
    );
  }

  // 3. Chronological Lead History Timeline includes automated triggers, email status, and manual notes
  const victoriaLead = leads.find((l) => l.submission.name.includes('Victoria'));
  assert.ok(victoriaLead);
  const timeline = buildLeadHistoryTimeline(victoriaLead);
  assert.ok(timeline.length >= 5);
  assert.ok(timeline.some((e) => e.category === 'automated_trigger'));
  assert.ok(timeline.some((e) => e.category === 'email_status'));
  assert.ok(timeline.some((e) => e.category === 'manual_note'));

  // Verify chronological ordering
  for (let i = 1; i < timeline.length; i++) {
    const prevMs = new Date(timeline[i - 1].timestamp).getTime();
    const currMs = new Date(timeline[i].timestamp).getTime();
    assert.ok(prevMs <= currMs, 'Expected Lead History events in chronological order');
  }
});
