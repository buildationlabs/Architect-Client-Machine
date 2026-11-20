import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { BricklineLeadPipeline } from '../../../packages/ui/brickline-lead-pipeline';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsRoute({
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
      <BricklineLeadPipeline clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
