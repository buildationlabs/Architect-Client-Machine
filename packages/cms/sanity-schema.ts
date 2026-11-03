import { z } from 'zod';
import {
  SCHEMA_VERSION,
  ProjectSchema,
  ServiceSchema,
  FaqItemSchema,
  ProjectImageSchema,
  TeamMemberSchema,
  ClientContentSchema,
  type Project,
  type Service,
  type FaqItem,
  type ClientContent,
} from '../config/schema';

export {
  SCHEMA_VERSION,
  ProjectSchema,
  ServiceSchema,
  FaqItemSchema,
  ProjectImageSchema,
  TeamMemberSchema,
  ClientContentSchema,
  type Project,
  type Service,
  type FaqItem,
  type ClientContent,
};

/**
 * Sanity.io Slug Field Schema (`{ _type: 'slug', current: string }`)
 * Also accepts plain string slugs for flexible GROQ projection compatibility.
 */
export const SanitySlugSchema = z.union([
  z.object({
    _type: z.literal('slug').default('slug'),
    current: z.string().min(1),
  }),
  z.string().min(1),
]);

/**
 * Sanity.io Image Asset Object Schema compatible with `ProjectImageSchema`
 */
export const SanityImageAssetSchema = ProjectImageSchema.extend({
  _type: z.literal('image').optional(),
  _key: z.string().optional(),
});

/**
 * 1. Zod-Compatible Sanity Document Schema for Architectural Projects (`_type: 'architecturalProject'`)
 * Maps 1:1 to canonical `Project` in `packages/config/schema.ts`.
 */
export const SanityProjectDocumentSchema = z.object({
  _id: z.string().min(1).optional(),
  _type: z.literal('architecturalProject').default('architecturalProject'),
  _rev: z.string().optional(),
  _createdAt: z.string().optional(),
  _updatedAt: z.string().optional(),
  clientId: z.enum(['demo-architect', 'demo-loft']).optional(),
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string().optional(),
  slug: SanitySlugSchema,
  title: z.string().min(2),
  type: z.string().min(2),
  location: z.string().min(2),
  borough: z.string().min(2),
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
  order: z.number().int().default(1),
  heroImage: SanityImageAssetSchema,
  gallery: z.array(SanityImageAssetSchema).default([]),
  keyFacts: z
    .array(
      z.object({
        _key: z.string().optional(),
        label: z.string(),
        value: z.string(),
      })
    )
    .default([]),
});

export type SanityProjectDocument = z.infer<typeof SanityProjectDocumentSchema>;

/**
 * 2. Zod-Compatible Sanity Document Schema for Architectural Services (`_type: 'architecturalService'`)
 * Maps 1:1 to canonical `Service` in `packages/config/schema.ts`.
 */
export const SanityServiceDocumentSchema = z.object({
  _id: z.string().min(1).optional(),
  _type: z.literal('architecturalService').default('architecturalService'),
  _rev: z.string().optional(),
  _createdAt: z.string().optional(),
  _updatedAt: z.string().optional(),
  clientId: z.enum(['demo-architect', 'demo-loft']).optional(),
  id: z.string().optional(),
  slug: SanitySlugSchema,
  number: z.string().min(1),
  title: z.string().min(2),
  summary: z.string().min(2),
  description: z.string().min(2),
  deliverables: z.array(z.string()).default([]),
  typicalTimeline: z.string(),
  typicalBudget: z.string(),
  processSteps: z.array(z.string()).default([]),
  order: z.number().int().default(1),
  published: z.boolean().default(true),
});

export type SanityServiceDocument = z.infer<typeof SanityServiceDocumentSchema>;

/**
 * 3. Zod-Compatible Sanity Document Schema for FAQ Items (`_type: 'faqItem'`)
 * Maps 1:1 to canonical `FaqItem` in `packages/config/schema.ts`.
 */
export const SanityFaqDocumentSchema = z.object({
  _id: z.string().min(1).optional(),
  _type: z.literal('faqItem').default('faqItem'),
  _rev: z.string().optional(),
  _createdAt: z.string().optional(),
  _updatedAt: z.string().optional(),
  clientId: z.enum(['demo-architect', 'demo-loft']).optional(),
  id: z.string().optional(),
  category: z.enum([
    'Fees & Budget',
    'Planning & Conservation',
    'Timelines & Process',
    'Working Together',
  ]),
  question: z.string().min(4),
  answer: z.string().min(4),
});

export type SanityFaqDocument = z.infer<typeof SanityFaqDocumentSchema>;

/**
 * 4. Zod-Compatible Sanity Singleton Schema for Practice About (`_type: 'practiceAbout'`)
 */
export const SanityAboutDocumentSchema = z.object({
  _id: z.string().default('singleton-practiceAbout'),
  _type: z.literal('practiceAbout').default('practiceAbout'),
  _rev: z.string().optional(),
  clientId: z.enum(['demo-architect', 'demo-loft']).optional(),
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
});

export type SanityAboutDocument = z.infer<typeof SanityAboutDocumentSchema>;

/**
 * Normalises a Sanity Slug union into a canonical string slug.
 */
export function resolveSanitySlug(slug: z.infer<typeof SanitySlugSchema>): string {
  return typeof slug === 'string' ? slug : slug.current;
}

/**
 * Type-safe Zod transform schemas that directly validate Sanity documents (or canonical records)
 * and output canonical `Project`, `Service`, `FaqItem`, and `ClientContent['about']` objects.
 */
export const SanityProjectZodSchema = SanityProjectDocumentSchema.transform(
  (parsed): Project =>
    ProjectSchema.parse({
      schemaVersion: SCHEMA_VERSION,
      id: parsed.id || parsed._id || resolveSanitySlug(parsed.slug),
      slug: resolveSanitySlug(parsed.slug),
      title: parsed.title,
      type: parsed.type,
      location: parsed.location,
      borough: parsed.borough,
      year: parsed.year,
      size: parsed.size,
      budgetBand: parsed.budgetBand,
      role: parsed.role,
      ribaStageOrBuildTime: parsed.ribaStageOrBuildTime,
      planningOutcome: parsed.planningOutcome,
      summary: parsed.summary,
      brief: parsed.brief,
      approach: parsed.approach,
      outcome: parsed.outcome,
      quantifiedImpact: parsed.quantifiedImpact,
      featured: parsed.featured,
      published: parsed.published,
      order: parsed.order,
      heroImage: {
        url: parsed.heroImage.url,
        alt: parsed.heroImage.alt,
        caption: parsed.heroImage.caption,
        aspectRatio: parsed.heroImage.aspectRatio,
        architecturalPlateSvg: parsed.heroImage.architecturalPlateSvg,
      },
      gallery: parsed.gallery.map((img) => ({
        url: img.url,
        alt: img.alt,
        caption: img.caption,
        aspectRatio: img.aspectRatio,
        architecturalPlateSvg: img.architecturalPlateSvg,
      })),
      keyFacts: parsed.keyFacts.map((kf) => ({
        label: kf.label,
        value: kf.value,
      })),
    })
);

export const SanityServiceZodSchema = SanityServiceDocumentSchema.transform(
  (parsed): Service =>
    ServiceSchema.parse({
      id: parsed.id || parsed._id || resolveSanitySlug(parsed.slug),
      slug: resolveSanitySlug(parsed.slug),
      number: parsed.number,
      title: parsed.title,
      summary: parsed.summary,
      description: parsed.description,
      deliverables: parsed.deliverables,
      typicalTimeline: parsed.typicalTimeline,
      typicalBudget: parsed.typicalBudget,
      processSteps: parsed.processSteps,
      order: parsed.order,
      published: parsed.published,
    })
);

export const SanityFaqZodSchema = SanityFaqDocumentSchema.transform(
  (parsed): FaqItem =>
    FaqItemSchema.parse({
      id: parsed.id || parsed._id || `faq-${parsed.question.slice(0, 12)}`,
      category: parsed.category,
      question: parsed.question,
      answer: parsed.answer,
    })
);

export const SanityAboutZodSchema = SanityAboutDocumentSchema.transform(
  (parsed): ClientContent['about'] => ({
    headline: parsed.headline,
    leadParagraph: parsed.leadParagraph,
    narrative: parsed.narrative,
    philosophy: parsed.philosophy,
    principals: parsed.principals,
    accreditations: parsed.accreditations,
  })
);

/**
 * Exported Zod Schema Registry mapping Sanity and canonical schemas to existing application types.
 */
export const zodSchemaDefinitions = {
  project: SanityProjectZodSchema,
  service: SanityServiceZodSchema,
  faq: SanityFaqZodSchema,
  about: SanityAboutZodSchema,
  sanityProjectDocument: SanityProjectDocumentSchema,
  sanityServiceDocument: SanityServiceDocumentSchema,
  sanityFaqDocument: SanityFaqDocumentSchema,
  sanityAboutDocument: SanityAboutDocumentSchema,
  canonicalProject: ProjectSchema,
  canonicalService: ServiceSchema,
  canonicalFaq: FaqItemSchema,
  canonicalContent: ClientContentSchema,
} as const;

export const sanityZodSchemas = zodSchemaDefinitions;

/**
 * Maps a validated or raw Sanity Project Document into the canonical application `Project` type.
 */
export function sanityDocumentToProject(rawDoc: unknown): Project {
  return SanityProjectZodSchema.parse(rawDoc);
}

/**
 * Converts a canonical application `Project` into a Sanity Document payload ready for Sanity Content Lake mutations.
 */
export function projectToSanityDocument(
  project: Project,
  clientId?: 'demo-architect' | 'demo-loft'
): SanityProjectDocument {
  return SanityProjectDocumentSchema.parse({
    ...project,
    _id: project.id,
    _type: 'architecturalProject',
    clientId,
    slug: {
      _type: 'slug',
      current: project.slug,
    },
  });
}

/**
 * Maps a validated or raw Sanity Service Document into the canonical application `Service` type.
 */
export function sanityDocumentToService(rawDoc: unknown): Service {
  return SanityServiceZodSchema.parse(rawDoc);
}

/**
 * Converts a canonical application `Service` into a Sanity Document payload.
 */
export function serviceToSanityDocument(
  service: Service,
  clientId?: 'demo-architect' | 'demo-loft'
): SanityServiceDocument {
  return SanityServiceDocumentSchema.parse({
    ...service,
    _id: service.id,
    _type: 'architecturalService',
    clientId,
    slug: {
      _type: 'slug',
      current: service.slug,
    },
  });
}

/**
 * Maps a validated or raw Sanity FAQ Document into the canonical application `FaqItem` type.
 */
export function sanityDocumentToFaq(rawDoc: unknown): FaqItem {
  return SanityFaqZodSchema.parse(rawDoc);
}

/**
 * Converts a canonical application `FaqItem` into a Sanity Document payload.
 */
export function faqToSanityDocument(
  faq: FaqItem,
  clientId?: 'demo-architect' | 'demo-loft'
): SanityFaqDocument {
  return SanityFaqDocumentSchema.parse({
    ...faq,
    _id: faq.id,
    _type: 'faqItem',
    clientId,
  });
}

/**
 * Maps a Sanity About Document into `ClientContent['about']`.
 */
export function sanityDocumentToAbout(rawDoc: unknown): ClientContent['about'] {
  return SanityAboutZodSchema.parse(rawDoc);
}

/**
 * Sanity Studio v3 Schema Type Definitions (`sanity.config.ts` compatible)
 * Can be imported directly into a Sanity Studio workspace when credentials are connected.
 */
export const sanitySchemaDefinitions = [
  {
    name: 'architecturalProject',
    title: 'Architectural Project Case Study',
    type: 'document',
    fields: [
      { name: 'title', title: 'Project Title', type: 'string', validation: 'required' },
      { name: 'slug', title: 'URL Slug', type: 'slug', options: { source: 'title' }, validation: 'required' },
      { name: 'type', title: 'Project Typology', type: 'string', validation: 'required' },
      { name: 'location', title: 'Location / Neighbourhood', type: 'string', validation: 'required' },
      { name: 'borough', title: 'London Borough / Planning Authority', type: 'string', validation: 'required' },
      { name: 'year', title: 'Completion Year', type: 'number', validation: 'required' },
      { name: 'size', title: 'Floor Area (GIA)', type: 'string', validation: 'required' },
      { name: 'budgetBand', title: 'Construction Budget Band', type: 'string', validation: 'required' },
      { name: 'role', title: 'Practice Appointment / Scope', type: 'string', validation: 'required' },
      { name: 'ribaStageOrBuildTime', title: 'RIBA Stages / Build Duration', type: 'string', validation: 'required' },
      { name: 'planningOutcome', title: 'Planning & Heritage Consent Outcome', type: 'string', validation: 'required' },
      { name: 'quantifiedImpact', title: 'Quantified Spatial / Thermal Impact', type: 'string', validation: 'required' },
      { name: 'summary', title: 'Editorial Summary', type: 'text', validation: 'required' },
      { name: 'brief', title: 'The Client Brief', type: 'text', validation: 'required' },
      { name: 'approach', title: 'Architectural Approach', type: 'text', validation: 'required' },
      { name: 'outcome', title: 'Completed Outcome', type: 'text', validation: 'required' },
      { name: 'featured', title: 'Featured on Home Page', type: 'boolean' },
      { name: 'published', title: 'Published', type: 'boolean' },
      { name: 'order', title: 'Display Order', type: 'number' },
      { name: 'heroImage', title: 'Hero Architectural Plate', type: 'object' },
      { name: 'gallery', title: 'Project Gallery Plates', type: 'array', of: [{ type: 'object' }] },
      { name: 'keyFacts', title: 'Technical Specification Schedule', type: 'array', of: [{ type: 'object' }] },
    ],
  },
  {
    name: 'architecturalService',
    title: 'Architectural Service & RIBA Scope',
    type: 'document',
    fields: [
      { name: 'number', title: 'Index Number (01–04)', type: 'string', validation: 'required' },
      { name: 'title', title: 'Service Title', type: 'string', validation: 'required' },
      { name: 'slug', title: 'URL Slug', type: 'slug', options: { source: 'title' }, validation: 'required' },
      { name: 'summary', title: 'Short Summary', type: 'text', validation: 'required' },
      { name: 'description', title: 'Full Scope Description', type: 'text', validation: 'required' },
      { name: 'deliverables', title: 'Key Deliverables', type: 'array', of: [{ type: 'string' }] },
      { name: 'typicalTimeline', title: 'Typical Programme Timeline', type: 'string', validation: 'required' },
      { name: 'typicalBudget', title: 'Typical Project Budget Range', type: 'string', validation: 'required' },
      { name: 'processSteps', title: 'Included Process Stages', type: 'array', of: [{ type: 'string' }] },
      { name: 'order', title: 'Display Order', type: 'number' },
      { name: 'published', title: 'Published', type: 'boolean' },
    ],
  },
  {
    name: 'faqItem',
    title: 'Frequently Asked Question',
    type: 'document',
    fields: [
      {
        name: 'category',
        title: 'Question Category',
        type: 'string',
        options: {
          list: [
            'Fees & Budget',
            'Planning & Conservation',
            'Timelines & Process',
            'Working Together',
          ],
        },
        validation: 'required',
      },
      { name: 'question', title: 'Client Question', type: 'string', validation: 'required' },
      { name: 'answer', title: 'Practice Answer', type: 'text', validation: 'required' },
    ],
  },
] as const;
