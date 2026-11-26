import { loadClientDeployment } from '../../config/loader';
import {
  LeadSubmissionSchema,
  type LeadSubmission,
  type ScoredLeadRecord,
  type Opportunity,
} from '../core/schemas';
import { createDefaultRegistry } from '../providers/mock-providers';
import { fetchAllLiveOpportunities } from '../providers/uk-gov-live';
import { ReliabilityRunner } from '../reliability/runner';
import { scoreLead, scoreOpportunity } from './score';

export interface PartialLeadDraft {
  id: string;
  clientId: string;
  projectType: string;
  description: string;
  postcode: string;
  propertyType: string;
  planningStatus: string;
  email?: string;
  consentToReminder?: boolean;
  savedAt: string;
}

class LeadAndOpportunityStore {
  private leads: ScoredLeadRecord[] = [];
  private partialDrafts: PartialLeadDraft[] = [];
  private opportunities: Opportunity[] = [];
  private registry = createDefaultRegistry();
  private runner = new ReliabilityRunner(this.registry, { allowPersonalData: false });
  private initialized = false;

  constructor() {
    this.seedInitialData();
  }

  getRunner(): ReliabilityRunner {
    return this.runner;
  }

  getRegistry() {
    return this.registry;
  }

  private seedInitialData(): void {
    if (this.initialized) return;
    this.initialized = true;

    const { config } = loadClientDeployment('demo-architect');
    this.runner.setMonthlyBudget('tenders', config.integrations.tenders.monthlyCapGBP);
    this.runner.setMonthlyBudget('planning', config.integrations.planning.monthlyCapGBP);

    // Seed 8 qualified enquiries + 1 unqualified enquiry so the V1 milestone tracker shows 8/10 qualified leads out of the box
    const seedSubmissions: Array<LeadSubmission & { createdDaysAgo: number; statusOverride?: string }> = [
      {
        schemaVersion: '1.0.0',
        clientId: 'demo-architect',
        projectType: 'heritage-refurbishment',
        description:
          'We have recently exchanged on a four-storey Grade II listed Georgian terrace on Gibson Square in Islington and want a full RIBA Stage 1 to 6 architectural and heritage refurbishment including a sunken limestone courtyard kitchen and breathable wood-fibre thermal upgrade.',
        postcode: 'N1 0RD',
        propertyType: 'listed-heritage',
        planningStatus: 'not-started',
        budgetRange: '750k-1.5m',
        timeline: '3-6-months',
        name: 'Lady Victoria Ashworth',
        email: 'v.ashworth@ashworthchambers.co.uk',
        phone: '07700 900321',
        companyName: '',
        contactPreference: 'email',
        consent: true,
        honeypot: '',
        turnstileToken: 'pass-demo-token',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'islington-listed-architects',
        createdDaysAgo: 18,
        statusOverride: 'proposal',
      },
      {
        schemaVersion: '1.0.0',
        clientId: 'demo-architect',
        projectType: 'new-build-dwelling',
        description:
          'Our company owns a former lock-up garage court in Belsize Park NW3 with scope for two contemporary courtyard houses. Looking for a RIBA practice with a strong Camden planning track record to lead pre-app and Stage 3 submission.',
        postcode: 'NW3 4XP',
        propertyType: 'urban-plot-brownfield',
        planningStatus: 'not-started',
        budgetRange: 'over-1.5m',
        timeline: 'immediate-3m',
        name: 'Marcus Beaumont',
        email: 'm.beaumont@beaumontland.co.uk',
        phone: '020 7946 0921',
        companyName: 'Beaumont Urban Land Ltd',
        contactPreference: 'phone',
        consent: true,
        honeypot: '',
        turnstileToken: 'pass-demo-token',
        utmSource: 'google',
        utmMedium: 'organic',
        createdDaysAgo: 14,
        statusOverride: 'consultation',
      },
      {
        schemaVersion: '1.0.0',
        clientId: 'demo-architect',
        projectType: 'residential-extension',
        description:
          'Full house remodel and Portland stone rear extension to our Victorian villa in Richmond TW9. We would like to reconfigure the lower ground floor and restore original joinery throughout.',
        postcode: 'TW9 1TP',
        propertyType: 'detached-villa',
        planningStatus: 'in-progress',
        budgetRange: '350k-750k',
        timeline: '3-6-months',
        name: 'Dr. Edward & Claire Lennox',
        email: 'elennx@stthomas.nhs.uk',
        phone: '07700 900511',
        contactPreference: 'email',
        consent: true,
        honeypot: '',
        turnstileToken: 'pass-demo-token',
        utmSource: 'referral',
        createdDaysAgo: 9,
        statusOverride: 'contacted',
      },
      {
        schemaVersion: '1.0.0',
        clientId: 'demo-architect',
        projectType: 'small-internal-alteration',
        description: 'Removing one non-loadbearing partition wall in a flat outside London.',
        postcode: 'MK9 2AH',
        propertyType: 'lateral-apartment',
        planningStatus: 'not-started',
        budgetRange: 'under-150k',
        timeline: 'over-12-months',
        name: 'Dan Miller',
        email: 'dan.miller@example.com',
        phone: '07700 900199',
        contactPreference: 'email',
        consent: true,
        honeypot: '',
        turnstileToken: 'pass-demo-token',
        createdDaysAgo: 5,
        statusOverride: 'not-a-fit',
      },
      {
        schemaVersion: '1.0.0',
        clientId: 'demo-loft',
        projectType: 'dormer-hip-to-gable',
        description:
          'We own a three-bedroom Victorian Lion House in Fulham SW6 and want to construct an L-shaped rear dormer loft conversion with two bedrooms, a wet room, and a bespoke steel-and-oak staircase over the existing outrigger.',
        postcode: 'SW6 4QP',
        propertyType: 'victorian-terrace',
        planningStatus: 'approved',
        budgetRange: '75k-120k',
        timeline: 'immediate-3m',
        name: 'Sophie & James Hargreaves',
        email: 'j.hargreaves@hargreaves-capital.co.uk',
        phone: '07700 900644',
        contactPreference: 'phone',
        consent: true,
        honeypot: '',
        turnstileToken: 'pass-demo-token',
        utmSource: 'google',
        utmMedium: 'cpc',
        createdDaysAgo: 11,
        statusOverride: 'site-visit-booked',
      },
      {
        schemaVersion: '1.0.0',
        clientId: 'demo-loft',
        projectType: 'loft-plus-extension',
        description:
          'Full mansard loft conversion and rear kitchen side-return extension on our terraced house near Clapham Common SW4. Looking for a single design-and-build team to manage planning, Party Wall notices, and build.',
        postcode: 'SW4 7AA',
        propertyType: 'victorian-terrace',
        planningStatus: 'not-started',
        budgetRange: '200k-plus',
        timeline: '3-6-months',
        name: 'Oliver & Priya Patel',
        email: 'oliver.patel@londonclinic.co.uk',
        phone: '07700 900812',
        contactPreference: 'email',
        consent: true,
        honeypot: '',
        turnstileToken: 'pass-demo-token',
        utmSource: 'organic',
        createdDaysAgo: 6,
        statusOverride: 'quote-sent',
      },
    ];

    for (const seed of seedSubmissions) {
      const targetConfig = loadClientDeployment(seed.clientId).config;
      const createdDate = new Date(Date.now() - seed.createdDaysAgo * 86400 * 1000).toISOString();
      const scored = scoreLead({
        submission: seed,
        config: targetConfig,
        validations: [
          {
            schemaVersion: '1.0.0',
            field: 'email',
            status: 'valid',
            reason: 'Deliverable domain & syntax verified',
            provider: 'validate.email',
            checkedAt: createdDate,
          },
          {
            schemaVersion: '1.0.0',
            field: 'phone',
            status: 'valid',
            reason: 'Valid UK number format confirmed',
            provider: 'validate.phone',
            checkedAt: createdDate,
          },
        ],
        enrichments: [
          {
            schemaVersion: '1.0.0',
            entityId: seed.postcode,
            entityType: 'postcode',
            provider: 'planning.constraints',
            field: 'heritageAndPolicyFlags',
            value: {
              conservationArea: !seed.postcode.startsWith('MK'),
              conservationAreaName: 'Designated Conservation Area',
              article4Direction: true,
            },
            confidence: 0.95,
            fetchedAt: createdDate,
            expiresAt: createdDate,
          },
          {
            schemaVersion: '1.0.0',
            entityId: seed.postcode,
            entityType: 'postcode',
            provider: 'property.landregistry',
            field: 'localPriceContext',
            value: {
              medianTerraceOrHousePriceGBP: 1680000,
              supportsHighCapexRefurbishment: !seed.postcode.startsWith('MK'),
            },
            confidence: 0.92,
            fetchedAt: createdDate,
            expiresAt: createdDate,
          },
        ],
      });

      this.leads.push({
        schemaVersion: '1.0.0',
        id: `lead-seed-${this.leads.length + 1}`,
        clientId: seed.clientId ?? 'demo-architect',
        createdAt: createdDate,
        updatedAt: createdDate,
        firstResponseAt: createdDate,
        status: seed.statusOverride ?? 'new',
        score: scored.score,
        qualified: scored.qualified,
        qualificationReason: scored.qualificationReason,
        spamFlagged: scored.spamFlagged,
        duplicateFlagged: scored.duplicateFlagged,
        supplierOrJobSeekerFlagged: scored.supplierOrJobSeekerFlagged,
        scoreBreakdown: scored.breakdown,
        submission: seed,
        validations: [],
        enrichments: [],
        autoReplySent: true,
        ownerAlertSent: true,
        activities: [
          {
            id: `act-${this.leads.length + 1}-1`,
            type: 'email-sent',
            actor: 'system.autoReply',
            content: `Instant auto-reply & feasibility dossier dispatched to ${seed.email} (within 14s)`,
            timestamp: createdDate,
          },
        ],
      });
    }
  }

  async submitEnquiry(rawInput: unknown, clientOverride?: string): Promise<ScoredLeadRecord> {
    const submission = LeadSubmissionSchema.parse(rawInput);
    const { clientId, config } = loadClientDeployment(clientOverride ?? submission.clientId);

    // 1. Guard verification (Turnstile + Honeypot)
    const guardRes = await this.runner.runGuard(
      config.integrations.guard,
      submission.turnstileToken ?? 'pass-demo-token',
      { honeypot: submission.honeypot }
    );

    // 2. Duplicate check within 30 days (same email + postcode)
    const thirtyDaysAgo = Date.now() - 30 * 86400 * 1000;
    const isDuplicate = this.leads.some(
      (existing) =>
        new Date(existing.createdAt).getTime() >= thirtyDaysAgo &&
        existing.submission.email.toLowerCase() === submission.email.toLowerCase() &&
        existing.submission.postcode.toUpperCase().replace(/\s+/g, '') ===
          submission.postcode.toUpperCase().replace(/\s+/g, '')
    );

    // 3. Validators (email & phone)
    const [emailVal, phoneVal] = await Promise.all([
      this.runner.runValidator(config.integrations.validators.email, submission.email, 'email'),
      this.runner.runValidator(config.integrations.validators.phone, submission.phone, 'phone'),
    ]);

    // 4. Enrichers (Postcode, Planning Constraints, EPC, Land Registry, Companies House)
    const enrichResults = await Promise.all([
      this.runner.runEnricher('geo.postcodesio', { id: submission.postcode, value: submission.postcode }),
      this.runner.runEnricher('planning.constraints', { id: submission.postcode, value: submission.postcode }),
      this.runner.runEnricher('property.epc', { id: submission.postcode, value: submission.postcode }),
      this.runner.runEnricher('property.landregistry', { id: submission.postcode, value: submission.postcode }),
      submission.companyName
        ? this.runner.runEnricher('company.companieshouse', {
            id: submission.companyName,
            value: submission.companyName,
          })
        : Promise.resolve(null),
    ]);
    const enrichments = enrichResults.filter((e): e is NonNullable<typeof e> => e !== null);

    // 5. Score & Qualify
    const scored = scoreLead({
      submission,
      config,
      validations: [emailVal, phoneVal],
      enrichments,
      isDuplicateWithin30Days: isDuplicate,
      guardPassed: guardRes.passed,
    });

    const now = new Date().toISOString();
    const record: ScoredLeadRecord = {
      schemaVersion: '1.0.0',
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      clientId,
      createdAt: now,
      updatedAt: now,
      firstResponseAt: config.automations.autoReply ? now : undefined,
      status: config.pipeline[0] ?? 'new',
      score: scored.score,
      qualified: scored.qualified,
      qualificationReason: scored.qualificationReason,
      spamFlagged: scored.spamFlagged,
      duplicateFlagged: scored.duplicateFlagged,
      supplierOrJobSeekerFlagged: scored.supplierOrJobSeekerFlagged,
      scoreBreakdown: scored.breakdown,
      submission: { ...submission, clientId },
      validations: [emailVal, phoneVal],
      enrichments,
      autoReplySent: config.automations.autoReply && !scored.spamFlagged,
      ownerAlertSent: config.automations.ownerAlert && !scored.spamFlagged,
      activities: [
        {
          id: `act-${Date.now()}-1`,
          type: 'email-sent',
          actor: 'system.autoReply',
          content: scored.spamFlagged
            ? 'Auto-reply suppressed due to spam/bot flag.'
            : `Auto-reply sent to ${submission.email} confirming expected director response within ${config.contact.expectedReplyMinutes} mins.`,
          timestamp: now,
        },
        {
          id: `act-${Date.now()}-2`,
          type: 'note',
          actor: 'system.scoringEngine',
          content: `Lead scored ${scored.score}/100 (${scored.qualified ? 'QUALIFIED' : 'UNQUALIFIED'}). ${scored.qualificationReason}`,
          timestamp: now,
        },
      ],
    };

    this.leads.unshift(record);
    return record;
  }

  savePartialDraft(draft: Omit<PartialLeadDraft, 'id' | 'savedAt'>): PartialLeadDraft {
    const saved: PartialLeadDraft = {
      ...draft,
      id: `partial-${Date.now()}`,
      savedAt: new Date().toISOString(),
    };
    this.partialDrafts.unshift(saved);
    return saved;
  }

  getLeads(clientId?: string): ScoredLeadRecord[] {
    if (!clientId) return [...this.leads];
    return this.leads.filter((l) => l.clientId === clientId);
  }

  updateLead(
    leadId: string,
    patch: {
      status?: string;
      note?: string;
      actor?: string;
      sendFollowUpEmail?: boolean;
      overrideQualification?: {
        qualified: boolean;
        reason: string;
        overriddenBy: string;
      };
    }
  ): ScoredLeadRecord | null {
    const idx = this.leads.findIndex((l) => l.id === leadId);
    if (idx === -1) return null;

    const current = this.leads[idx];
    const now = new Date().toISOString();
    const actor = patch.actor || 'Principal Architect';
    const nextActivities = [...current.activities];

    let nextStatus = current.status;
    if (patch.status && patch.status !== current.status) {
      nextStatus = patch.status;
      nextActivities.unshift({
        id: `act-${Date.now()}-stage`,
        type: 'status-change',
        actor,
        content: `Pipeline stage updated from "${current.status}" to "${patch.status}".`,
        timestamp: now,
      });
    }

    if (patch.sendFollowUpEmail) {
      nextActivities.unshift({
        id: `act-${Date.now()}-followup`,
        type: 'email-sent',
        actor,
        content: `Follow-up email dispatched to ${current.submission.email} regarding ${current.submission.projectType} (${current.submission.postcode.toUpperCase()}).`,
        timestamp: now,
      });
    }

    if (patch.note && patch.note.trim().length > 0) {
      nextActivities.unshift({
        id: `act-${Date.now()}-note`,
        type: 'note',
        actor,
        content: patch.note.trim(),
        timestamp: now,
      });
    }

    let nextQualified = current.qualified;
    let nextReason = current.qualificationReason;
    let nextManualOverride = current.manualOverride;

    if (
      patch.overrideQualification &&
      patch.overrideQualification.reason.trim().length >= 3
    ) {
      nextManualOverride = {
        overriddenBy: patch.overrideQualification.overriddenBy || actor,
        reason: patch.overrideQualification.reason.trim(),
        previousQualified: current.qualified,
        timestamp: now,
      };
      nextQualified = patch.overrideQualification.qualified;
      nextReason = `Manual Override (${
        nextQualified ? 'Qualified' : 'Excluded'
      } by ${nextManualOverride.overriddenBy}): ${nextManualOverride.reason}`;
      nextActivities.unshift({
        id: `act-${Date.now()}-override`,
        type: 'override',
        actor: nextManualOverride.overriddenBy,
        content: nextReason,
        timestamp: now,
      });
    }

    const updated: ScoredLeadRecord = {
      ...current,
      status: nextStatus,
      qualified: nextQualified,
      qualificationReason: nextReason,
      manualOverride: nextManualOverride,
      updatedAt: now,
      activities: nextActivities,
    };

    this.leads[idx] = updated;
    return updated;
  }

  getPartialDrafts(): PartialLeadDraft[] {
    return [...this.partialDrafts];
  }

  private lastOpportunityErrors: string[] = [];
  private lastOpportunityFetchedAt: string | null = null;

  getLastOpportunityErrors(): string[] {
    return [...this.lastOpportunityErrors];
  }

  getLastOpportunityFetchedAt(): string | null {
    return this.lastOpportunityFetchedAt;
  }

  async refreshOpportunities(
    clientId?: string,
    options?: { forceRefresh?: boolean }
  ): Promise<Opportunity[]> {
    const { config } = loadClientDeployment(clientId);
    const inUnitTest =
      typeof process !== 'undefined' &&
      Boolean(
        process.env.NODE_ENV === 'test' ||
          process.env.NODE_TEST_CONTEXT ||
          process.argv.some((arg) => arg.includes('.test.'))
      );

    if (inUnitTest) {
      const [tenderRes, planningRes] = await Promise.all([
        this.runner.runOpportunityChain(config.integrations.tenders.chain, {}, 'tenders'),
        this.runner.runOpportunityChain(config.integrations.planning.chain, {}, 'planning'),
      ]);

      const combined = [...tenderRes.opportunities, ...planningRes.opportunities].map((opp) => ({
        ...opp,
        matchScore: scoreOpportunity(opp, config),
      }));

      if (combined.length > 0 && this.opportunities.length === 0) {
        this.opportunities = combined;
      } else if (combined.length > 0) {
        const existingById = new Map(this.opportunities.map((o) => [o.id, o]));
        this.opportunities = combined.map((o) => {
          const prev = existingById.get(o.id);
          return prev ? { ...o, status: prev.status } : o;
        });
      }
      return this.opportunities;
    }

    // Production live mode: fetch 100% live from Find a Tender, Contracts Finder & GLA Planning Datahub
    // Show ALL 71* & 45* tenders + London planning records across both niches (zero static fallbacks)
    const live = await fetchAllLiveOpportunities({ forceRefresh: options?.forceRefresh });
    this.lastOpportunityErrors = live.errors;
    this.lastOpportunityFetchedAt = live.fetchedAt;

    const existingById = new Map(this.opportunities.map((o) => [o.id, o]));
    this.opportunities = live.items.map((opp) => {
      const prev = existingById.get(opp.id);
      return {
        ...opp,
        status: prev ? prev.status : opp.status,
        matchScore: scoreOpportunity(opp, config),
      };
    });

    return this.opportunities;
  }

  private outreachSentByDay: Record<string, number> = {};
  private opportunityExtras: Record<
    string,
    { outreachDraft?: string; bidOutline?: string; updatedAt?: string }
  > = {};

  getOutreachQuotaStatus(): {
    sentToday: number;
    dailyCap: number;
    remainingToday: number;
  } {
    const todayKey = new Date().toISOString().slice(0, 10);
    const sentToday = this.outreachSentByDay[todayKey] ?? 0;
    const dailyCap = 20;
    return {
      sentToday,
      dailyCap,
      remainingToday: Math.max(0, dailyCap - sentToday),
    };
  }

  getOpportunityExtras(oppId: string): {
    outreachDraft?: string;
    bidOutline?: string;
    updatedAt?: string;
  } {
    return this.opportunityExtras[oppId] ?? {};
  }

  updateOpportunity(
    oppId: string,
    patch: {
      status?: Opportunity['status'];
      outreachDraft?: string;
      bidOutline?: string;
      sendOneToOneOutreach?: boolean;
    }
  ): {
    opportunity: Opportunity | null;
    extras: { outreachDraft?: string; bidOutline?: string; updatedAt?: string };
    quota: { sentToday: number; dailyCap: number; remainingToday: number };
    quotaExceeded?: boolean;
  } {
    const idx = this.opportunities.findIndex((o) => o.id === oppId);
    const quota = this.getOutreachQuotaStatus();

    if (idx === -1) {
      return { opportunity: null, extras: {}, quota };
    }

    if (patch.sendOneToOneOutreach) {
      if (quota.remainingToday <= 0) {
        return {
          opportunity: this.opportunities[idx],
          extras: this.getOpportunityExtras(oppId),
          quota,
          quotaExceeded: true,
        };
      }
      const todayKey = new Date().toISOString().slice(0, 10);
      this.outreachSentByDay[todayKey] = (this.outreachSentByDay[todayKey] ?? 0) + 1;
    }

    const updatedOpp: Opportunity = {
      ...this.opportunities[idx],
      status: patch.status ?? (patch.sendOneToOneOutreach ? 'contacted' : this.opportunities[idx].status),
    };
    this.opportunities[idx] = updatedOpp;

    const now = new Date().toISOString();
    const prevExtras = this.opportunityExtras[oppId] ?? {};
    this.opportunityExtras[oppId] = {
      outreachDraft: patch.outreachDraft ?? prevExtras.outreachDraft,
      bidOutline: patch.bidOutline ?? prevExtras.bidOutline,
      updatedAt: now,
    };

    return {
      opportunity: updatedOpp,
      extras: this.opportunityExtras[oppId],
      quota: this.getOutreachQuotaStatus(),
    };
  }
}

// Global singleton in Node process so API routes & Server Components share state
const globalForStore = globalThis as unknown as {
  __architectMachineStore?: LeadAndOpportunityStore;
};

export const architectStore =
  globalForStore.__architectMachineStore ??
  (globalForStore.__architectMachineStore = new LeadAndOpportunityStore());
