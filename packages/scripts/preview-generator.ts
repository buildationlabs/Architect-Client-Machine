/**
 * Preview Generator & Client Provisioning Utility (PRD Section 9)
 * Generates a staging preview summary and validates a prospect's client folder in <2 hours.
 */
import { loadClientDeployment, type SupportedClientId } from '../config/loader';

export function generateProspectPreviewManifest(clientId: SupportedClientId) {
  const deployment = loadClientDeployment(clientId);
  const expiresAt = new Date(Date.now() + 14 * 86400 * 1000).toISOString();

  return {
    clientId: deployment.clientId,
    brandName: deployment.config.brand.name,
    niche: deployment.config.niche,
    previewUrl: `/?client=${deployment.clientId}`,
    previewDraftBanner: true,
    robotsNoIndex: true,
    expiresAt,
    seededProjectsCount: deployment.content.projects.length,
    seededServicesCount: deployment.content.services.length,
  };
}
