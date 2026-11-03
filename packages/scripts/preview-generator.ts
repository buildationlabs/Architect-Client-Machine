import { loadClientDeployment } from '../config/loader';
import type { ClientConfig } from '../config/schema';

export interface ProspectPreviewInput {
  prospectName: string;
  niche: 'architect' | 'loft';
  locality: string;
  postcode: string;
  accentHex?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface ProspectPreviewBundle {
  clientId: string;
  previewDraft: true;
  createdAt: string;
  expiresAt: string;
  stagingUrl: string;
  robotsMeta: 'noindex, nofollow';
  config: ClientConfig;
  seededTestLeadSummary: {
    name: string;
    postcode: string;
    projectType: string;
    score: number;
    qualified: boolean;
  };
}

export interface ClientHandoverManifest {
  clientId: string;
  brandName: string;
  niche: 'architect' | 'loft';
  generatedAt: string;
  deploymentTopology: 'one-deployment-per-client';
  checklist: Array<{
    step: number;
    category: 'Repository' | 'Firebase' | 'Vercel' | 'DNS' | 'Credentials' | 'Verification';
    task: string;
    commandOrLocation: string;
    status: 'ready';
  }>;
  envTemplate: Record<string, string>;
}

/**
 * Generates a staging Preview Deployment Bundle for a prospect firm in under 30 minutes (PRD Section 7.1).
 * Sets `previewDraft: true`, `noindex`, a 14-day expiry timestamp, and a seeded test enquiry.
 */
export function generateProspectPreviewBundle(
  input: ProspectPreviewInput
): ProspectPreviewBundle {
  const baseClientId = input.niche === 'loft' ? 'demo-loft' : 'demo-architect';
  const { config: baseConfig } = loadClientDeployment(baseClientId);

  const slug = input.prospectName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'prospect-studio';

  const now = new Date();
  const expires = new Date(now.getTime() + 14 * 86400 * 1000);
  const postcodePrefix = (input.postcode.trim().split(' ')[0] || 'N1').toUpperCase();

  const previewConfig: ClientConfig = {
    ...baseConfig,
    clientId: `preview-${slug}`,
    niche: input.niche,
    previewDraft: true,
    brand: {
      ...baseConfig.brand,
      name: input.prospectName.trim(),
      shortName: input.prospectName.trim().split(' ')[0] || input.prospectName.trim(),
      logoText: input.prospectName.trim().toUpperCase(),
      colors: {
        ...baseConfig.brand.colors,
        accent: input.accentHex || baseConfig.brand.colors.accent,
      },
    },
    contact: {
      ...baseConfig.contact,
      email: input.contactEmail || `studio@${slug}.co.uk`,
      phone: input.contactPhone || baseConfig.contact.phone,
      address: {
        ...baseConfig.contact.address,
        locality: input.locality.trim() || baseConfig.contact.address.locality,
        postcode: input.postcode.trim().toUpperCase() || baseConfig.contact.address.postcode,
      },
      servicePostcodes: Array.from(
        new Set([postcodePrefix, ...baseConfig.contact.servicePostcodes])
      ),
    },
    milestones: {
      ...baseConfig.milestones,
      previewSentAt: now.toISOString().slice(0, 10),
      dayCounter: 0,
    },
  };

  return {
    clientId: previewConfig.clientId,
    previewDraft: true,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    stagingUrl: `https://preview-${slug}.buildationlabs.co.uk/?client=${baseClientId}&preview=true`,
    robotsMeta: 'noindex, nofollow',
    config: previewConfig,
    seededTestLeadSummary: {
      name: 'Sample Qualified Homeowner (Preview Seed)',
      postcode: `${postcodePrefix} 4AA`,
      projectType: baseConfig.enquiryForm.projectTypes[0]?.value ?? 'full-architectural-service',
      score: 92,
      qualified: true,
    },
  };
}

/**
 * Generates a complete, self-contained Client Handover & Ownership Transfer Manifest (PRD Section 14).
 */
export function generateClientHandoverManifest(
  clientId: string
): ClientHandoverManifest {
  const { config } = loadClientDeployment(clientId);

  return {
    clientId: config.clientId,
    brandName: config.brand.name,
    niche: config.niche,
    generatedAt: new Date().toISOString(),
    deploymentTopology: 'one-deployment-per-client',
    checklist: [
      {
        step: 1,
        category: 'Repository',
        task: `Export /clients/${config.clientId} config & content bundle to client-owned Git repository`,
        commandOrLocation: `/clients/${config.clientId}/config.json`,
        status: 'ready',
      },
      {
        step: 2,
        category: 'Firebase',
        task: 'Transfer Firebase Project Owner role & deploy zero-trust Firestore Security Rules',
        commandOrLocation: 'firestore.rules + firebase-blueprint.json',
        status: 'ready',
      },
      {
        step: 3,
        category: 'Vercel',
        task: 'Connect client Vercel project & set NEXT_PUBLIC_ACTIVE_CLIENT environment variable',
        commandOrLocation: `NEXT_PUBLIC_ACTIVE_CLIENT="${config.clientId}"`,
        status: 'ready',
      },
      {
        step: 4,
        category: 'DNS',
        task: 'Point client root & www DNS records to production deployment and verify TLS certificate',
        commandOrLocation: 'A 76.76.21.21 / CNAME cname.vercel-dns.com',
        status: 'ready',
      },
      {
        step: 5,
        category: 'Credentials',
        task: 'Rotate Resend API key, Cloudflare Turnstile secret, and Gemini API key to client billing',
        commandOrLocation: '.env.example',
        status: 'ready',
      },
      {
        step: 6,
        category: 'Verification',
        task: 'Submit live E2E test enquiry and confirm <60s auto-reply, owner alert, and CRM audit log',
        commandOrLocation: 'POST /api/enquiries',
        status: 'ready',
      },
    ],
    envTemplate: {
      NEXT_PUBLIC_ACTIVE_CLIENT: config.clientId,
      GEMINI_API_KEY: 'REQUIRED_CLIENT_SECRET',
      RESEND_API_KEY: 'REQUIRED_CLIENT_SECRET',
      TURNSTILE_SECRET_KEY: 'REQUIRED_CLIENT_SECRET',
      SANITY_PROJECT_ID: `${config.clientId}-cms`,
      SANITY_DATASET: 'production',
    },
  };
}
