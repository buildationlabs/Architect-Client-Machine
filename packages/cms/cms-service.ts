import {
  ClientContentSchema,
  ProjectSchema,
  ServiceSchema,
  FaqItemSchema,
  type ClientContent,
  type Project,
  type Service,
  type FaqItem,
} from '../config/schema';
import {
  resolveClientId,
  loadClientDeployment,
  type SupportedClientId,
  type LoadedClientDeployment,
} from '../config/loader';
import {
  ARCHITECTURAL_CMS_CONTENT_MODEL,
  type CmsProviderType,
  type CmsMetadataEnvelope,
} from './content-model';
import { SanityCmsAdapter, ContentfulCmsAdapter } from './adapters';
import architectContentRaw from '../../clients/demo-architect/content.json';
import loftContentRaw from '../../clients/demo-loft/content.json';

export interface LoadedCmsDeployment extends LoadedClientDeployment {
  cmsEnvelope: CmsMetadataEnvelope;
}

class HeadlessCmsStore {
  private activeProvider: CmsProviderType = 'sanity.io';
  private sanityAdapter = new SanityCmsAdapter();
  private contentfulAdapter = new ContentfulCmsAdapter();
  private contentByClient: Record<SupportedClientId, ClientContent> = {
    'demo-architect': ClientContentSchema.parse(architectContentRaw),
    'demo-loft': ClientContentSchema.parse(loftContentRaw),
  };
  private revisionCounter = 1;

  getActiveProvider(): CmsProviderType {
    const envProvider =
      typeof process !== 'undefined' ? process.env.CMS_PROVIDER : undefined;
    if (envProvider === 'contentful' || envProvider === 'sanity.io') {
      return envProvider;
    }
    return this.activeProvider;
  }

  setActiveProvider(provider: CmsProviderType): void {
    this.activeProvider = provider;
    this.revisionCounter += 1;
  }

  getContentModel() {
    return ARCHITECTURAL_CMS_CONTENT_MODEL;
  }

  async fetchDeploymentWithCms(
    clientOverride?: string | null,
    providerOverride?: CmsProviderType | null
  ): Promise<LoadedCmsDeployment> {
    const baseDeployment = loadClientDeployment(clientOverride);
    const clientId = resolveClientId(clientOverride);
    const provider = providerOverride ?? this.getActiveProvider();
    const adapter =
      provider === 'contentful' ? this.contentfulAdapter : this.sanityAdapter;

    const currentState = this.contentByClient[clientId];
    const syncResult = await adapter.fetchClientContent(clientId, currentState);

    return {
      ...baseDeployment,
      content: syncResult.content,
      cmsEnvelope: {
        ...syncResult.envelope,
        revisionId: `${syncResult.envelope.revisionId}.${this.revisionCounter}`,
      },
    };
  }

  /**
   * CMS Mutation: Create or Update an Architectural Project entry
   */
  upsertProject(
    clientId: SupportedClientId,
    projectInput: Partial<Project> & { title: string; type: string; location: string; borough: string }
  ): Project {
    const existingList = this.contentByClient[clientId].projects;
    const slug =
      projectInput.slug?.trim() ||
      projectInput.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const existingIdx = existingList.findIndex(
      (p) => p.id === projectInput.id || p.slug === slug
    );

    const newProject: Project = ProjectSchema.parse({
      schemaVersion: '1.0.0',
      id: projectInput.id || `cms-proj-${Date.now()}`,
      slug,
      title: projectInput.title,
      type: projectInput.type,
      location: projectInput.location,
      borough: projectInput.borough,
      year: projectInput.year ?? new Date().getFullYear(),
      size: projectInput.size || '260 sqm GIA',
      budgetBand: projectInput.budgetBand || '£450,000 – £750,000',
      role: projectInput.role || 'Full Architectural Service (RIBA Stages 1–6)',
      ribaStageOrBuildTime:
        projectInput.ribaStageOrBuildTime || 'Completed RIBA Stage 6',
      planningOutcome:
        projectInput.planningOutcome || 'Full Planning Consent Granted First Time',
      summary:
        projectInput.summary ||
        'Bespoke residential intervention combining natural material craft with high daylight performance.',
      brief:
        projectInput.brief ||
        'Reconfigure a constrained historic footprint into a calm, light-filled family residence.',
      approach:
        projectInput.approach ||
        'Collaborated with the borough conservation officer at pre-application stage to craft a contextual brick and timber volume.',
      outcome:
        projectInput.outcome ||
        'Delivered on budget with full planning support and upgraded thermal performance.',
      quantifiedImpact:
        projectInput.quantifiedImpact || '+45 sqm Added · EPC B · On Budget',
      featured: projectInput.featured ?? true,
      published: projectInput.published ?? true,
      order:
        projectInput.order ??
        (existingIdx >= 0 ? existingList[existingIdx].order : existingList.length + 1),
      heroImage: projectInput.heroImage ?? {
        url: '/plates/canonbury-courtyard.svg',
        alt: `${projectInput.title} architectural elevation study`,
        caption: `${projectInput.title} · ${projectInput.location}`,
        aspectRatio: '16:9',
        architecturalPlateSvg: 'canonbury',
      },
      gallery: projectInput.gallery ?? [
        {
          url: '/plates/canonbury-courtyard.svg',
          alt: `${projectInput.title} perspective plate`,
          caption: `01. Primary elevation study — ${projectInput.title}`,
          aspectRatio: '16:9',
          architecturalPlateSvg: 'canonbury',
        },
      ],
      keyFacts: projectInput.keyFacts ?? [
        { label: 'Local Authority', value: `London Borough of ${projectInput.borough}` },
        { label: 'Internal Floor Area', value: projectInput.size || '260 sqm GIA' },
        { label: 'Planning Outcome', value: projectInput.planningOutcome || 'Approved' },
      ],
    });

    if (existingIdx >= 0) {
      existingList[existingIdx] = newProject;
    } else {
      existingList.unshift(newProject);
    }

    this.revisionCounter += 1;
    return newProject;
  }

  /**
   * CMS Mutation: Toggle Published or Featured status on a Project
   */
  toggleProjectFlags(
    clientId: SupportedClientId,
    projectId: string,
    patch: { published?: boolean; featured?: boolean }
  ): Project | null {
    const proj = this.contentByClient[clientId].projects.find((p) => p.id === projectId);
    if (!proj) return null;
    if (typeof patch.published === 'boolean') proj.published = patch.published;
    if (typeof patch.featured === 'boolean') proj.featured = patch.featured;
    this.revisionCounter += 1;
    return proj;
  }

  /**
   * CMS Mutation: Create or Update an Architectural Service entry
   */
  upsertService(
    clientId: SupportedClientId,
    serviceInput: Partial<Service> & { title: string; summary: string }
  ): Service {
    const existingList = this.contentByClient[clientId].services;
    const slug =
      serviceInput.slug?.trim() ||
      serviceInput.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const nextNum = String(existingList.length + 1).padStart(2, '0');
    const parsed = ServiceSchema.parse({
      id: serviceInput.id || `cms-srv-${Date.now()}`,
      slug,
      number: serviceInput.number || nextNum,
      title: serviceInput.title,
      summary: serviceInput.summary,
      description: serviceInput.description || serviceInput.summary,
      deliverables:
        serviceInput.deliverables && serviceInput.deliverables.length > 0
          ? serviceInput.deliverables
          : [
              'Measured 3D laser survey & feasibility options',
              'Pre-application & full statutory planning submission',
              'RIBA Stage 4 technical construction package',
            ],
      typicalTimeline: serviceInput.typicalTimeline || '10–14 weeks to planning',
      typicalBudget: serviceInput.typicalBudget || '£250,000 – £1.2m+',
      processSteps:
        serviceInput.processSteps && serviceInput.processSteps.length > 0
          ? serviceInput.processSteps
          : ['Feasibility', 'Concept & Planning', 'Technical & Tender', 'Site Delivery'],
      order: serviceInput.order ?? existingList.length + 1,
      published: serviceInput.published ?? true,
    });

    const existingIdx = existingList.findIndex(
      (s) => s.id === parsed.id || s.slug === parsed.slug
    );
    if (existingIdx >= 0) {
      existingList[existingIdx] = parsed;
    } else {
      existingList.push(parsed);
    }

    this.revisionCounter += 1;
    return parsed;
  }

  /**
   * CMS Mutation: Update Practice About / Studio Information
   */
  updateAbout(
    clientId: SupportedClientId,
    patch: { headline?: string; leadParagraph?: string }
  ): ClientContent['about'] {
    const about = this.contentByClient[clientId].about;
    if (patch.headline && patch.headline.trim().length > 3) {
      about.headline = patch.headline.trim();
    }
    if (patch.leadParagraph && patch.leadParagraph.trim().length > 10) {
      about.leadParagraph = patch.leadParagraph.trim();
    }
    this.revisionCounter += 1;
    return about;
  }

  /**
   * CMS Mutation: Create or Update an FAQ entry
   */
  upsertFaq(
    clientId: SupportedClientId,
    faqInput: {
      id?: string;
      category: FaqItem['category'];
      question: string;
      answer: string;
    }
  ): FaqItem {
    const existingList = this.contentByClient[clientId].faqs;
    const parsed = FaqItemSchema.parse({
      id: faqInput.id || `cms-faq-${Date.now()}`,
      category: faqInput.category,
      question: faqInput.question,
      answer: faqInput.answer,
    });

    const idx = existingList.findIndex((f) => f.id === parsed.id);
    if (idx >= 0) {
      existingList[idx] = parsed;
    } else {
      existingList.unshift(parsed);
    }

    this.revisionCounter += 1;
    return parsed;
  }

  resetToSeed(clientId: SupportedClientId): void {
    this.contentByClient[clientId] = ClientContentSchema.parse(
      clientId === 'demo-loft' ? loftContentRaw : architectContentRaw
    );
    this.revisionCounter += 1;
  }
}

const globalForCms = globalThis as unknown as {
  __architectCmsStore?: HeadlessCmsStore;
};

export const headlessCmsStore =
  globalForCms.__architectCmsStore ??
  (globalForCms.__architectCmsStore = new HeadlessCmsStore());
