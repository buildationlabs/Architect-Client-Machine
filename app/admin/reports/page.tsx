import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { FlowdeskReportsView } from '../../../packages/ui/flowdesk-reports-view';

export const dynamic = 'force-dynamic';

export default async function AdminReportsRoute({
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
      <FlowdeskReportsView clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
