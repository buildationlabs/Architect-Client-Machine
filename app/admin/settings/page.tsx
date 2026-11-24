import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { FlowdeskSettingsView } from '../../../packages/ui/flowdesk-settings-view';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsRoute({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const clientId: 'demo-architect' | 'demo-loft' =
    resolvedParams.client === 'demo-loft' ? 'demo-loft' : 'demo-architect';

  return (
    <FlowdeskAdminShell clientId={clientId}>
      <FlowdeskSettingsView clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
