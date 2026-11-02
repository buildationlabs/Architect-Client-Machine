import React from 'react';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell } from '../../packages/ui/site-shell';
import { ProjectsGrid } from '../../packages/ui/projects-grid';

export const dynamic = 'force-dynamic';

export default async function ProjectsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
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
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-12">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs text-[#57554F] font-mono">
            Portfolio Index · {config.brand.name} · CMS: {cmsEnvelope.provider}
          </p>
          <h1
            className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#141413]"
            style={{ textWrap: 'balance' }}
          >
            Selected architectural works and completed residential commissions.
          </h1>
          <p className="text-base text-[#57554F] leading-relaxed">
            Filter our built work by commission type or London borough to explore planning strategies, spatial sections, and delivered cost outcomes.
          </p>
        </div>

        <ProjectsGrid
          config={config}
          projects={publishedProjects}
          activeClientId={clientId}
        />
      </section>
    </SiteShell>
  );
}
