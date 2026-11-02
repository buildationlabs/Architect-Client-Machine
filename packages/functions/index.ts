/**
 * Cloud Functions (2nd gen) Triggers & Scheduled Handlers (PRD Section 3.3, 6.4 & 6.6)
 * Framework-agnostic handlers invoked by Next.js API routes in local/preview environments
 * and deployable directly to Firebase Cloud Functions in production.
 */
import { architectStore } from '../integrations/pipeline/enquiry-pipeline';

export async function onLeadCreatedTrigger(payload: unknown, clientId?: string) {
  return architectStore.submitEnquiry(payload, clientId);
}

export async function ingestOpportunitiesWebhook(clientId?: string) {
  return architectStore.refreshOpportunities(clientId);
}
