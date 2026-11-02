import { ClientConfigSchema, ClientContentSchema, type ClientConfig, type ClientContent } from './schema';
import architectConfigRaw from '../../clients/demo-architect/config.json';
import architectContentRaw from '../../clients/demo-architect/content.json';
import loftConfigRaw from '../../clients/demo-loft/config.json';
import loftContentRaw from '../../clients/demo-loft/content.json';

export type SupportedClientId = 'demo-architect' | 'demo-loft';

export interface LoadedClientDeployment {
  clientId: SupportedClientId;
  config: ClientConfig;
  content: ClientContent;
  isPreviewStaging: boolean;
}

const CLIENT_BUNDLES: Record<SupportedClientId, { config: unknown; content: unknown }> = {
  'demo-architect': {
    config: architectConfigRaw,
    content: architectContentRaw,
  },
  'demo-loft': {
    config: loftConfigRaw,
    content: loftContentRaw,
  },
};

export function resolveClientId(overrideId?: string | null): SupportedClientId {
  if (overrideId === 'demo-loft' || overrideId === 'demo-architect') {
    return overrideId;
  }
  const envClient = typeof process !== 'undefined' ? process.env.ACTIVE_CLIENT : undefined;
  if (envClient === 'demo-loft') {
    return 'demo-loft';
  }
  return 'demo-architect';
}

export function loadClientDeployment(overrideId?: string | null): LoadedClientDeployment {
  const clientId = resolveClientId(overrideId);
  const raw = CLIENT_BUNDLES[clientId];

  const config = ClientConfigSchema.parse(raw.config);
  const content = ClientContentSchema.parse(raw.content);

  const envStaging =
    typeof process !== 'undefined' && process.env.DEPLOYMENT_ENV === 'staging';

  return {
    clientId,
    config,
    content,
    isPreviewStaging: Boolean(config.previewDraft || envStaging),
  };
}

export function listAvailableClients(): Array<{ id: SupportedClientId; name: string; niche: string }> {
  return [
    { id: 'demo-architect', name: 'Alder & Vance Architects', niche: 'architect' },
    { id: 'demo-loft', name: 'Kensington Loft & Extension Studio', niche: 'loft' },
  ];
}
