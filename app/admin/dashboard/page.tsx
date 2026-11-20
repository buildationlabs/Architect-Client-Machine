import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { FlowdeskDashboardView } from '../../../packages/ui/flowdesk-dashboard-view';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardRoute({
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
      <FlowdeskDashboardView clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
