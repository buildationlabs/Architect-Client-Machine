import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../../packages/ui/site-shell';
import { ArchitecturalPlate } from '../../../packages/ui/architectural-plates';
import { ProjectGalleryLightbox } from '../../../packages/ui/project-gallery-lightbox';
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
        <div className="space-y-6">
          <Link
            href={withClientParam('/projects', clientId)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#57554F] hover:text-[#141413]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio Index</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57554F] font-mono tabular-nums">
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span>{project.type}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.size}</span>
            <span aria-hidden="true">·</span>
            <span>CMS ID: {project.id}</span>
          </div>

          <h1
            className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-[#141413]"
            style={{ textWrap: 'balance' }}
          >
            {project.title}
          </h1>

          <p className="text-lg text-[#57554F] leading-relaxed max-w-3xl">
            {project.summary}
          </p>
        </div>

        <figure
          className="border bg-white overflow-hidden"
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
            <span className="text-[#141413] font-sans font-medium">
              {project.quantifiedImpact}
            </span>
          </figcaption>
        </figure>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <aside
            className="lg:col-span-4 border bg-white p-6 md:p-8 space-y-6"
            style={{ borderColor: config.brand.colors.border }}
          >
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#141413]">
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
                className="w-full py-3 px-4 text-xs font-medium text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                style={{ backgroundColor: config.brand.colors.accent }}
              >
                <span>Discuss a Similar Commission</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-10">
            <section className="space-y-3">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413]">
                01. The Client Brief &amp; Site Context
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">{project.brief}</p>
            </section>

            <section
              className="space-y-3 pt-8 border-t"
              style={{ borderColor: config.brand.colors.border }}
            >
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413]">
                02. Architectural &amp; Planning Approach
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">{project.approach}</p>
            </section>

            <section
              className="space-y-3 pt-8 border-t"
              style={{ borderColor: config.brand.colors.border }}
            >
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413]">
                03. Built Outcome &amp; Value Delivered
              </h2>
              <p className="text-base text-[#57554F] leading-relaxed">{project.outcome}</p>
            </section>
          </div>
        </div>

        <section
          className="pt-12 border-t space-y-8"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2">
            <p className="text-xs text-[#57554F]">Drawings &amp; Elevations</p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#141413]">
              Architectural Plates &amp; Spatial Studies
            </h2>
          </div>

          <ProjectGalleryLightbox
            images={project.gallery}
            borderColor={config.brand.colors.border}
          />
        </section>

        {relatedProjects.length > 0 && (
          <section
            className="pt-12 border-t space-y-8"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#141413]">
                Related Commissions
              </h2>
              <Link
                href={withClientParam('/projects', clientId)}
                className="text-xs font-medium underline underline-offset-4"
              >
                All Projects →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedProjects.map((rel) => (
                <article
                  key={rel.id}
                  className="border bg-white overflow-hidden"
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
                    <p className="text-xs text-[#57554F] font-mono">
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
              ))}
            </div>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
