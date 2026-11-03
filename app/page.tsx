import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../packages/ui/site-shell';
import { ArchitecturalPlate } from '../packages/ui/architectural-plates';
import { FaqAccordion } from '../packages/ui/faq-accordion';
import {
  RevealOnScroll,
  ParallaxFrame,
  AnimatedCapsuleRing,
  SectionQuickJumpBar,
} from '../packages/ui/motion-primitives';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<{ client?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const publishedProjects = content.projects.filter((p) => p.published);
  const featuredProjects = publishedProjects.filter((p) => p.featured);
  const spotlightProject = featuredProjects[0] ?? publishedProjects[0];
  const secondaryPlateProject =
    featuredProjects[1] ?? publishedProjects[1] ?? spotlightProject;

  const isLoft = config.niche === 'loft';
  const accentColor = config.brand.colors.accent;
  const borderColor = config.brand.colors.border;

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Architectural Display Lockup + Overlapping Split Hero (Reference Layout) */}
      <section id="overview" className="max-w-[1320px] mx-auto px-6 pt-8 md:pt-12 pb-16">
        {/* Effortless Section Quick-Jump Bar */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <SectionQuickJumpBar accentColor={accentColor} borderColor={borderColor} />
        </div>

        {/* Bold Architectural Display Lockup with Animated Signature Crimson Capsule */}
        <RevealOnScroll className="mb-8 md:mb-12">
          <p className="text-xs font-mono text-[#57554F] mb-3">
            {content.hero.kicker} · Synced via {cmsEnvelope.provider}
          </p>
          <div
            aria-hidden="true"
            className="font-sans font-extrabold tracking-tighter text-[#141413] uppercase leading-[0.95] select-none"
            style={{ fontSize: 'clamp(2.4rem, 6.4vw, 5.6rem)' }}
          >
            <div className="flex flex-wrap items-center gap-x-4">
              <span>{isLoft ? 'LOFT & EXTENSION' : 'ARCHITECTURAL'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 md:gap-x-5 mt-1">
              <span>C</span>
              <AnimatedCapsuleRing accentColor={accentColor} />
              <span>{isLoft ? 'NSTRUCTION' : 'NSULTANT'}</span>
            </div>
          </div>
        </RevealOnScroll>

        {/* Wide Primary Architectural Banner with Scroll-Linked Parallax & Curved Frame */}
        <RevealOnScroll delay={0.08}>
          <ParallaxFrame
            offset={16}
            className="relative border rounded-3xl bg-[#E8E4DC] shadow-sm"
          >
            <div
              className="h-[280px] sm:h-[380px] md:h-[460px] w-full"
              style={{ borderColor }}
            >
              <ArchitecturalPlate
                plate={content.hero.heroImage.architecturalPlateSvg ?? 'canonbury'}
                title={content.hero.heroImage.alt}
                className="w-full h-full"
              />
            </div>
          </ParallaxFrame>
        </RevealOnScroll>

        {/* Overlapping Left Detail Plate + Crimson Arrow Tile + Right Editorial Manifesto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Overlapping Secondary Architectural Plate + Docked Crimson Arrow Tile */}
          <RevealOnScroll
            delay={0.14}
            className="lg:col-span-5 relative -mt-16 sm:-mt-24 lg:-mt-28 z-10"
          >
            <div className="relative pr-6 sm:pr-10">
              <div
                className="border rounded-3xl bg-white shadow-md overflow-hidden aspect-[4/4]"
                style={{ borderColor }}
              >
                <ArchitecturalPlate
                  plate={
                    secondaryPlateProject?.heroImage.architecturalPlateSvg ??
                    'mews-house'
                  }
                  title={
                    secondaryPlateProject?.heroImage.alt ??
                    content.hero.heroImage.alt
                  }
                  className="w-full h-full transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>

              {/* Signature Crimson Rounded Tile at Top-Right Intersection */}
              <Link
                href={withClientParam('/contact', clientId)}
                aria-label={content.hero.primaryCtaLabel}
                className="absolute top-0 right-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-white transition-all duration-300 hover:scale-[1.06] shadow-lg"
                style={{ backgroundColor: accentColor }}
              >
                <ArrowUpRight className="w-9 h-9 sm:w-11 sm:h-11 stroke-[2.2]" />
              </Link>
            </div>
            <p className="mt-3 text-xs font-mono text-[#57554F] tabular-nums">
              {content.hero.heroImage.caption}
            </p>
          </RevealOnScroll>

          {/* Right Column: Editorial Headline, Subcopy & Primary CTA Links */}
          <RevealOnScroll
            delay={0.18}
            className="lg:col-span-7 pt-2 lg:pt-10 space-y-6"
          >
            <h1
              className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-[#141413]"
              style={{ textWrap: 'balance' }}
            >
              {content.hero.headline}
            </h1>
            <p className="text-sm sm:text-base text-[#57554F] leading-relaxed max-w-2xl">
              {content.hero.subheadline}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <Link
                href={withClientParam('/contact', clientId)}
                className="px-6 py-3.5 rounded-full text-xs sm:text-sm font-medium text-white flex items-center gap-2.5 transition-all duration-200 hover:opacity-90 hover:scale-[1.02] shadow-xs whitespace-nowrap shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                <span>{content.hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={withClientParam('/about', clientId)}
                className="px-5 py-3 rounded-full border bg-white/80 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
                style={{ color: accentColor, borderColor }}
              >
                <span>See More</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={withClientParam('/projects', clientId)}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#141413] underline underline-offset-8 hover:opacity-80 whitespace-nowrap shrink-0"
              >
                <span>{content.hero.secondaryCtaLabel}</span>
              </Link>
            </div>

            <p className="text-xs text-[#57554F]">
              {config.brand.registrationBadge} · Direct principal response within{' '}
              {config.contact.expectedReplyMinutes} mins
            </p>
          </RevealOnScroll>
        </div>

        {/* 2. 4-Column High-Impact Crimson Quantitative Proof Bar */}
        <RevealOnScroll delay={0.22}>
          <div
            className="mt-16 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x border rounded-3xl bg-white/75 backdrop-blur-xs overflow-hidden shadow-2xs"
            style={{ borderColor }}
          >
            {content.hero.metrics.map((m, idx) => (
              <div
                key={idx}
                className="px-6 py-8 text-center space-y-2 transition-colors hover:bg-white"
                style={{ borderColor }}
              >
                <p
                  className="font-sans text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight tabular-nums"
                  style={{ color: accentColor }}
                >
                  {m.value}
                </p>
                <p className="text-xs font-semibold text-[#141413]">{m.label}</p>
                <p className="text-[11px] text-[#57554F] max-w-[200px] mx-auto leading-relaxed">
                  {m.context}
                </p>
              </div>
            ))}
          </div>
        </RevealOnScroll>
      </section>

      {/* 3. Editorial Horizontal Service Rows (Reference Section: "We serve consulting from customers") */}
      <section id="capabilities" className="py-16 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto px-6 space-y-10">
          <RevealOnScroll className="max-w-xl space-y-3">
            <p className="text-xs font-mono text-[#57554F]">
              Practice Capabilities · {config.brand.name}
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
              style={{ textWrap: 'balance' }}
            >
              We serve architectural consulting &amp; full-stage delivery for discerning clients.
            </h2>
            <p className="text-sm text-[#57554F] leading-relaxed">
              Every commission is led by a Principal Architect with structured feasibility, planning policy advocacy, and itemised cost control.
            </p>
          </RevealOnScroll>

          <div
            className="border-t border-b divide-y"
            style={{ borderColor }}
          >
            {content.services.map((service, idx) => (
              <RevealOnScroll key={service.id} delay={idx * 0.06}>
                <div
                  className="py-8 px-4 -mx-4 rounded-2xl transition-colors duration-200 hover:bg-white/80 grid grid-cols-1 md:grid-cols-12 gap-6 items-start group"
                  style={{ borderColor }}
                >
                  <div className="md:col-span-4 space-y-1">
                    <span className="text-xs font-mono text-[#57554F]">
                      {service.number} · {service.typicalTimeline}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                      {service.title}
                    </h3>
                  </div>

                  <div className="md:col-span-8 space-y-3">
                    <p className="text-sm text-[#57554F] leading-relaxed max-w-2xl">
                      {service.summary}
                    </p>
                    <p className="text-xs text-[#141413] font-mono">
                      Deliverables: {service.deliverables.slice(0, 4).join(' · ')}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                      <Link
                        href={withClientParam('/services', clientId)}
                        className="inline-flex items-center gap-2 text-xs font-semibold hover:opacity-80 transition-all group-hover:translate-x-1"
                        style={{ color: accentColor }}
                      >
                        <span>See Detail</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <span className="text-xs font-mono text-[#57554F] tabular-nums">
                        Typical Capex: {service.typicalBudget}
                      </span>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Flagship Commission Spotlight (Reference Section: Overlapping Showcase) */}
      {spotlightProject && (
        <section id="flagship" className="py-16 scroll-mt-20">
          <div className="max-w-[1320px] mx-auto px-6 space-y-10">
            <RevealOnScroll className="max-w-xl space-y-2">
              <p className="text-xs font-mono text-[#57554F]">
                Flagship Commission · Synced via {cmsEnvelope.provider}
              </p>
              <h2
                className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]"
                style={{ textWrap: 'balance' }}
              >
                Landmark architectural execution with verified planning outcomes.
              </h2>
            </RevealOnScroll>

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Large Architectural Elevation Plate */}
              <RevealOnScroll className="lg:col-span-7" delay={0.06}>
                <Link
                  href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                  className="block border rounded-3xl bg-white overflow-hidden shadow-sm group"
                  style={{ borderColor }}
                >
                  <div className="aspect-[16/11] w-full overflow-hidden">
                    <ArchitecturalPlate
                      plate={
                        spotlightProject.heroImage.architecturalPlateSvg ??
                        spotlightProject.slug
                      }
                      title={spotlightProject.heroImage.alt}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-[1.025]"
                    />
                  </div>
                </Link>
              </RevealOnScroll>

              {/* Right Column: Overlapping Location + Title + Summary + Docked Specification Bar */}
              <RevealOnScroll className="lg:col-span-5 space-y-6" delay={0.14}>
                <div className="space-y-3 lg:pl-4">
                  <p className="text-xs font-mono text-[#57554F]">
                    {spotlightProject.location} · {spotlightProject.year}
                  </p>
                  <h3 className="font-serif text-3xl md:text-4xl font-semibold text-[#141413]">
                    {spotlightProject.title}
                  </h3>
                  <p className="text-sm text-[#57554F] leading-relaxed">
                    {spotlightProject.summary}
                  </p>
                  <p className="text-xs font-medium text-[#141413]">
                    Verified Impact: {spotlightProject.quantifiedImpact}
                  </p>
                </div>

                {/* Docked Specification Bar with Crimson Metrics + Full-Height Crimson CTA */}
                <div
                  className="lg:-ml-24 relative z-10 border rounded-2xl overflow-hidden bg-white shadow-md flex items-stretch justify-between"
                  style={{ borderColor }}
                >
                  <div
                    className="flex-1 grid grid-cols-3 divide-x p-4 sm:p-5"
                    style={{ borderColor }}
                  >
                    <div className="pr-3 space-y-0.5">
                      <p
                        className="text-xs sm:text-sm font-bold truncate"
                        style={{ color: accentColor }}
                      >
                        {spotlightProject.type}
                      </p>
                      <p className="text-[11px] text-[#57554F]">Service</p>
                    </div>
                    <div className="px-3 space-y-0.5" style={{ borderColor }}>
                      <p
                        className="text-xs sm:text-sm font-bold truncate"
                        style={{ color: accentColor }}
                      >
                        {spotlightProject.borough}
                      </p>
                      <p className="text-[11px] text-[#57554F]">Borough</p>
                    </div>
                    <div className="pl-3 space-y-0.5" style={{ borderColor }}>
                      <p
                        className="text-xs sm:text-sm font-bold font-mono tabular-nums truncate"
                        style={{ color: accentColor }}
                      >
                        {spotlightProject.size}
                      </p>
                      <p className="text-[11px] text-[#57554F]">Area</p>
                    </div>
                  </div>

                  <Link
                    href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                    aria-label={`View ${spotlightProject.title} dossier`}
                    className="w-16 sm:w-20 flex items-center justify-center text-white shrink-0 transition-opacity hover:opacity-90"
                    style={{ backgroundColor: accentColor }}
                  >
                    <ArrowRight className="w-6 h-6" />
                  </Link>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </section>
      )}

      {/* 5. Staggered 2-Column "Latest Project" Masonry Grid + Dark Summary Card */}
      <section id="portfolio" className="py-16 border-t scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <p className="text-xs font-mono text-[#57554F]">
                Portfolio Index · {publishedProjects.length} Built Commissions
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
                Latest Project
              </h2>
              <p className="text-sm text-[#57554F] leading-relaxed">
                Explore recent residential refurbishments, conservation approvals, and contemporary extensions across our core London boroughs.
              </p>
            </div>
            <Link
              href={withClientParam('/projects', clientId)}
              className="px-5 py-2.5 rounded-full border bg-white text-xs sm:text-sm font-medium hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
              style={{ borderColor }}
            >
              Inspect Complete Portfolio Archive →
            </Link>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {publishedProjects.map((project, idx) => (
              <RevealOnScroll
                key={project.id}
                delay={idx * 0.07}
                className={idx % 2 === 1 ? 'md:mt-10' : ''}
              >
                <article
                  className="border rounded-3xl overflow-hidden bg-[#F2EFE9] flex flex-col justify-between group shadow-xs transition-shadow duration-300 hover:shadow-md"
                  style={{ borderColor }}
                >
                  {/* Top Card Header: Title on Left, Location on Right */}
                  <div className="p-6 pb-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413]">
                        <Link
                          href={withClientParam(`/projects/${project.slug}`, clientId)}
                          className="hover:underline underline-offset-4"
                        >
                          {project.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#57554F]">
                        {project.type} · {project.budgetBand}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-[#57554F] whitespace-nowrap shrink-0">
                      {project.location}
                    </span>
                  </div>

                  {/* Bottom Architectural Plate with Docked Bottom-Right Crimson Arrow Button */}
                  <div
                    className="relative overflow-hidden border-t bg-white"
                    style={{ borderColor }}
                  >
                    <Link
                      href={withClientParam(`/projects/${project.slug}`, clientId)}
                      className="block aspect-[16/10]"
                    >
                      <ArchitecturalPlate
                        plate={project.heroImage.architecturalPlateSvg ?? project.slug}
                        title={project.heroImage.alt}
                        className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <Link
                      href={withClientParam(`/projects/${project.slug}`, clientId)}
                      aria-label={`Inspect ${project.title}`}
                      className="absolute bottom-3 right-3 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform duration-200 hover:scale-[1.06]"
                      style={{ backgroundColor: accentColor }}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </div>
                </article>
              </RevealOnScroll>
            ))}

            {/* Dark "All Projects Completed" Summary Tile */}
            <RevealOnScroll
              delay={0.2}
              className={publishedProjects.length % 2 === 1 ? 'md:mt-10' : ''}
            >
              <div
                className="border rounded-3xl bg-[#1E1E1C] text-[#FAF9F5] p-8 sm:p-10 flex flex-col justify-between min-h-[320px] shadow-md"
                style={{ borderColor }}
              >
                <div className="space-y-4">
                  <p className="text-xs font-mono text-[#D5CFC2]">
                    {config.brand.registrationBadge}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                    All Projects Completed
                  </h3>
                  <p className="text-xs sm:text-sm text-[#D5CFC2] leading-relaxed max-w-md">
                    Architecture Design, Heritage Conservation, Structural Envelope Coordination, Interior Joinery, and Full Contract Administration across {config.contact.serviceAreas.slice(0, 4).join(', ')}.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/15 flex items-center justify-between gap-4">
                  <Link
                    href={withClientParam('/projects', clientId)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold hover:opacity-80 transition-opacity"
                    style={{ color: '#E05A47' }}
                  >
                    <span>See Detail</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-xs font-mono text-[#D5CFC2] tabular-nums">
                    {publishedProjects.length} Case Studies Available
                  </span>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 6. Accreditations, Awards & Client Endorsement Ledger */}
      <section id="credentials" className="py-16 border-t scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <RevealOnScroll className="max-w-xl space-y-2">
            <p className="text-xs font-mono text-[#57554F]">
              Practice Recognition &amp; Statutory Accreditations
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
              Chartered credentials &amp; verified client outcomes.
            </h2>
          </RevealOnScroll>

          <div className="border-t border-b divide-y" style={{ borderColor }}>
            {content.about.accreditations.map((acc, idx) => (
              <RevealOnScroll key={acc.code} delay={idx * 0.05}>
                <div
                  className="py-6 px-4 -mx-4 rounded-2xl hover:bg-white/75 transition-colors grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                  style={{ borderColor }}
                >
                  <div className="sm:col-span-3 font-mono text-xs text-[#57554F] tabular-nums">
                    EST. {config.brand.establishedYear} · {acc.code}
                  </div>
                  <div className="sm:col-span-6 space-y-0.5">
                    <h3 className="font-serif text-xl font-semibold text-[#141413]">
                      {acc.name}
                    </h3>
                    <p className="text-xs text-[#57554F]">{acc.detail}</p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <Link
                      href={withClientParam('/about', clientId)}
                      className="inline-flex items-center gap-2 text-xs font-semibold hover:opacity-80 transition-opacity"
                      style={{ color: accentColor }}
                    >
                      <span>See Detail</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          {/* Attributable Client Testimonials Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            {content.testimonials.map((t, idx) => (
              <RevealOnScroll key={t.id} delay={idx * 0.08}>
                <blockquote
                  className="border rounded-3xl bg-white p-7 flex flex-col justify-between space-y-5 h-full shadow-2xs transition-shadow hover:shadow-md"
                  style={{ borderColor }}
                >
                  <p className="text-sm text-[#141413] leading-relaxed">“{t.quote}”</p>
                  <footer
                    className="pt-4 border-t space-y-1"
                    style={{ borderColor }}
                  >
                    <p className="text-sm font-semibold text-[#141413]">{t.clientName}</p>
                    <p className="text-xs text-[#57554F]">
                      {t.clientRole} · {t.projectTitle}
                    </p>
                    <p className="text-xs font-mono pt-1" style={{ color: accentColor }}>
                      {t.outcomeMetric}
                    </p>
                  </footer>
                </blockquote>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Objection-Handling FAQ Preview */}
      <section id="faq" className="border-t py-16 scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <RevealOnScroll className="lg:col-span-4 space-y-4">
            <p className="text-xs font-mono text-[#57554F]">Common Questions</p>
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
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-8" delay={0.1}>
            <div className="rounded-3xl border bg-white/80 p-6 sm:p-8 shadow-2xs" style={{ borderColor }}>
              <FaqAccordion
                config={config}
                faqs={content.faqs.slice(0, 4)}
                showCategoryFilter={false}
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 8. Dark Architectural Studio Office & Feasibility Callout Band */}
      <section
        id="feasibility"
        className="border-t scroll-mt-20"
        style={{
          borderColor,
          backgroundColor: '#1E1E1C',
          color: '#FAF9F5',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: For Clients / For Contractors & Tenders / Studio Office */}
          <RevealOnScroll className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-3">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-10 rounded-full border-[3px]"
                style={{ borderColor: accentColor }}
              />
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                {config.enquiryForm.headline}
              </h2>
              <p className="text-sm text-[#D5CFC2] max-w-xl leading-relaxed">
                {config.enquiryForm.subheading}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t border-white/15 text-xs">
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="font-semibold text-white">For Private Clients</p>
                  <p className="font-mono text-[#D5CFC2]">{config.contact.email}</p>
                  <p className="font-mono text-[#D5CFC2] tabular-nums">
                    {config.contact.phone}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-white">For Tenders &amp; Partners</p>
                  <p className="font-mono text-[#D5CFC2]">
                    tenders@{config.clientId === 'demo-loft' ? 'kensingtonloft.co.uk' : 'alderandvance.co.uk'}
                  </p>
                  <p className="font-mono text-[#D5CFC2] tabular-nums">
                    {config.contact.phone}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-white">Studio Office</p>
                <p className="text-[#D5CFC2]">{config.contact.address.street}</p>
                <p className="text-[#D5CFC2]">
                  {config.contact.address.locality}, {config.contact.address.postcode}
                </p>
                <p className="font-mono text-[#D5CFC2] pt-1">
                  {config.contact.openingHours}
                </p>
                <p className="text-[#D5CFC2]">
                  Catchment: {config.contact.servicePostcodes.slice(0, 6).join(', ')}
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Column: "Book a Studio Consultation" Curved Card with Docked Crimson Tile */}
          <RevealOnScroll className="lg:col-span-5 flex flex-col" delay={0.12}>
            <div className="relative flex-1 rounded-3xl bg-[#D8D4CC] text-[#141413] p-8 flex flex-col justify-between overflow-hidden min-h-[260px] shadow-lg">
              <div className="relative z-10 space-y-2">
                <p className="text-xs font-mono text-[#57554F]">
                  {config.contact.address.locality} · {config.contact.address.postcode}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                  Book a Studio Consultation or Site Feasibility Review
                </h3>
                <p className="text-xs text-[#57554F] max-w-xs leading-relaxed">
                  Complete our 4-step architectural brief for an instant feasibility score and principal response within {config.contact.expectedReplyMinutes} minutes.
                </p>
              </div>

              <div className="relative z-10 pt-6 flex items-center justify-between">
                <Link
                  href={withClientParam('/contact', clientId)}
                  className="px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  {config.primaryCta.label} →
                </Link>
              </div>

              <Link
                href={withClientParam('/contact', clientId)}
                aria-label={config.primaryCta.label}
                className="absolute bottom-3 right-3 w-14 h-14 rounded-2xl flex items-center justify-center text-white transition-transform duration-200 hover:scale-[1.06] shadow-md z-20"
                style={{ backgroundColor: accentColor }}
              >
                <ArrowRight className="w-6 h-6" />
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </SiteShell>
  );
}
