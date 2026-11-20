import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { EnovaListingsManager } from '../../../packages/ui/enova-listings-manager';

export const dynamic = 'force-dynamic';

export default async function AdminOpportunitiesRoute({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
    autostart?: string;
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const clientId =
    resolvedParams?.client === 'demo-loft' ? 'demo-loft' : 'demo-architect';

  return (
    <FlowdeskAdminShell clientId={clientId}>
      <EnovaListingsManager clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
