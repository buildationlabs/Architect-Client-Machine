import { z } from 'zod';

export const SCHEMA_VERSION = '1.0.0' as const;

export const NicheTypeSchema = z.enum(['architect', 'loft']);

export const BrandColorsSchema = z.object({
  canvas: z.string(),
  surface: z.string(),
  ink: z.string(),
  muted: z.string(),
  accent: z.string(),
  accentContrast: z.string(),
  border: z.string(),
});

export const BrandConfigSchema = z.object({
  name: z.string().min(2),
  shortName: z.string().min(2),
  tagline: z.string().min(5),
  establishedYear: z.number().int().min(1800).max(2100),
  registrationBadge: z.string(),
  logoText: z.string(),
  colors: BrandColorsSchema,
  fonts: z.object({
    display: z.string(),
    body: z.string(),
    mono: z.string(),
  }),
});

export const ContactConfigSchema = z.object({
  phone: z.string().min(6),
  email: z.string().email(),
  whatsapp: z.string().optional(),
  address: z.object({
    street: z.string(),
    locality: z.string(),
    postcode: z.string(),
    country: z.string().default('United Kingdom'),
  }),
  openingHours: z.string(),
  serviceAreas: z.array(z.string()).min(1),
  servicePostcodes: z.array(z.string()).min(1),
  expectedReplyMinutes: z.number().int().positive().default(60),
});

export const NavItemSchema = z.object({
  label: z.string(),
  href: z.string(),
});

export const ScoringWeightsSchema = z.object({
  budgetInTargetRange: z.number().min(0).max(100).default(25),
  locationInsideServiceArea: z.number().min(0).max(100).default(20),
  timelineWithin12Months: z.number().min(0).max(100).default(15),
  planningStatusKnownOrProgressing: z.number().min(0).max(100).default(10),
  projectTypeMatchesServices: z.number().min(0).max(100).default(15),
  completeContactAndValidPhone: z.number().min(0).max(100).default(10),
  detailedDescriptionOver20Words: z.number().min(0).max(100).default(5),
  // Section 19.2 Enrichment Bonus Signals
  bonusEmailAndPhoneValidated: z.number().min(0).max(20).default(5),
  bonusConservationOrListed: z.number().min(0).max(20).default(5),
  bonusLocalPriceSupportsBudget: z.number().min(0).max(20).default(5),
  bonusActiveRegisteredCompany: z.number().min(0).max(20).default(5),
});

export const FormSelectOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  targetMatch: z.boolean().default(true),
});

export const EnquiryFormConfigSchema = z.object({
  headline: z.string(),
  subheading: z.string(),
  steps: z.array(
    z.object({
      id: z.enum(['project', 'site', 'budget', 'contact']),
      title: z.string(),
      description: z.string(),
    })
  ),
  projectTypes: z.array(FormSelectOptionSchema).min(1),
  propertyTypes: z.array(FormSelectOptionSchema).min(1),
  planningStatuses: z.array(FormSelectOptionSchema).min(1),
  budgetRanges: z.array(FormSelectOptionSchema).min(1),
  timelines: z.array(FormSelectOptionSchema).min(1),
  extraNicheField: z
    .object({
      key: z.string(),
      label: z.string(),
      options: z.array(FormSelectOptionSchema),
    })
    .optional(),
  qualification: z.object({
    threshold: z.number().int().min(1).max(100).default(60),
    weights: ScoringWeightsSchema,
  }),
});

export const IntegrationsConfigSchema = z.object({
  tenders: z.object({
    enabled: z.boolean().default(true),
    chain: z.array(z.string()),
    schedule: z.enum(['daily', 'twice-daily', 'weekly']),
    cpv: z.array(z.string()),
    monthlyCapGBP: z.number().nonnegative(),
  }),
  planning: z.object({
    enabled: z.boolean().default(true),
    chain: z.array(z.string()),
    enrich: z.array(z.string()),
    schedule: z.enum(['daily', 'twice-daily', 'weekly']),
    radiusKm: z.number().positive(),
    monthlyCapGBP: z.number().nonnegative(),
  }),
  listings: z.object({
    enabled: z.boolean().default(false),
    chain: z.array(z.string()),
    monthlyCapGBP: z.number().nonnegative(),
  }),
  enrichers: z.array(z.string()),
  validators: z.object({
    email: z.string(),
    phone: z.string(),
  }),
  guard: z.string(),
  places: z.object({
    primary: z.string(),
    fallback: z.string(),
  }),
  personalDataProviders: z.boolean().default(false),
});

export const ClientConfigSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  clientId: z.string().min(2),
  niche: NicheTypeSchema,
  previewDraft: z.boolean().default(false),
  brand: BrandConfigSchema,
  contact: ContactConfigSchema,
  nav: z.array(NavItemSchema).min(3).max(5),
  primaryCta: z.object({
    label: z.string(),
    href: z.string(),
  }),
  sections: z.array(
    z.enum([
      'hero',
      'services',
      'featured-projects',
      'process',
      'credentials',
      'testimonials',
      'faq',
      'cta',
    ])
  ),
  projectFields: z.array(z.string()),
  enquiryForm: EnquiryFormConfigSchema,
  pipeline: z.array(z.string()).min(3),
  automations: z.object({
    autoReply: z.boolean(),
    ownerAlert: z.boolean(),
    reminders: z.object({
      unansweredHours: z.array(z.number()),
      abandonedPartialHours: z.number(),
    }),
    followUpSequenceDays: z.array(z.number()),
  }),
  features: z.object({
    aiAssistant: z.boolean(),
    missedCallTextBack: z.boolean(),
    reviewRequests: z.boolean(),
    quoteTracker: z.boolean(),
    opportunityFeed: z.boolean().default(true),
  }),
  integrations: IntegrationsConfigSchema,
  milestones: z.object({
    previewSentAt: z.string(),
    depositPaidAt: z.string(),
    buildStartedAt: z.string(),
    launchDate: z.string(),
    dayCounter: z.number().int().min(1).max(365),
    qualifiedEnquiryTarget: z.number().int().default(10),
    balancePaid: z.boolean().default(false),
    handoverComplete: z.boolean().default(false),
  }),
});

export const ProjectImageSchema = z.object({
  url: z.string(),
  alt: z.string(),
  caption: z.string(),
  aspectRatio: z.enum(['16:9', '4:3', '1:1', '3:4']).default('16:9'),
  architecturalPlateSvg: z.string().optional(),
});

export const ProjectSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  type: z.string(),
  location: z.string(),
  borough: z.string(),
  year: z.number().int(),
  size: z.string(),
  budgetBand: z.string(),
  role: z.string(),
  ribaStageOrBuildTime: z.string(),
  planningOutcome: z.string(),
  summary: z.string(),
  brief: z.string(),
  approach: z.string(),
  outcome: z.string(),
  quantifiedImpact: z.string(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int(),
  heroImage: ProjectImageSchema,
  gallery: z.array(ProjectImageSchema),
  keyFacts: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ),
});

export const ServiceSchema = z.object({
  id: z.string(),
  slug: z.string(),
  number: z.string(),
  title: z.string(),
  summary: z.string(),
  description: z.string(),
  deliverables: z.array(z.string()),
  typicalTimeline: z.string(),
  typicalBudget: z.string(),
  processSteps: z.array(z.string()),
  order: z.number().int(),
  published: z.boolean().default(true),
});

export const ProcessStageSchema = z.object({
  stageNumber: z.string(),
  title: z.string(),
  subtitle: z.string(),
  duration: z.string(),
  description: z.string(),
  clientOutcome: z.string(),
});

export const TeamMemberSchema = z.object({
  name: z.string(),
  role: z.string(),
  credentials: z.string(),
  bio: z.string(),
  notableWork: z.string(),
});

export const TestimonialSchema = z.object({
  id: z.string(),
  quote: z.string(),
  clientName: z.string(),
  clientRole: z.string(),
  projectTitle: z.string(),
  location: z.string(),
  outcomeMetric: z.string(),
});

export const FaqItemSchema = z.object({
  id: z.string(),
  category: z.enum(['Fees & Budget', 'Planning & Conservation', 'Timelines & Process', 'Working Together']),
  question: z.string(),
  answer: z.string(),
});

export const ClientContentSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  hero: z.object({
    kicker: z.string(),
    headline: z.string(),
    subheadline: z.string(),
    primaryCtaLabel: z.string(),
    secondaryCtaLabel: z.string(),
    heroImage: ProjectImageSchema,
    metrics: z.array(
      z.object({
        value: z.string(),
        label: z.string(),
        context: z.string(),
      })
    ),
  }),
  about: z.object({
    headline: z.string(),
    leadParagraph: z.string(),
    narrative: z.array(z.string()),
    philosophy: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
      })
    ),
    principals: z.array(TeamMemberSchema),
    accreditations: z.array(
      z.object({
        code: z.string(),
        name: z.string(),
        detail: z.string(),
      })
    ),
  }),
  projects: z.array(ProjectSchema).min(3),
  services: z.array(ServiceSchema).min(3),
  process: z.array(ProcessStageSchema).min(4),
  testimonials: z.array(TestimonialSchema).min(2),
  faqs: z.array(FaqItemSchema).min(4),
});

export type ClientConfig = z.infer<typeof ClientConfigSchema>;
export type ClientContent = z.infer<typeof ClientContentSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Service = z.infer<typeof ServiceSchema>;
export type ProcessStage = z.infer<typeof ProcessStageSchema>;
export type Testimonial = z.infer<typeof TestimonialSchema>;
export type FaqItem = z.infer<typeof FaqItemSchema>;
export type ScoringWeights = z.infer<typeof ScoringWeightsSchema>;
