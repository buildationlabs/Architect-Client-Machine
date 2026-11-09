import React from 'react';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell } from '../../packages/ui/site-shell';
import { ProjectsGrid } from '../../packages/ui/projects-grid';
import { CenteredSectionHeader } from '../../packages/ui/motion-primitives';

export const dynamic = 'force-dynamic';

export default async function ProjectsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string; q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const publishedProjects = content.projects
    .filter((p) => p.published)
    .sort((a, b) => a.order - b.order);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-14">
        <CenteredSectionHeader
          as="h1"
          kicker={`Portfolio Archive · ${config.brand.name}`}
          title="Selected Architectural Works & Completed Commissions"
          subtitle="Search by project title or London borough in real-time, or filter our built work by architectural style and commission type."
          accentColor={config.brand.colors.accent}
        />

        <ProjectsGrid
          config={config}
          projects={publishedProjects}
          activeClientId={clientId}
          initialSearchQuery={resolvedParams?.q || ''}
        />
      </section>
    </SiteShell>
  );
}
