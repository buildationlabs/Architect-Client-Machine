import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../packages/ui/site-shell';
import { ArchitecturalPlate } from '../packages/ui/architectural-plates';
import { FaqAccordion } from '../packages/ui/faq-accordion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const featuredProjects = content.projects.filter((p) => p.featured && p.published);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Split-Screen Hero + Full-Width Metrics Row (frontend-design Section 2.B) */}
      <section className="max-w-[1320px] mx-auto px-6 pt-12 md:pt-20 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Typographic Hierarchy & Primary Action */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <p className="text-xs font-medium text-[#57554F] tracking-wide">
                {content.hero.kicker}
              </p>
              <h1
                className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.08] text-[#141413]"
                style={{ textWrap: 'balance' }}
              >
                {content.hero.headline}
              </h1>
              <p className="text-base md:text-lg text-[#57554F] leading-relaxed max-w-xl">
                {content.hero.subheadline}
              </p>
            </div>

            <div className="space-y-6 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={withClientParam('/contact', clientId)}
                  className="px-6 py-3.5 text-sm font-medium text-white flex items-center gap-2.5 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: config.brand.colors.accent,
                    color: config.brand.colors.accentContrast,
                  }}
                >
                  <span>{content.hero.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={withClientParam('/projects', clientId)}
                  className="px-6 py-3.5 text-sm font-medium border text-[#141413] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  {content.hero.secondaryCtaLabel}
                </Link>
              </div>

              <p className="text-xs text-[#57554F]">
                {config.brand.registrationBadge} · Direct response within{' '}
                {config.contact.expectedReplyMinutes} mins
              </p>
            </div>
          </div>

          {/* Right Column: Matching Height Architectural Plate */}
          <div className="lg:col-span-6 flex flex-col">
            <figure
              className="flex-1 border bg-white flex flex-col justify-between overflow-hidden"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="relative flex-1 min-h-[320px] lg:min-h-[420px]">
                <ArchitecturalPlate
                  plate={content.hero.heroImage.architecturalPlateSvg ?? 'canonbury'}
                  title={content.hero.heroImage.alt}
                  className="w-full h-full"
                />
              </div>
              <figcaption
                className="px-5 py-3.5 text-xs text-[#57554F] border-t flex items-center justify-between gap-4 font-mono tabular-nums"
                style={{ borderColor: config.brand.colors.border }}
              >
                <span className="truncate">{content.hero.heroImage.caption}</span>
                <Link
                  href={withClientParam(
                    `/projects/${featuredProjects[0]?.slug ?? ''}`,
                    clientId
                  )}
                  className="text-[#141413] font-sans font-medium underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  View Dossier →
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Row Below Hero Split */}
        <div
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border bg-white divide-y sm:divide-y-0 sm:divide-x"
          style={{ borderColor: config.brand.colors.border }}
        >
          {content.hero.metrics.map((m, idx) => (
            <div
              key={idx}
              className="p-6 space-y-1.5"
              style={{ borderColor: config.brand.colors.border }}
            >
              <p className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413] tabular-nums">
                {m.value}
              </p>
              <p className="text-xs font-semibold text-[#141413]">{m.label}</p>
              <p className="text-xs text-[#57554F] leading-relaxed">{m.context}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Featured Portfolio Works (Fetched from Headless CMS) */}
      <section
        className="border-t py-20"
        style={{ borderColor: config.brand.colors.border }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#57554F]">
                Selected Works · Synced via {cmsEnvelope.provider} ({cmsEnvelope.spaceOrProjectId})
              </p>
              <h2
                className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
                style={{ textWrap: 'balance' }}
              >
                Built commissions with verified planning and cost outcomes.
              </h2>
            </div>
            <Link
              href={withClientParam('/projects', clientId)}
              className="text-sm font-medium underline underline-offset-8 hover:opacity-80 whitespace-nowrap shrink-0"
            >
              Browse Full Portfolio ({content.projects.filter((p) => p.published).length} Works) →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {featuredProjects.map((project, index) => (
              <article
                key={project.id}
                className={`border bg-white flex flex-col justify-between group ${
                  index === 0 ? 'md:col-span-12' : 'md:col-span-6'
                }`}
                style={{ borderColor: config.brand.colors.border }}
              >
                <Link
                  href={withClientParam(`/projects/${project.slug}`, clientId)}
                  className="block overflow-hidden"
                >
                  <div className={index === 0 ? 'aspect-[21/9]' : 'aspect-[16/9]'}>
                    <ArchitecturalPlate
                      plate={project.heroImage.architecturalPlateSvg ?? project.slug}
                      title={project.heroImage.alt}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                  </div>
                </Link>

                <div className="p-6 md:p-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57554F] font-mono tabular-nums">
                    <span>{project.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.size}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.budgetBand}</span>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight">
                      <Link
                        href={withClientParam(`/projects/${project.slug}`, clientId)}
                        className="hover:underline underline-offset-4"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <Link
                      href={withClientParam(`/projects/${project.slug}`, clientId)}
                      aria-label={`Inspect ${project.title}`}
                      className="p-2 border hover:bg-[#F2EFE9] transition-colors shrink-0"
                      style={{ borderColor: config.brand.colors.border }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <p className="text-sm text-[#57554F] leading-relaxed max-w-3xl">
                    {project.summary}
                  </p>

                  <div
                    className="pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <span className="font-medium text-[#141413]">
                      Outcome: {project.quantifiedImpact}
                    </span>
                    <span className="text-[#57554F]">{project.planningOutcome}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Architectural Services & Capabilities */}
      <section
        className="border-t py-20"
        style={{
          borderColor: config.brand.colors.border,
          backgroundColor: config.brand.colors.surface,
        }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#57554F]">Practice Capabilities</p>
              <h2
                className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
                style={{ textWrap: 'balance' }}
              >
                Tailored architectural commissions from feasibility to handover.
              </h2>
            </div>
            <Link
              href={withClientParam('/services', clientId)}
              className="text-sm font-medium underline underline-offset-8 hover:opacity-80 whitespace-nowrap shrink-0"
            >
              Full Service Scope &amp; Deliverables →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {content.services.map((service) => (
              <div
                key={service.id}
                className="border bg-white p-8 flex flex-col justify-between space-y-8"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="space-y-4">
                  <span className="text-xs font-mono text-[#57554F]">
                    {service.number}. Service Scope
                  </span>
                  <h3 className="font-serif text-2xl font-semibold tracking-tight text-[#141413]">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#57554F] leading-relaxed">
                    {service.summary}
                  </p>
                  <ul
                    className="space-y-2 pt-2 border-t text-xs text-[#141413]"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    {service.deliverables.slice(0, 4).map((del, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[#9E3B24] font-bold">
                          ·
                        </span>
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className="pt-4 border-t space-y-1 text-xs text-[#57554F] font-mono tabular-nums"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <p>{service.typicalTimeline}</p>
                  <p className="text-[#141413] font-sans font-medium">
                    {service.typicalBudget}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Client Testimonials */}
      <section
        className="border-t py-20"
        style={{ borderColor: config.brand.colors.border }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <div className="space-y-3">
            <p className="text-xs text-[#57554F]">Client Endorsements</p>
            <h2
              className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
              style={{ textWrap: 'balance' }}
            >
              What homeowners and developers experience working with us.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="border bg-white p-8 flex flex-col justify-between space-y-6"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="text-sm text-[#141413] leading-relaxed">“{t.quote}”</p>
                <footer
                  className="pt-4 border-t space-y-1"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <p className="text-sm font-semibold text-[#141413]">{t.clientName}</p>
                  <p className="text-xs text-[#57554F]">
                    {t.clientRole} · {t.projectTitle}
                  </p>
                  <p className="text-xs font-mono text-[#9E3B24] pt-1">{t.outcomeMetric}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Process & Accreditations */}
      <section
        className="border-t py-20"
        style={{
          borderColor: config.brand.colors.border,
          backgroundColor: config.brand.colors.surface,
        }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#57554F]">How We Work</p>
              <h2
                className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
                style={{ textWrap: 'balance' }}
              >
                A structured stage-by-stage path from first sketch to completion.
              </h2>
            </div>
            <Link
              href={withClientParam('/process', clientId)}
              className="text-sm font-medium underline underline-offset-8 hover:opacity-80 whitespace-nowrap shrink-0"
            >
              Inspect Detailed Stage Guide →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {content.process.map((stage) => (
              <div
                key={stage.stageNumber}
                className="border bg-white p-6 space-y-3 flex flex-col justify-between"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#57554F] tabular-nums">
                    <span>{stage.stageNumber}</span>
                    <span>{stage.duration}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#141413]">
                    {stage.title}
                  </h3>
                  <p className="text-xs text-[#57554F] leading-relaxed">
                    {stage.description}
                  </p>
                </div>
                <p
                  className="pt-3 border-t text-xs font-medium text-[#141413]"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  Deliverable: {stage.clientOutcome}
                </p>
              </div>
            ))}
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border bg-white divide-y sm:divide-y-0 sm:divide-x"
            style={{ borderColor: config.brand.colors.border }}
          >
            {content.about.accreditations.map((acc) => (
              <div
                key={acc.code}
                className="p-6 space-y-1"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="font-mono text-xs font-semibold text-[#9E3B24]">{acc.code}</p>
                <p className="text-sm font-semibold text-[#141413]">{acc.name}</p>
                <p className="text-xs text-[#57554F]">{acc.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Objection-Handling FAQ Preview */}
      <section
        className="border-t py-20"
        style={{ borderColor: config.brand.colors.border }}
      >
        <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs text-[#57554F]">Common Questions</p>
            <h2
              className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
              style={{ textWrap: 'balance' }}
            >
              Fees, planning policy, and project timelines explained plainly.
            </h2>
            <p className="text-sm text-[#57554F] leading-relaxed">
              Every project begins with clarity on budget, statutory permissions, and how our fees work.
            </p>
            <div className="pt-2">
              <Link
                href={withClientParam('/faq', clientId)}
                className="text-sm font-medium underline underline-offset-8 hover:opacity-80"
              >
                View All Frequently Asked Questions →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <FaqAccordion
              config={config}
              faqs={content.faqs.slice(0, 4)}
              showCategoryFilter={false}
            />
          </div>
        </div>
      </section>

      {/* 7. Final Conversion Callout */}
      <section
        className="border-t py-20"
        style={{
          borderColor: config.brand.colors.border,
          backgroundColor: '#141413',
          color: '#FAF9F5',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4 max-w-2xl">
            <p className="text-xs font-mono text-[#D5CFC2] tracking-wide">
              {config.brand.name} · Initial Consultation
            </p>
            <h2
              className="font-serif text-3xl md:text-5xl font-semibold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              {config.enquiryForm.headline}
            </h2>
            <p className="text-sm md:text-base text-[#D5CFC2] leading-relaxed">
              {config.enquiryForm.subheading}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            <Link
              href={withClientParam('/contact', clientId)}
              className="px-7 py-4 text-sm font-medium text-white flex items-center gap-2.5 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{ backgroundColor: config.brand.colors.accent }}
            >
              <span>{config.primaryCta.label}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
