import React from 'react';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import {
  AdminOperationsConsole,
  type AdminConsoleSectionId,
  type AdminAdapterSummaryItem,
} from '../../packages/ui/admin-operations-console';
import { FlowdeskAdminShell } from '../../packages/ui/flowdesk-admin-shell';
import { FlowdeskDashboardView } from '../../packages/ui/flowdesk-dashboard-view';
import { architectStore } from '../../packages/integrations/pipeline/enquiry-pipeline';
import { getApifyRuntimeConfig } from '../../packages/integrations/providers/apify-client';
import type { ScoredLeadRecord } from '../../packages/integrations/core/schemas';

export const dynamic = 'force-dynamic';

const VALID_SECTIONS: AdminConsoleSectionId[] = [
  'dashboard',
  'leads',
  'generate-leads',
  'active-clients',
  'website-cms',
  'reports',
  'audit-log',
  'settings',
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
    tab?: string;
    autostart?: string;
    view?: string;
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const deployment = await headlessCmsStore.fetchDeploymentWithCms(
    resolvedParams?.client
  );

  const clientId: 'demo-architect' | 'demo-loft' =
    deployment?.clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect';
  const config = deployment.config;
  const content = deployment.content;
  const cmsEnvelope = deployment.cmsEnvelope;

  const rawLeads = architectStore.getLeads(clientId) ?? [];
  const leads: ScoredLeadRecord[] = Array.isArray(rawLeads)
    ? JSON.parse(JSON.stringify(rawLeads))
    : [];

  const opportunities = await architectStore.refreshOpportunities(clientId);
  const outreachQuota = architectStore.getOutreachQuotaStatus();
  const runner = architectStore.getRunner();
  const registry = architectStore.getRegistry();
  const apifyConfig = getApifyRuntimeConfig();

  const adapters: AdminAdapterSummaryItem[] = registry
    .listAllAdapters()
    .map((adapter) => ({
      id: adapter.manifest.id,
      type: adapter.manifest.type,
      vendor: adapter.manifest.vendor,
      circuitOpen: runner.isCircuitOpen(adapter.manifest.id),
      personalData: Boolean(adapter.manifest.personalData),
    }));

  const requestedTab = (resolvedParams?.tab || '') as AdminConsoleSectionId;
  const isClassicView =
    resolvedParams?.view === 'classic' ||
    (requestedTab && requestedTab !== 'dashboard');

  if (isClassicView) {
    const initialSection: AdminConsoleSectionId = VALID_SECTIONS.includes(
      requestedTab
    )
      ? requestedTab
      : 'dashboard';

    const autostart = resolvedParams?.autostart === '1';

    return (
      <AdminOperationsConsole
        clientId={clientId}
        config={config}
        content={content}
        cmsEnvelope={cmsEnvelope}
        leads={leads}
        opportunities={opportunities}
        outreachQuota={outreachQuota}
        adapters={adapters}
        apifyConfig={{
          userId: apifyConfig.userId,
          configured: apifyConfig.configured,
        }}
        initialSection={initialSection}
        autostart={autostart}
      />
    );
  }

  return (
    <FlowdeskAdminShell clientId={clientId}>
      <FlowdeskDashboardView clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
