import React from 'react';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { ProjectsGrid } from '../../packages/ui/projects-grid';
import { MarqueeTicker } from '../../packages/ui/marquee-ticker';
import { RevealOnScroll } from '../../packages/ui/motion-primitives';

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

  const isLoft = config.niche === 'loft';

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Page Header Banner */}
      <PageHeaderBanner
        title={isLoft ? 'Built Loft Projects & Case Studies' : 'Projects Portfolio'}
        breadcrumbs={[
          { label: 'Home', href: withClientParam('/', clientId) },
          { label: 'Projects' },
        ]}
      />

      {/* 2. Main Portfolio Section */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        {/* Section Heading matching New Screens/projects page.png */}
        <RevealOnScroll className="text-center space-y-3 max-w-3xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
            — OUR PROJECTS
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
            Explore{' '}
            <span className="font-serif italic text-[#E2A03F] font-normal">
              Our Portfolio
            </span>{' '}
            of Featured Projects
          </h2>
          <p className="text-sm sm:text-base text-[#57554F] leading-relaxed">
            Search by project title or London borough in real-time, or click the filter icon to
            narrow works by architectural style, commission type, and borough.
          </p>
        </RevealOnScroll>

        {/* 3. Interactive Projects Grid with Pills & Search */}
        <ProjectsGrid
          config={config}
          projects={publishedProjects}
          activeClientId={clientId}
          initialSearchQuery={resolvedParams?.q || ''}
        />
      </section>

      {/* 4. Infinite Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />
    </SiteShell>
  );
}
