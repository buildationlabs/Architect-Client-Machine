import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../../packages/ui/site-shell';
import { ArchitecturalPlate } from '../../../packages/ui/architectural-plates';
import { ProjectGalleryLightbox } from '../../../packages/ui/project-gallery-lightbox';
import { RevealOnScroll, CenteredSectionHeader } from '../../../packages/ui/motion-primitives';
import { ArrowLeft, ArrowRight } from 'lucide-react';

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

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      <article className="max-w-[1320px] mx-auto px-6 py-12 md:py-16 space-y-16">
        <RevealOnScroll className="space-y-6 text-center max-w-4xl mx-auto">
          <div className="flex justify-center">
            <Link
              href={withClientParam('/projects', clientId)}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#57554F] hover:text-[#141413] px-4 py-1.5 rounded-full border bg-white"
              style={{ borderColor: config.brand.colors.border }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio Archive</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#9E3B24] font-mono tabular-nums uppercase tracking-wider">
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span>{project.type}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.size}</span>
          </div>

          <h1
            className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-[#141413] text-center mx-auto"
            style={{ textWrap: 'balance' }}
          >
            {project.title}
          </h1>

          <p className="text-base md:text-lg text-[#57554F] leading-relaxed max-w-3xl mx-auto text-center">
            {project.summary}
          </p>
        </RevealOnScroll>

        <RevealOnScroll delay={0.08}>
          <figure
            className="border rounded-3xl bg-white overflow-hidden shadow-sm"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="aspect-[21/9]">
              <ArchitecturalPlate
                plate={project.heroImage.architecturalPlateSvg ?? project.slug}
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <RevealOnScroll className="lg:col-span-4">
            <aside
              className="border rounded-3xl bg-white p-6 md:p-8 space-y-6 shadow-xs"
              style={{ borderColor: config.brand.colors.border }}
            >
              <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#141413] text-center">
                Project Dossier
              </h2>

              <dl
                className="divide-y text-xs"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57554F]">Practice Role</dt>
                  <dd className="text-right font-medium text-[#141413]">{project.role}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57554F]">Stage / Programme</dt>
                  <dd className="text-right font-medium text-[#141413]">
                    {project.ribaStageOrBuildTime}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57554F]">Budget Band</dt>
                  <dd className="text-right font-mono tabular-nums font-medium text-[#141413]">
                    {project.budgetBand}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57554F]">Planning Outcome</dt>
                  <dd className="text-right font-medium text-[#9E3B24]">
                    {project.planningOutcome}
                  </dd>
                </div>
                {project.keyFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="py-3 flex justify-between gap-4"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <dt className="text-[#57554F]">{fact.label}</dt>
                    <dd className="text-right font-medium text-[#141413]">{fact.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="pt-2">
                <Link
                  href={withClientParam('/contact', clientId)}
                  className="w-full py-3.5 px-4 rounded-full text-xs font-medium text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: config.brand.colors.accent }}
                >
                  <span>Discuss a Similar Commission</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          </RevealOnScroll>

          <div className="lg:col-span-8 space-y-10">
            <RevealOnScroll className="space-y-3">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413] text-center">
                01. The Client Brief &amp; Site Context
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">{project.brief}</p>
            </RevealOnScroll>

            <RevealOnScroll
              delay={0.06}
              className="space-y-3 pt-8 border-t"
            >
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413] text-center">
                02. Architectural &amp; Planning Approach
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">{project.approach}</p>
            </RevealOnScroll>

            <RevealOnScroll
              delay={0.1}
              className="space-y-3 pt-8 border-t"
            >
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413] text-center">
                03. Built Outcome &amp; Value Delivered
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">{project.outcome}</p>
            </RevealOnScroll>
          </div>
        </div>

        <section
          className="pt-12 border-t space-y-10"
          style={{ borderColor: config.brand.colors.border }}
        >
          <CenteredSectionHeader
            kicker="Drawings & Elevations"
            title="Architectural Plates & Spatial Studies"
            accentColor={config.brand.colors.accent}
          />

          <RevealOnScroll>
            <ProjectGalleryLightbox
              images={project.gallery}
              borderColor={config.brand.colors.border}
            />
          </RevealOnScroll>
        </section>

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
                <RevealOnScroll key={rel.id} delay={idx * 0.08}>
                  <article
                    className="border rounded-3xl bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <Link href={withClientParam(`/projects/${rel.slug}`, clientId)}>
                      <div className="aspect-[16/9]">
                        <ArchitecturalPlate
                          plate={rel.heroImage.architecturalPlateSvg ?? rel.slug}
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
