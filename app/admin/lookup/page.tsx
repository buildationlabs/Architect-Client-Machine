import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { PropertyDetectiveView } from '../../../packages/ui/property-detective-view';

export const dynamic = 'force-dynamic';

export default async function AdminLookupRoute({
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
      <PropertyDetectiveView clientId={clientId} />
    </FlowdeskAdminShell>
  );
}
