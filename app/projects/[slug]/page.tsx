import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../../packages/ui/site-shell';
import { ArchitecturalPlate } from '../../../packages/ui/architectural-plates';
import { ProjectGalleryLightbox } from '../../../packages/ui/project-gallery-lightbox';
import { CollapsibleProjectDossier } from '../../../packages/ui/collapsible-project-dossier';
import { RevealOnScroll, CenteredSectionHeader } from '../../../packages/ui/motion-primitives';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ client?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedSearch?.client);

  const project = content.projects.find((p) => p.slug === slug);
  if (!project) {
    notFound();
  }

  const relatedProjects = content.projects
    .filter((p) => p.slug !== project.slug && p.published)
    .slice(0, 2);

  // Pull up to 5 distinct images: 1 hero + 4 gallery (1 for Brief, 1 for Approach, rest for Drawings/Gallery)
  const briefImage = project.gallery[0] ?? project.heroImage;
  const approachImage = project.gallery[1] ?? project.gallery[0] ?? project.heroImage;
  const remainingGalleryImages =
    project.gallery.length > 2 ? project.gallery.slice(2) : project.gallery;

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      <article className="max-w-[1320px] mx-auto px-6 py-12 md:py-16 space-y-16">
        {/* 1. Left-Aligned Header, Subtext, and Image 1 Directly Below */}
        <RevealOnScroll direction="down" className="space-y-6 text-left max-w-4xl">
          <div>
            <Link
              href={withClientParam('/projects', clientId)}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#57554F] hover:text-[#141413] px-4 py-1.5 rounded-full border bg-white transition-colors"
              style={{ borderColor: config.brand.colors.border }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio Archive</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2 text-xs text-[#9E3B24] font-mono tabular-nums uppercase tracking-wider">
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span>{project.type}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.size}</span>
          </div>

          <h1
            className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-[#141413] text-left"
            style={{ textWrap: 'balance' }}
          >
            {project.title}
          </h1>

          <p className="text-base md:text-lg text-[#57554F] leading-relaxed max-w-3xl text-left">
            {project.summary}
          </p>
        </RevealOnScroll>

        {/* Image 1: Hero Architectural Elevation */}
        <RevealOnScroll delay={0.05} direction="down">
          <figure
            className="border rounded-3xl bg-white overflow-hidden shadow-sm"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="aspect-[21/9]">
              <ArchitecturalPlate
                plate={
                  project.heroImage.url?.startsWith('/images/')
                    ? project.heroImage.url
                    : (project.heroImage.architecturalPlateSvg ?? project.slug)
                }
                title={project.heroImage.alt}
                className="w-full h-full"
              />
            </div>
            <figcaption
              className="px-6 py-4 text-xs text-[#57554F] border-t flex flex-wrap items-center justify-between gap-4 font-mono tabular-nums"
              style={{ borderColor: config.brand.colors.border }}
            >
              <span>{project.heroImage.caption}</span>
              <span className="text-[#0F1D3A] font-sans font-semibold">
                {project.quantifiedImpact}
              </span>
            </figcaption>
          </figure>
        </RevealOnScroll>

        {/* 2. Section 01: Client Brief & Site Context (Text Left + Image 2 Right) */}
        <RevealOnScroll delay={0.05} direction="down">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4 text-left">
              <p className="text-xs font-mono uppercase tracking-widest text-[#9E3B24] font-semibold">
                01 · Site &amp; Context
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#141413] tracking-tight text-left">
                The Client Brief &amp; Site Context
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">
                {project.brief}
              </p>
            </div>

            <figure
              className="lg:col-span-6 border rounded-3xl bg-white overflow-hidden shadow-xs"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="aspect-[16/10]">
                <ArchitecturalPlate
                  plate={
                    briefImage.url?.startsWith('/images/')
                      ? briefImage.url
                      : (briefImage.architecturalPlateSvg ?? project.slug)
                  }
                  title={briefImage.alt}
                  className="w-full h-full"
                />
              </div>
              <figcaption
                className="px-5 py-3 text-xs text-[#57554F] border-t font-mono"
                style={{ borderColor: config.brand.colors.border }}
              >
                {briefImage.caption}
              </figcaption>
            </figure>
          </section>
        </RevealOnScroll>

        {/* 3. Section 02: Architectural & Planning Approach (Image 3 Left + Text Right) */}
        <RevealOnScroll delay={0.06} direction="down">
          <section
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-10 border-t"
            style={{ borderColor: config.brand.colors.border }}
          >
            <figure
              className="lg:col-span-6 lg:order-1 order-2 border rounded-3xl bg-white overflow-hidden shadow-xs"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="aspect-[16/10]">
                <ArchitecturalPlate
                  plate={
                    approachImage.url?.startsWith('/images/')
                      ? approachImage.url
                      : (approachImage.architecturalPlateSvg ?? project.slug)
                  }
                  title={approachImage.alt}
                  className="w-full h-full"
                />
              </div>
              <figcaption
                className="px-5 py-3 text-xs text-[#57554F] border-t font-mono"
                style={{ borderColor: config.brand.colors.border }}
              >
                {approachImage.caption}
              </figcaption>
            </figure>

            <div className="lg:col-span-6 lg:order-2 order-1 space-y-4 text-left">
              <p className="text-xs font-mono uppercase tracking-widest text-[#9E3B24] font-semibold">
                02 · Design Strategy
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#141413] tracking-tight text-left">
                Architectural &amp; Planning Approach
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">
                {project.approach}
              </p>
              <div
                className="p-4 rounded-2xl border bg-[#FAF9F5] text-sm text-[#57554F]"
                style={{ borderColor: config.brand.colors.border }}
              >
                <strong className="text-[#141413] font-semibold">Built Outcome: </strong>
                {project.outcome}
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* 4. Project Dossier Below Brief & Approach (Default Open, Toggleable) */}
        <RevealOnScroll delay={0.06} direction="down">
          <CollapsibleProjectDossier
            role={project.role}
            ribaStageOrBuildTime={project.ribaStageOrBuildTime}
            budgetBand={project.budgetBand}
            planningOutcome={project.planningOutcome}
            keyFacts={project.keyFacts}
            borderColor={config.brand.colors.border}
            accentColor={config.brand.colors.accent}
            contactHref={withClientParam('/contact', clientId)}
          />
        </RevealOnScroll>

        {/* 5. Remaining Drawings & Architectural Studies (Images 4 & 5+) */}
        <section
          className="pt-12 border-t space-y-10"
          style={{ borderColor: config.brand.colors.border }}
        >
          <RevealOnScroll>
            <div className="space-y-2 text-left">
              <p className="text-xs font-mono uppercase tracking-widest text-[#9E3B24] font-semibold">
                Drawings &amp; Elevations
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#141413] tracking-tight text-left">
                Architectural Plates &amp; Spatial Studies
              </h2>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={0.05}>
            <ProjectGalleryLightbox
              images={remainingGalleryImages}
              borderColor={config.brand.colors.border}
            />
          </RevealOnScroll>
        </section>

        {/* 6. Related Commissions */}
        {relatedProjects.length > 0 && (
          <section
            className="pt-12 border-t space-y-10"
            style={{ borderColor: config.brand.colors.border }}
          >
            <CenteredSectionHeader
              kicker="Continued Exploration"
              title="Related Commissions"
              accentColor={config.brand.colors.accent}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedProjects.map((rel, idx) => (
                <RevealOnScroll key={rel.id} delay={idx * 0.06}>
                  <article
                    className="border rounded-3xl bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <Link href={withClientParam(`/projects/${rel.slug}`, clientId)}>
                      <div className="aspect-[16/9]">
                        <ArchitecturalPlate
                          plate={
                            rel.heroImage.url?.startsWith('/images/')
                              ? rel.heroImage.url
                              : (rel.heroImage.architecturalPlateSvg ?? rel.slug)
                          }
                          title={rel.heroImage.alt}
                          className="w-full h-full"
                        />
                      </div>
                    </Link>
                    <div className="p-6 space-y-2">
                      <p className="text-xs text-[#9E3B24] font-mono">
                        {rel.location} · {rel.type}
                      </p>
                      <h3 className="font-serif text-2xl font-semibold">
                        <Link
                          href={withClientParam(`/projects/${rel.slug}`, clientId)}
                          className="hover:underline underline-offset-4"
                        >
                          {rel.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#57554F]">{rel.quantifiedImpact}</p>
                    </div>
                  </article>
                </RevealOnScroll>
              ))}
            </div>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
