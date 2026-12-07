import { z } from 'zod';

export const INTEGRATION_SCHEMA_VERSION = '1.0.0' as const;

export const ProviderManifestSchema = z.object({
  id: z.string(),
  type: z.enum(['source', 'enricher', 'validator', 'guard']),
  version: z.string().default('1.0.0'),
  vendor: z.string(),
  personalData: z.boolean().default(false),
  defaultEnabled: z.boolean().default(true),
  rateLimit: z.object({
    requests: z.number().int().positive(),
    perSeconds: z.number().int().positive(),
  }),
  cacheTtlHours: z.number().nonnegative().default(12),
  costModel: z.enum(['free', 'per-result', 'per-call']),
  unitCostGBP: z.number().nonnegative().default(0),
  requiredSecrets: z.array(z.string()).default([]),
});

export const OpportunitySchema = z.object({
  schemaVersion: z.literal(INTEGRATION_SCHEMA_VERSION).default(INTEGRATION_SCHEMA_VERSION),
  id: z.string().min(1),
  kind: z.enum(['tender', 'planning', 'listing']),
  source: z.string().min(1),
  sourceId: z.string().default(''),
  title: z.string().min(1),
  summary: z.string().default(''),
  address: z.string().optional(),
  postcode: z.string().optional(),
  geo: z
    .object({
      lat: z.number(),
      lng: z.number(),
      borough: z.string().optional(),
    })
    .optional(),
  value: z.number().nonnegative().optional(),
  valueMin: z.number().nonnegative().optional(),
  currency: z.string().default('GBP'),
  deadline: z.string().optional(),
  status: z
    .enum(['new', 'saved', 'contacted', 'bidding', 'won', 'passed', 'refused', 'approved', 'pending'])
    .default('new'),
  buyerOrApplicant: z.string().optional(),
  agent: z.string().optional(),
  hasArchitectAgent: z.boolean().optional(),
  contacts: z
    .array(
      z.object({
        name: z.string().optional(),
        role: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
      })
    )
    .default([]),
  url: z.string().optional(),
  procurementStage: z.enum(['tender', 'planning']).optional(),
  cpvCodes: z.array(z.string()).optional(),
  submissionMethod: z.array(z.string()).optional(),
  submissionMethodDetails: z.string().optional(),
  procurementMethodDetails: z.string().optional(),
  selectionCriteria: z.string().optional(),
  tenderDocuments: z
    .array(
      z.object({
        title: z.string().optional(),
        url: z.string(),
        documentType: z.string().optional(),
        format: z.string().optional(),
      })
    )
    .optional(),
  documents: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  matchScore: z.number().min(0).max(100).optional(),
  firstSeenAt: z.string().min(1),
});

export const EnrichmentSchema = z.object({
  schemaVersion: z.literal(INTEGRATION_SCHEMA_VERSION).default(INTEGRATION_SCHEMA_VERSION),
  entityId: z.string(),
  entityType: z.enum(['lead', 'opportunity', 'postcode', 'company']),
  provider: z.string(),
  field: z.string(),
  value: z.record(z.string(), z.unknown()),
  confidence: z.number().min(0).max(1),
  fetchedAt: z.string(),
  expiresAt: z.string(),
});

export const ValidationResultSchema = z.object({
  schemaVersion: z.literal(INTEGRATION_SCHEMA_VERSION).default(INTEGRATION_SCHEMA_VERSION),
  field: z.enum(['email', 'phone', 'postcode']),
  status: z.enum(['valid', 'invalid', 'unknown']),
  reason: z.string(),
  provider: z.string(),
  checkedAt: z.string(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const ProviderRunSchema = z.object({
  schemaVersion: z.literal(INTEGRATION_SCHEMA_VERSION).default(INTEGRATION_SCHEMA_VERSION),
  provider: z.string(),
  startedAt: z.string(),
  durationMs: z.number().nonnegative(),
  itemsIn: z.number().int().nonnegative(),
  itemsOut: z.number().int().nonnegative(),
  itemsRejected: z.number().int().nonnegative(),
  status: z.enum(['success', 'degraded', 'failed', 'budget_exceeded', 'disabled']),
  costGBP: z.number().nonnegative(),
  error: z.string().optional(),
});

export const LeadSubmissionSchema = z.object({
  schemaVersion: z.literal(INTEGRATION_SCHEMA_VERSION).default(INTEGRATION_SCHEMA_VERSION),
  clientId: z.string().optional(),
  // Step 1: Project
  projectType: z.string().min(1, 'Please select a project type'),
  description: z.string().min(10, 'Please provide a brief description of your project (at least 10 characters)'),
  extraNicheValue: z.string().optional(),
  // Step 2: Site
  postcode: z.string().min(2, 'Please enter the property postcode or area'),
  propertyType: z.string().min(1, 'Please select the property type'),
  planningStatus: z.string().min(1, 'Please select the current planning status'),
  // Step 3: Budget & Timing
  budgetRange: z.string().min(1, 'Please select an approximate budget range'),
  timeline: z.string().min(1, 'Please select your ideal timeline'),
  // Step 4: Contact
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid UK telephone number'),
  companyName: z.string().optional(),
  contactPreference: z.enum(['email', 'phone', 'whatsapp']).default('email'),
  consent: z.boolean().refine((val) => val === true, {
    message: 'Consent is required so we can reply to your enquiry',
  }),
  // Hidden / Anti-spam / Attribution fields
  honeypot: z.string().optional().default(''),
  turnstileToken: z.string().optional().default('pass-demo-token'),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  landingPage: z.string().optional(),
  referrer: z.string().optional(),
});

export const ScoreSignalSchema = z.object({
  key: z.string(),
  label: z.string(),
  awarded: z.number(),
  maxPossible: z.number(),
  matched: z.boolean(),
  detail: z.string(),
});

export const ScoredLeadRecordSchema = z.object({
  schemaVersion: z.literal(INTEGRATION_SCHEMA_VERSION).default(INTEGRATION_SCHEMA_VERSION),
  id: z.string(),
  clientId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  firstResponseAt: z.string().optional(),
  status: z.string(),
  score: z.number().min(0).max(100),
  qualified: z.boolean(),
  qualificationReason: z.string(),
  spamFlagged: z.boolean(),
  duplicateFlagged: z.boolean(),
  supplierOrJobSeekerFlagged: z.boolean(),
  manualOverride: z
    .object({
      overriddenBy: z.string(),
      reason: z.string(),
      previousQualified: z.boolean(),
      timestamp: z.string(),
    })
    .optional(),
  scoreBreakdown: z.array(ScoreSignalSchema),
  submission: LeadSubmissionSchema,
  validations: z.array(ValidationResultSchema),
  enrichments: z.array(EnrichmentSchema),
  autoReplySent: z.boolean(),
  ownerAlertSent: z.boolean(),
  activities: z.array(
    z.object({
      id: z.string(),
      type: z.enum(['note', 'status-change', 'email-sent', 'call', 'chat', 'override']),
      actor: z.string(),
      content: z.string(),
      timestamp: z.string(),
    })
  ),
});

export type ProviderManifest = z.infer<typeof ProviderManifestSchema>;
export type Opportunity = z.infer<typeof OpportunitySchema>;
export type Enrichment = z.infer<typeof EnrichmentSchema>;
export type ValidationResult = z.infer<typeof ValidationResultSchema>;
export type ProviderRun = z.infer<typeof ProviderRunSchema>;
export type LeadSubmission = z.infer<typeof LeadSubmissionSchema>;
export type ScoreSignal = z.infer<typeof ScoreSignalSchema>;
export type ScoredLeadRecord = z.infer<typeof ScoredLeadRecordSchema>;
