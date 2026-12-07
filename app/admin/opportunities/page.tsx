import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { PlanningRadarView } from '../../../packages/ui/planning-radar-view';
import { resolvePracticeProfile } from '../../../packages/config/practice-profile';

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
  const practiceProfile = resolvePracticeProfile(clientId);

  return (
    <FlowdeskAdminShell clientId={clientId}>
      <PlanningRadarView
        clientId={clientId}
        practiceProfile={practiceProfile}
      />
    </FlowdeskAdminShell>
  );
}
