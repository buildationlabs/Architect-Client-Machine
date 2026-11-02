import { z } from 'zod';
import {
  SCHEMA_VERSION,
  ProjectSchema,
  ServiceSchema,
  FaqItemSchema,
  ClientContentSchema,
} from '../config/schema';

export type CmsProviderType = 'sanity.io' | 'contentful';

export const CmsMetadataEnvelopeSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  provider: z.enum(['sanity.io', 'contentful']),
  spaceOrProjectId: z.string(),
  datasetOrEnvironment: z.string(),
  syncedAt: z.string(),
  revisionId: z.string(),
  usingLiveCredentials: z.boolean(),
});

export const CmsSyncResultSchema = z.object({
  envelope: CmsMetadataEnvelopeSchema,
  content: ClientContentSchema,
});

export type CmsMetadataEnvelope = z.infer<typeof CmsMetadataEnvelopeSchema>;
export type CmsSyncResult = z.infer<typeof CmsSyncResultSchema>;

/**
 * Formal Content Model Specification for Architectural Practices
 * Compatible with Sanity.io Schema Types & Contentful Content Types.
 */
export interface ContentFieldDefinition {
  name: string;
  title: string;
  sanityType: string;
  contentfulType: string;
  required: boolean;
  description: string;
  validationRule: string;
}

export interface ContentTypeModel {
  id: string;
  title: string;
  description: string;
  displayField: string;
  usedOnPages: string[];
  fields: ContentFieldDefinition[];
  groqQuerySnippet: string;
  contentfulGraphQlSnippet: string;
}

export const ARCHITECTURAL_CMS_CONTENT_MODEL: ContentTypeModel[] = [
  {
    id: 'architecturalProject',
    title: 'Architectural Project (Case Study)',
    description:
      'Portfolio commission entry with RIBA stage progression, planning outcome, GIA floor area, architectural plates, and quantified value uplift.',
    displayField: 'title',
    usedOnPages: ['/', '/projects', '/projects/[slug]'],
    fields: [
      {
        name: 'title',
        title: 'Project Title',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Official name of the commission (e.g. "Canonbury Courtyard House").',
        validationRule: 'Rule.required().min(4).max(120)',
      },
      {
        name: 'slug',
        title: 'URL Slug',
        sanityType: 'slug',
        contentfulType: 'Symbol (Unique)',
        required: true,
        description: 'Clean URL identifier used for /projects/[slug].',
        validationRule: 'Rule.required()',
      },
      {
        name: 'type',
        title: 'Commission Typology',
        sanityType: 'string (options.list)',
        contentfulType: 'Symbol (Predefined Values)',
        required: true,
        description:
          'Categorises the project for portfolio filtering (e.g. Listed Building & Heritage Refurbishment, Bespoke New-Build Dwelling, Mansard Loft Conversion).',
        validationRule: 'Rule.required()',
      },
      {
        name: 'location',
        title: 'Postcode & Area Display',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Human-readable locality and outward postcode (e.g. "Islington, N1").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'borough',
        title: 'London Borough / Planning Authority',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Used for borough filter tabs on /projects.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'year',
        title: 'Completion Year',
        sanityType: 'number',
        contentfulType: 'Integer',
        required: true,
        description: 'Year RIBA Stage 6 Practical Completion was certified.',
        validationRule: 'Rule.required().integer().min(2000).max(2035)',
      },
      {
        name: 'size',
        title: 'Gross Internal Area (GIA)',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Total or added internal floor area in sqm (e.g. "310 sqm GIA").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'budgetBand',
        title: 'Construction Budget Band',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Contract value range (e.g. "£750,000 – £1.1m").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'role',
        title: 'Practice Role & Appointment',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Scope of appointment (e.g. "Full Architect & Lead Consultant (RIBA Stages 1–6)").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'ribaStageOrBuildTime',
        title: 'RIBA Stage Reached / Build Duration',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Stage milestone for architects or on-site weeks for loft/extension firms.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'planningOutcome',
        title: 'Planning & Heritage Outcome',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Statutory planning achievement (e.g. "Grade II Listed Building Consent Granted First Time").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'quantifiedImpact',
        title: 'Quantified Outcome Metric',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Concrete proof string displayed on project cards (e.g. "+52 sqm living area · EPC upgraded E → B").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'summary',
        title: 'Editorial Summary',
        sanityType: 'text',
        contentfulType: 'Text',
        required: true,
        description: '1–2 sentence monograph introduction shown on index cards and SEO meta description.',
        validationRule: 'Rule.required().max(280)',
      },
      {
        name: 'brief',
        title: '01. The Client Brief & Site Context',
        sanityType: 'text / array<block>',
        contentfulType: 'RichText / Text',
        required: true,
        description: 'Spatial challenges and client aspirations prior to appointment.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'approach',
        title: '02. Architectural & Planning Approach',
        sanityType: 'text / array<block>',
        contentfulType: 'RichText / Text',
        required: true,
        description: 'Massing, daylight envelope, structural, and material strategy.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'outcome',
        title: '03. Built Outcome & Value Delivered',
        sanityType: 'text / array<block>',
        contentfulType: 'RichText / Text',
        required: true,
        description: 'Planning committee result, tender accuracy, and thermal/spatial outcome.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'heroImage',
        title: 'Primary Architectural Plate / Hero Media',
        sanityType: 'image (with alt, caption, aspectRatio, plateKey)',
        contentfulType: 'Asset Link',
        required: true,
        description: 'High-resolution elevation, section, or twilight photograph.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'keyFacts',
        title: 'Technical Dossier Key Facts',
        sanityType: 'array<object{label, value}>',
        contentfulType: 'Array<Object>',
        required: true,
        description: 'Structured specification rows (Local Authority, Structural Engineer, U-Value, Embodied Carbon).',
        validationRule: 'Rule.required().min(2)',
      },
      {
        name: 'featured',
        title: 'Feature on Home Page',
        sanityType: 'boolean',
        contentfulType: 'Boolean',
        required: true,
        description: 'Controls inclusion in the Home page Selected Works bento grid.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'published',
        title: 'Published Status',
        sanityType: 'boolean',
        contentfulType: 'Boolean',
        required: true,
        description: 'Unpublished drafts are hidden from public routes and XML sitemap.',
        validationRule: 'Rule.required()',
      },
    ],
    groqQuerySnippet: `*[_type == "architecturalProject" && clientId == $clientId && published == true] | order(order asc) {
  "id": _id,
  "slug": slug.current,
  title,
  type,
  location,
  borough,
  year,
  size,
  budgetBand,
  role,
  ribaStageOrBuildTime,
  planningOutcome,
  quantifiedImpact,
  summary,
  brief,
  approach,
  outcome,
  featured,
  published,
  order,
  heroImage,
  gallery,
  keyFacts
}`,
    contentfulGraphQlSnippet: `query GetArchitecturalProjects($clientId: String!) {
  architecturalProjectCollection(where: { clientId: $clientId, published: true }, order: order_ASC) {
    items {
      sys { id }
      slug
      title
      type
      location
      borough
      year
      size
      budgetBand
      role
      ribaStageOrBuildTime
      planningOutcome
      quantifiedImpact
      summary
      brief
      approach
      outcome
      featured
      published
      order
      heroImage { url title description }
      keyFacts
    }
  }
}`,
  },
  {
    id: 'architecturalService',
    title: 'Architectural Service & Scope',
    description:
      'Practice capability block detailing RIBA stages, deliverables, typical timelines, and construction budget brackets.',
    displayField: 'title',
    usedOnPages: ['/', '/services'],
    fields: [
      {
        name: 'number',
        title: 'Editorial Index Number',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Clean chapter numbering (e.g. "01", "02", "03").',
        validationRule: 'Rule.required()',
      },
      {
        name: 'title',
        title: 'Service Title',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Heading of the service offering.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'slug',
        title: 'Anchor Slug',
        sanityType: 'slug',
        contentfulType: 'Symbol',
        required: true,
        description: 'Section anchor on /services#<slug>.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'summary',
        title: 'Card Summary',
        sanityType: 'text',
        contentfulType: 'Text',
        required: true,
        description: 'Concise overview displayed on the Home page capabilities grid.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'description',
        title: 'Full Scope Description',
        sanityType: 'text',
        contentfulType: 'Text',
        required: true,
        description: 'Detailed explanation of how the practice delivers this service.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'deliverables',
        title: 'Stage Deliverables List',
        sanityType: 'array<string>',
        contentfulType: 'Array<Symbol>',
        required: true,
        description: 'Concrete drawings, reports, and approvals included.',
        validationRule: 'Rule.required().min(2)',
      },
      {
        name: 'typicalTimeline',
        title: 'Typical Programme Timeline',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Expected duration for planning, technical design, and construction.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'typicalBudget',
        title: 'Guide Construction Budget Bracket',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Target construction investment range.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'processSteps',
        title: 'Sequential Work Stages',
        sanityType: 'array<string>',
        contentfulType: 'Array<Symbol>',
        required: true,
        description: 'Ordered RIBA or Design & Build steps.',
        validationRule: 'Rule.required().min(3)',
      },
    ],
    groqQuerySnippet: `*[_type == "architecturalService" && clientId == $clientId && published == true] | order(order asc) {
  "id": _id,
  "slug": slug.current,
  number,
  title,
  summary,
  description,
  deliverables,
  typicalTimeline,
  typicalBudget,
  processSteps,
  order,
  published
}`,
    contentfulGraphQlSnippet: `query GetServices($clientId: String!) {
  architecturalServiceCollection(where: { clientId: $clientId, published: true }, order: order_ASC) {
    items {
      sys { id }
      slug
      number
      title
      summary
      description
      deliverables
      typicalTimeline
      typicalBudget
      processSteps
    }
  }
}`,
  },
  {
    id: 'practiceAbout',
    title: 'Studio Profile, Principals & Accreditations',
    description:
      'Singleton document governing the About / Studio page, Founding Principals bios, studio philosophy, and statutory registrations (RIBA, ARB, Passivhaus, FMB).',
    displayField: 'headline',
    usedOnPages: ['/', '/about'],
    fields: [
      {
        name: 'headline',
        title: 'Studio Manifesto Headline',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Primary H1 statement on /about.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'leadParagraph',
        title: 'Lead Introduction Paragraph',
        sanityType: 'text',
        contentfulType: 'Text',
        required: true,
        description: 'Founding history, location, and core architectural focus.',
        validationRule: 'Rule.required()',
      },
      {
        name: 'narrative',
        title: 'Practice Narrative Paragraphs',
        sanityType: 'array<text>',
        contentfulType: 'Array<Text>',
        required: true,
        description: 'Detailed paragraphs covering planning fluency, principal leadership, and craft.',
        validationRule: 'Rule.required().min(1)',
      },
      {
        name: 'philosophy',
        title: 'Studio Commitments / Pillars',
        sanityType: 'array<object{title, description}>',
        contentfulType: 'Array<Object>',
        required: true,
        description: 'Three core practice principles shown on /about.',
        validationRule: 'Rule.required().min(2)',
      },
      {
        name: 'principals',
        title: 'Principals & Senior Leadership',
        sanityType: 'array<object{name, role, credentials, bio, notableWork}>',
        contentfulType: 'Array<Entry<TeamMember>>',
        required: true,
        description: 'Leadership bios with ARB/RIBA registration and notable built works.',
        validationRule: 'Rule.required().min(1)',
      },
      {
        name: 'accreditations',
        title: 'Statutory Registrations & Insurance',
        sanityType: 'array<object{code, name, detail}>',
        contentfulType: 'Array<Object>',
        required: true,
        description: 'Practice trust badges (RIBA, ARB, Passivhaus, PII cover).',
        validationRule: 'Rule.required().min(2)',
      },
    ],
    groqQuerySnippet: `*[_type == "practiceAbout" && clientId == $clientId][0] {
  headline,
  leadParagraph,
  narrative,
  philosophy,
  principals,
  accreditations
}`,
    contentfulGraphQlSnippet: `query GetPracticeAbout($clientId: String!) {
  practiceAboutCollection(where: { clientId: $clientId }, limit: 1) {
    items {
      headline
      leadParagraph
      narrative
      philosophy
      principals
      accreditations
    }
  }
}`,
  },
  {
    id: 'faqItem',
    title: 'FAQ & Objection-Handling Entry',
    description:
      'Structured Q&A item addressing architectural fees, conservation policy, timelines, and contractor tenders. Automatically populates Schema.org FAQPage JSON-LD.',
    displayField: 'question',
    usedOnPages: ['/', '/faq'],
    fields: [
      {
        name: 'category',
        title: 'Topic Category',
        sanityType: 'string (options.list)',
        contentfulType: 'Symbol',
        required: true,
        description: 'One of: "Fees & Budget", "Planning & Conservation", "Timelines & Process", "Working Together".',
        validationRule: 'Rule.required()',
      },
      {
        name: 'question',
        title: 'Prospective Client Question',
        sanityType: 'string',
        contentfulType: 'Symbol',
        required: true,
        description: 'Clear question phrasing matching homeowner search intent.',
        validationRule: 'Rule.required().min(10)',
      },
      {
        name: 'answer',
        title: 'Authoritative Practice Answer',
        sanityType: 'text',
        contentfulType: 'Text',
        required: true,
        description: 'Transparent, specific answer removing buyer uncertainty.',
        validationRule: 'Rule.required().min(20)',
      },
    ],
    groqQuerySnippet: `*[_type == "faqItem" && clientId == $clientId] | order(order asc) {
  "id": _id,
  category,
  question,
  answer
}`,
    contentfulGraphQlSnippet: `query GetFaqs($clientId: String!) {
  faqItemCollection(where: { clientId: $clientId }, order: order_ASC) {
    items {
      sys { id }
      category
      question
      answer
    }
  }
}`,
  },
];

export {
  ProjectSchema,
  ServiceSchema,
  FaqItemSchema,
  ClientContentSchema,
};
