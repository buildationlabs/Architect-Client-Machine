import {
  ClientContentSchema,
  type ClientContent,
  type Project,
  type Service,
  type FaqItem,
} from '../config/schema';
import type { CmsProviderType, CmsSyncResult } from './content-model';
import {
  sanityDocumentToProject,
  projectToSanityDocument,
  sanityDocumentToService,
  serviceToSanityDocument,
  sanityDocumentToFaq,
  faqToSanityDocument,
  sanityDocumentToAbout,
  type SanityProjectDocument,
  type SanityServiceDocument,
  type SanityFaqDocument,
} from './sanity-schema';
import architectContentRaw from '../../clients/demo-architect/content.json';
import loftContentRaw from '../../clients/demo-loft/content.json';

/**
 * Raw Sanity.io Document Structures (Content Lake v2025-02-19 format)
 */
export interface SanityRawDocumentBundle {
  result: {
    hero: ClientContent['hero'];
    about: ClientContent['about'] & { _id: string; _type: 'practiceAbout'; _rev: string };
    projects: SanityProjectDocument[];
    services: SanityServiceDocument[];
    process: ClientContent['process'];
    testimonials: ClientContent['testimonials'];
    faqs: SanityFaqDocument[];
  };
  ms: number;
}

/**
 * Raw Contentful Delivery API Entry Bundle Format
 */
export interface ContentfulRawEntryBundle {
  sys: { type: 'Array' };
  total: number;
  items: Array<{
    sys: {
      id: string;
      type: 'Entry';
      createdAt: string;
      updatedAt: string;
      revision: number;
      contentType: { sys: { type: 'Link'; linkType: 'ContentType'; id: string } };
    };
    fields: Record<string, unknown>;
  }>;
}

export interface HeadlessCmsAdapter {
  readonly providerId: CmsProviderType;
  readonly vendorName: string;
  fetchClientContent(
    clientId: 'demo-architect' | 'demo-loft',
    runtimeContentOverride?: ClientContent
  ): Promise<CmsSyncResult>;
}

/**
 * Converts canonical ClientContent into a realistic Sanity.io GROQ query response payload
 * (used when SANITY_PROJECT_ID is not set in environment, or for contract testing).
 */
export function buildSanityRawFixture(content: ClientContent): SanityRawDocumentBundle {
  return {
    ms: 14,
    result: {
      hero: content.hero,
      about: {
        _id: 'singleton-practiceAbout',
        _type: 'practiceAbout',
        _rev: 'rev-sanity-2026-11',
        ...content.about,
      },
      projects: content.projects.map((p) => projectToSanityDocument(p)),
      services: content.services.map((s) => serviceToSanityDocument(s)),
      process: content.process,
      testimonials: content.testimonials,
      faqs: content.faqs.map((f) => faqToSanityDocument(f)),
    },
  };
}

/**
 * Normalises a Sanity.io GROQ response back into canonical ClientContent v1.0.0
 * using the Zod-compatible schemas in `packages/cms/sanity-schema.ts`.
 */
export function normaliseSanityPayload(bundle: SanityRawDocumentBundle): ClientContent {
  const { result } = bundle;
  const candidate: ClientContent = {
    schemaVersion: '1.0.0',
    hero: result.hero,
    about: sanityDocumentToAbout(result.about),
    projects: result.projects.map((p) => sanityDocumentToProject(p)),
    services: result.services.map((s) => sanityDocumentToService(s)),
    process: result.process,
    testimonials: result.testimonials,
    faqs: result.faqs.map((f) => sanityDocumentToFaq(f)),
  };

  return ClientContentSchema.parse(candidate);
}

/**
 * Converts canonical ClientContent into a Contentful Delivery API (CDA) Entry Array payload.
 */
export function buildContentfulRawFixture(content: ClientContent): ContentfulRawEntryBundle {
  const now = new Date().toISOString();
  const items: ContentfulRawEntryBundle['items'] = [];

  items.push({
    sys: {
      id: 'entry-hero',
      type: 'Entry',
      createdAt: now,
      updatedAt: now,
      revision: 4,
      contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'practiceHero' } },
    },
    fields: { ...content.hero },
  });

  items.push({
    sys: {
      id: 'entry-about',
      type: 'Entry',
      createdAt: now,
      updatedAt: now,
      revision: 7,
      contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'practiceAbout' } },
    },
    fields: { ...content.about },
  });

  for (const proj of content.projects) {
    items.push({
      sys: {
        id: proj.id,
        type: 'Entry',
        createdAt: now,
        updatedAt: now,
        revision: 3,
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'architecturalProject' } },
      },
      fields: { ...proj },
    });
  }

  for (const srv of content.services) {
    items.push({
      sys: {
        id: srv.id,
        type: 'Entry',
        createdAt: now,
        updatedAt: now,
        revision: 2,
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'architecturalService' } },
      },
      fields: { ...srv },
    });
  }

  for (const stage of content.process) {
    items.push({
      sys: {
        id: `proc-${stage.stageNumber}`,
        type: 'Entry',
        createdAt: now,
        updatedAt: now,
        revision: 1,
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'processStage' } },
      },
      fields: { ...stage },
    });
  }

  for (const testItem of content.testimonials) {
    items.push({
      sys: {
        id: testItem.id,
        type: 'Entry',
        createdAt: now,
        updatedAt: now,
        revision: 1,
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'testimonial' } },
      },
      fields: { ...testItem },
    });
  }

  for (const faq of content.faqs) {
    items.push({
      sys: {
        id: faq.id,
        type: 'Entry',
        createdAt: now,
        updatedAt: now,
        revision: 2,
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'faqItem' } },
      },
      fields: { ...faq },
    });
  }

  return {
    sys: { type: 'Array' },
    total: items.length,
    items,
  };
}

/**
 * Normalises a Contentful Delivery API response back into canonical ClientContent v1.0.0.
 */
export function normaliseContentfulPayload(
  bundle: ContentfulRawEntryBundle,
  fallbackBase: ClientContent
): ClientContent {
  const heroEntry = bundle.items.find(
    (i) => i.sys.contentType.sys.id === 'practiceHero'
  );
  const aboutEntry = bundle.items.find(
    (i) => i.sys.contentType.sys.id === 'practiceAbout'
  );
  const projectEntries = bundle.items.filter(
    (i) => i.sys.contentType.sys.id === 'architecturalProject'
  );
  const serviceEntries = bundle.items.filter(
    (i) => i.sys.contentType.sys.id === 'architecturalService'
  );
  const processEntries = bundle.items.filter(
    (i) => i.sys.contentType.sys.id === 'processStage'
  );
  const testimonialEntries = bundle.items.filter(
    (i) => i.sys.contentType.sys.id === 'testimonial'
  );
  const faqEntries = bundle.items.filter(
    (i) => i.sys.contentType.sys.id === 'faqItem'
  );

  const candidate = {
    schemaVersion: '1.0.0' as const,
    hero: heroEntry ? (heroEntry.fields as unknown as ClientContent['hero']) : fallbackBase.hero,
    about: aboutEntry
      ? (aboutEntry.fields as unknown as ClientContent['about'])
      : fallbackBase.about,
    projects: projectEntries.map((e) => ({
      schemaVersion: '1.0.0' as const,
      ...(e.fields as unknown as Omit<Project, 'id' | 'schemaVersion'>),
      id: e.sys.id,
    })),
    services: serviceEntries.map((e) => ({
      ...(e.fields as unknown as Omit<Service, 'id'>),
      id: e.sys.id,
    })),
    process:
      processEntries.length > 0
        ? (processEntries.map((e) => e.fields) as unknown as ClientContent['process'])
        : fallbackBase.process,
    testimonials:
      testimonialEntries.length > 0
        ? testimonialEntries.map((e) => ({
            ...(e.fields as unknown as ClientContent['testimonials'][0]),
            id: e.sys.id,
          }))
        : fallbackBase.testimonials,
    faqs: faqEntries.map((e) => ({
      ...(e.fields as unknown as Omit<FaqItem, 'id'>),
      id: e.sys.id,
    })),
  };

  return ClientContentSchema.parse(candidate);
}

/**
 * 1. Sanity.io Headless CMS Adapter
 * Uses live Sanity HTTP GROQ endpoint if SANITY_PROJECT_ID is configured;
 * otherwise fails soft to recorded Sanity document fixtures.
 */
export class SanityCmsAdapter implements HeadlessCmsAdapter {
  readonly providerId = 'sanity.io' as const;
  readonly vendorName = 'Sanity.io Content Lake (GROQ v2025-02-19)';

  async fetchClientContent(
    clientId: 'demo-architect' | 'demo-loft',
    runtimeContentOverride?: ClientContent
  ): Promise<CmsSyncResult> {
    const baseContent =
      runtimeContentOverride ??
      ClientContentSchema.parse(
        clientId === 'demo-loft' ? loftContentRaw : architectContentRaw
      );

    const projectId =
      typeof process !== 'undefined' ? process.env.SANITY_PROJECT_ID : undefined;
    const dataset =
      (typeof process !== 'undefined' ? process.env.SANITY_DATASET : undefined) ||
      'production';
    const token =
      typeof process !== 'undefined' ? process.env.SANITY_API_TOKEN : undefined;

    if (projectId && projectId.trim().length > 0) {
      try {
        const groq = `{
          "hero": *[_type == "practiceHero" && clientId == $clientId][0],
          "about": *[_type == "practiceAbout" && clientId == $clientId][0],
          "projects": *[_type == "architecturalProject" && clientId == $clientId] | order(order asc),
          "services": *[_type == "architecturalService" && clientId == $clientId] | order(order asc),
          "process": *[_type == "processStage" && clientId == $clientId] | order(stageNumber asc),
          "testimonials": *[_type == "testimonial" && clientId == $clientId],
          "faqs": *[_type == "faqItem" && clientId == $clientId]
        }`;
        const url = `https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}?query=${encodeURIComponent(
          groq
        )}&$clientId="${clientId}"`;

        const res = await fetch(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          next: { revalidate: 60 },
        });
        if (res.ok) {
          const rawJson = (await res.json()) as SanityRawDocumentBundle;
          if (rawJson?.result?.projects?.length) {
            const normalised = normaliseSanityPayload(rawJson);
            return {
              envelope: {
                schemaVersion: '1.0.0',
                provider: 'sanity.io',
                spaceOrProjectId: projectId,
                datasetOrEnvironment: dataset,
                syncedAt: new Date().toISOString(),
                revisionId: rawJson.result.about?._rev ?? 'live-sanity-rev',
                usingLiveCredentials: true,
              },
              content: normalised,
            };
          }
        }
      } catch {
        // Fail soft to recorded Sanity fixture bundle
      }
    }

    const fixtureBundle = buildSanityRawFixture(baseContent);
    const normalised = normaliseSanityPayload(fixtureBundle);

    return {
      envelope: {
        schemaVersion: '1.0.0',
        provider: 'sanity.io',
        spaceOrProjectId: projectId || `sanity-${clientId}-studio`,
        datasetOrEnvironment: dataset,
        syncedAt: new Date().toISOString(),
        revisionId: `sanity-rev-${clientId}-v1`,
        usingLiveCredentials: false,
      },
      content: normalised,
    };
  }
}

/**
 * 2. Contentful Headless CMS Adapter
 * Uses live Contentful Content Delivery API if CONTENTFUL_SPACE_ID & CONTENTFUL_ACCESS_TOKEN are set;
 * otherwise fails soft to recorded Contentful Entry/Asset fixtures.
 */
export class ContentfulCmsAdapter implements HeadlessCmsAdapter {
  readonly providerId = 'contentful' as const;
  readonly vendorName = 'Contentful Content Delivery API (CDA / GraphQL)';

  async fetchClientContent(
    clientId: 'demo-architect' | 'demo-loft',
    runtimeContentOverride?: ClientContent
  ): Promise<CmsSyncResult> {
    const baseContent =
      runtimeContentOverride ??
      ClientContentSchema.parse(
        clientId === 'demo-loft' ? loftContentRaw : architectContentRaw
      );

    const spaceId =
      typeof process !== 'undefined' ? process.env.CONTENTFUL_SPACE_ID : undefined;
    const environment =
      (typeof process !== 'undefined'
        ? process.env.CONTENTFUL_ENVIRONMENT
        : undefined) || 'master';
    const accessToken =
      typeof process !== 'undefined'
        ? process.env.CONTENTFUL_ACCESS_TOKEN
        : undefined;

    if (spaceId && accessToken) {
      try {
        const url = `https://cdn.contentful.com/spaces/${spaceId}/environments/${environment}/entries?limit=200`;
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${accessToken}` },
          next: { revalidate: 60 },
        });
        if (res.ok) {
          const rawJson = (await res.json()) as ContentfulRawEntryBundle;
          if (rawJson?.items?.length) {
            const normalised = normaliseContentfulPayload(rawJson, baseContent);
            return {
              envelope: {
                schemaVersion: '1.0.0',
                provider: 'contentful',
                spaceOrProjectId: spaceId,
                datasetOrEnvironment: environment,
                syncedAt: new Date().toISOString(),
                revisionId: `cf-live-${rawJson.total}`,
                usingLiveCredentials: true,
              },
              content: normalised,
            };
          }
        }
      } catch {
        // Fail soft to recorded Contentful fixture bundle
      }
    }

    const fixtureBundle = buildContentfulRawFixture(baseContent);
    const normalised = normaliseContentfulPayload(fixtureBundle, baseContent);

    return {
      envelope: {
        schemaVersion: '1.0.0',
        provider: 'contentful',
        spaceOrProjectId: spaceId || `cf-space-${clientId}`,
        datasetOrEnvironment: environment,
        syncedAt: new Date().toISOString(),
        revisionId: `cf-rev-${fixtureBundle.total}-entries`,
        usingLiveCredentials: false,
      },
      content: normalised,
    };
  }
}
