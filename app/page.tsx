import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../packages/ui/site-shell';
import { ArchitecturalPlate } from '../packages/ui/architectural-plates';
import { FaqAccordion } from '../packages/ui/faq-accordion';
import {
  RevealOnScroll,
  BidirectionalStaggerGrid,
  BidirectionalStaggerItem,
  ParallaxFrame,
  AnimatedCapsuleRing,
  CenteredSectionHeader,
} from '../packages/ui/motion-primitives';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Landmark,
  Layers,
  Award,
  CheckCircle2,
  Quote,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const SERVICE_PLATE_KEYS = [
  'home-services-architecture',
  'home-services-heritage',
  'home-services-infill',
  'home-services-interior',
];
const TEAM_BLUEPRINT_KEYS = ['canonbury', 'belsize', 'debeauvoir'];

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
      {/* 1. ARCHITECTURAL HERO SECTION — Centred Display Lockup, Headline & Overlapping Plates */}
      <section
        id="overview"
        className="relative overflow-hidden border-b bg-gradient-to-b from-[#F4F1EA] via-[#FAF9F5] to-[#FAF9F5]"
        style={{ borderColor }}
      >
        {/* Subtle Architectural Grid Lines Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(20,20,19,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,19,0.05) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />

        <div className="relative max-w-[1320px] mx-auto px-6 pt-12 md:pt-16 pb-20">
          {/* Centred Kicker + Architectural Display Lockup */}
          <RevealOnScroll className="text-center max-w-5xl mx-auto mb-8 md:mb-10">
            <div className="inline-flex items-center justify-center gap-2.5 mb-4">
              <span
                aria-hidden="true"
                className="w-7 h-[1.5px] rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <p
                className="text-xs font-mono uppercase tracking-[0.22em] font-semibold"
                style={{ color: accentColor }}
              >
                {content.hero.kicker}
              </p>
              <span
                aria-hidden="true"
                className="w-7 h-[1.5px] rounded-full"
                style={{ backgroundColor: accentColor }}
              />
            </div>

            <div
              aria-hidden="true"
              className="font-sans font-extrabold tracking-tighter text-[#0F1D3A] uppercase leading-[0.94] select-none flex flex-col items-center justify-center text-center"
              style={{ fontSize: 'clamp(2.2rem, 5.8vw, 5.2rem)' }}
            >
              <div className="flex flex-wrap items-center justify-center gap-x-4">
                <span>{isLoft ? 'LOFT & EXTENSION' : 'ARCHITECTURAL'}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-3 md:gap-x-4 mt-1">
                <span>C</span>
                <AnimatedCapsuleRing accentColor={accentColor} />
                <span>{isLoft ? 'NSTRUCTION' : 'NSULTANT'}</span>
              </div>
            </div>
          </RevealOnScroll>

          {/* Centred Primary Hero Headline, Subheadline & CTAs */}
          <RevealOnScroll
            delay={0.06}
            className="text-center max-w-3xl mx-auto space-y-6 mb-12 md:mb-14"
          >
            <h1
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] text-[#141413] text-center mx-auto"
              style={{ textWrap: 'balance' }}
            >
              {content.hero.headline}
            </h1>
            <p className="text-sm sm:text-base text-[#57554F] leading-relaxed max-w-2xl mx-auto text-center">
              {content.hero.subheadline}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={withClientParam('/contact', clientId)}
                className="px-7 py-3.5 rounded-full text-xs sm:text-sm font-medium text-white flex items-center gap-2.5 transition-all duration-200 hover:opacity-95 hover:scale-[1.02] shadow-sm whitespace-nowrap shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                <span>{content.hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={withClientParam('/projects', clientId)}
                className="px-6 py-3.5 rounded-full border bg-white text-xs sm:text-sm font-semibold text-[#0F1D3A] hover:bg-[#F2EFE9] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                style={{ borderColor }}
              >
                <span>{content.hero.secondaryCtaLabel}</span>
                <ArrowUpRight className="w-4 h-4 text-[#9E3B24]" />
              </Link>
            </div>
          </RevealOnScroll>

          {/* Wide Primary Architectural Elevation Plate with Scroll-Linked Parallax */}
          <RevealOnScroll delay={0.1}>
            <ParallaxFrame
              offset={16}
              className="relative border rounded-3xl bg-[#E8E4DC] shadow-md overflow-hidden"
            >
              <div
                className="h-[290px] sm:h-[390px] md:h-[480px] w-full"
                style={{ borderColor }}
              >
                <ArchitecturalPlate
                  plate="home-hero-main"
                  title={content.hero.heroImage.alt}
                  className="w-full h-full"
                />
              </div>
            </ParallaxFrame>
          </RevealOnScroll>

          {/* Overlapping Architectural Detail Plate + 3 Numbered Capability Pillars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end -mt-12 sm:-mt-20 relative z-10">
            <RevealOnScroll delay={0.14} className="lg:col-span-4">
              <div className="relative pr-5 sm:pr-8">
                <div
                  className="border-4 border-[#FAF9F5] rounded-3xl bg-white shadow-xl overflow-hidden aspect-[4/3]"
                >
                  <ArchitecturalPlate
                    plate="home-hero-secondary"
                    title={
                      secondaryPlateProject?.heroImage.alt ??
                      content.hero.heroImage.alt
                    }
                    className="w-full h-full transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                <Link
                  href={withClientParam('/contact', clientId)}
                  aria-label={content.hero.primaryCtaLabel}
                  className="absolute -top-3 right-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-white transition-all duration-300 hover:scale-[1.06] shadow-lg"
                  style={{ backgroundColor: accentColor }}
                >
                  <ArrowUpRight className="w-8 h-8 sm:w-9 sm:h-9 stroke-[2.2]" />
                </Link>
              </div>
              <p className="mt-3 text-xs font-mono text-[#57554F] tabular-nums pl-1">
                {content.hero.heroImage.caption}
              </p>
            </RevealOnScroll>

            {/* 3 Numbered Architectural Pillars (Reference Image 1 Hero Strip) */}
            <BidirectionalStaggerGrid
              className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 lg:pt-0"
              staggerChildren={0.08}
            >
              {content.about.philosophy.map((pillar, idx) => {
                const icons = [Compass, Landmark, Layers];
                const IconComponent = icons[idx % icons.length];
                return (
                  <BidirectionalStaggerItem key={pillar.title}>
                    <div
                      className="h-full border rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
                      style={{ borderColor }}
                    >
                      <div
                        className="absolute top-0 left-0 right-0 h-1 transition-opacity"
                        style={{
                          backgroundColor: idx === 1 ? accentColor : '#0F1D3A',
                        }}
                      />
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span
                            className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#FAF9F5] border text-[#9E3B24]"
                            style={{ borderColor }}
                          >
                            <IconComponent className="w-5 h-5" />
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#57554F]">
                            0{idx + 1}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-semibold text-[#141413]">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-[#57554F] leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </BidirectionalStaggerItem>
                );
              })}
            </BidirectionalStaggerGrid>
          </div>
        </div>
      </section>

      {/* 2. ABOUT STUDIO SECTION — Centred Header + Narrative + Asymmetrical Dual Plates */}
      <section id="about-studio" className="py-20 md:py-24 border-b scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker={`About the Practice · Est. ${config.brand.establishedYear}`}
            title={content.about.headline}
            subtitle={content.about.leadParagraph}
            accentColor={accentColor}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Practice Story, Bullet Commitments & Experience Callout */}
            <RevealOnScroll className="lg:col-span-6 space-y-6">
              <div className="space-y-4 text-sm sm:text-base text-[#57554F] leading-relaxed">
                {content.about.narrative.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {content.services.map((srv) => (
                  <div key={srv.id} className="flex items-center gap-2.5 text-xs font-semibold text-[#141413]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#9E3B24]" />
                    <span>{srv.title}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#141413]">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#9E3B24]" />
                  <span>Principal-Led Planning Advocacy</span>
                </div>
              </div>

              <div
                className="pt-6 border-t flex flex-wrap items-center justify-between gap-6"
                style={{ borderColor }}
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className="font-serif text-4xl sm:text-5xl font-bold tabular-nums"
                    style={{ color: '#0F1D3A' }}
                  >
                    {new Date().getFullYear() - config.brand.establishedYear}+
                  </span>
                  <div className="text-xs text-[#57554F] leading-tight">
                    <p className="font-semibold text-[#141413]">Years of Practice</p>
                    <p>Established {config.brand.establishedYear} in London</p>
                  </div>
                </div>

                <Link
                  href={withClientParam('/about', clientId)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full border bg-white text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] transition-colors"
                  style={{ borderColor }}
                >
                  <span>Explore Our Practice</span>
                  <ArrowRight className="w-4 h-4 text-[#9E3B24]" />
                </Link>
              </div>
            </RevealOnScroll>

            {/* Right Column: Asymmetrical Dual Architectural Plates (Reference Image 1 "About Company") */}
            <RevealOnScroll delay={0.12} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-5 items-center">
                <div className="col-span-5">
                  <div
                    className="border rounded-2xl bg-white overflow-hidden shadow-sm aspect-[3/4]"
                    style={{ borderColor }}
                  >
                    <ArchitecturalPlate
                      plate="home-about-courtyard"
                      title={secondaryPlateProject?.title ?? config.brand.name}
                      className="w-full h-full"
                    />
                  </div>
                </div>
                <div className="col-span-7 -mt-6">
                  <div
                    className="border rounded-3xl bg-white overflow-hidden shadow-lg aspect-[4/5]"
                    style={{ borderColor }}
                  >
                    <ArchitecturalPlate
                      plate="home-about-studio"
                      title={`${config.brand.name} Studio & Material Library`}
                      className="w-full h-full"
                    />
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION ("What We Do") — Centred Header + Interactive Numbered Rows with Inline Plates */}
      <section
        id="capabilities"
        className="py-20 md:py-24 bg-[#F4F1EA]/70 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker={`Our Services · ${config.brand.name}`}
            title="What We Do — Architectural Consulting & Full-Stage Delivery"
            subtitle="Every commission is led by a Principal Architect with structured feasibility, planning policy advocacy, and itemised cost governance."
            accentColor={accentColor}
          />

          <div className="border-t border-b divide-y bg-white rounded-3xl overflow-hidden shadow-xs border" style={{ borderColor }}>
            {content.services.map((service, idx) => {
              const plateKey = SERVICE_PLATE_KEYS[idx % SERVICE_PLATE_KEYS.length];
              return (
                <RevealOnScroll key={service.id} delay={idx * 0.06}>
                  <div
                    className="p-6 sm:p-8 lg:p-10 transition-colors duration-300 hover:bg-[#FAF9F5] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center group"
                    style={{ borderColor }}
                  >
                    {/* Service Number + Title */}
                    <div className="lg:col-span-4 space-y-1.5">
                      <span
                        className="text-xs font-mono font-semibold tracking-wider uppercase"
                        style={{ color: idx === 0 ? accentColor : '#57554F' }}
                      >
                        {service.number}. · {service.typicalTimeline}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D3A] group-hover:text-[#9E3B24] transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-xs font-mono text-[#57554F] tabular-nums">
                        Guide Capex: {service.typicalBudget}
                      </p>
                    </div>

                    {/* Description + Deliverables */}
                    <div className="lg:col-span-5 space-y-3">
                      <p className="text-sm text-[#57554F] leading-relaxed">
                        {service.summary}
                      </p>
                      <p className="text-xs text-[#141413] font-mono">
                        Deliverables: {service.deliverables.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    {/* Inline Architectural Plate Preview + Arrow CTA (Reference Image 1 "What We Do") */}
                    <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-5">
                      <div
                        className="w-36 sm:w-44 aspect-[16/10] rounded-xl border overflow-hidden bg-[#FAF9F5] shadow-2xs shrink-0"
                        style={{ borderColor }}
                      >
                        <ArchitecturalPlate
                          plate={plateKey}
                          title={service.title}
                          className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <Link
                        href={withClientParam(`/services#${service.slug}`, clientId)}
                        aria-label={`Explore ${service.title}`}
                        className="w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-300 group-hover:bg-[#9E3B24] group-hover:text-white group-hover:border-[#9E3B24] text-[#0F1D3A] shrink-0"
                        style={{ borderColor }}
                      >
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FLAGSHIP COMMISSION SPOTLIGHT — Centred Header + Overlapping Architectural Showcase */}
      {spotlightProject && (
        <section id="flagship" className="py-20 md:py-24 border-b scroll-mt-20" style={{ borderColor }}>
          <div className="max-w-[1320px] mx-auto px-6 space-y-14">
            <CenteredSectionHeader
              kicker="Flagship Commission"
              title="Landmark Architectural Execution with Verified Planning Outcomes"
              subtitle="Detailed spatial massing, daylight choreography, and conservation-grade craftsmanship tailored to London properties."
              accentColor={accentColor}
            />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Large Architectural Elevation Plate */}
              <RevealOnScroll className="lg:col-span-7" delay={0.06}>
                <Link
                  href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                  className="block border rounded-3xl bg-white overflow-hidden shadow-md group"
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
                  <p className="text-xs font-mono text-[#9E3B24] uppercase tracking-wider">
                    {spotlightProject.location} · {spotlightProject.year}
                  </p>
                  <h3 className="font-serif text-3xl md:text-4xl font-semibold text-[#141413]">
                    {spotlightProject.title}
                  </h3>
                  <p className="text-sm text-[#57554F] leading-relaxed">
                    {spotlightProject.summary}
                  </p>
                  <p className="text-xs font-semibold text-[#0F1D3A]">
                    Verified Impact: {spotlightProject.quantifiedImpact}
                  </p>
                </div>

                {/* Docked Specification Bar */}
                <div
                  className="lg:-ml-24 relative z-10 border rounded-2xl overflow-hidden bg-white shadow-lg flex items-stretch justify-between"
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

      {/* 5. PORTFOLIO SECTION ("Some Projects We Completed") — Centred Header + Staggered Gallery */}
      <section id="portfolio" className="py-20 md:py-24 border-b scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker={`Case Studies · ${publishedProjects.length} Built Commissions`}
            title="Completed Architectural Commissions"
            subtitle="Explore recent residential refurbishments, conservation approvals, and contemporary extensions across our core London boroughs."
            accentColor={accentColor}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {publishedProjects.map((project, idx) => (
              <RevealOnScroll
                key={project.id}
                delay={idx * 0.07}
                className={idx % 2 === 1 ? 'md:mt-10' : ''}
              >
                <article
                  className="border rounded-3xl overflow-hidden bg-white flex flex-col justify-between group shadow-xs transition-all duration-300 hover:shadow-lg"
                  style={{ borderColor }}
                >
                  <div className="p-6 pb-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#9E3B24]">
                        {project.type} · {project.budgetBand}
                      </p>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413]">
                        <Link
                          href={withClientParam(`/projects/${project.slug}`, clientId)}
                          className="hover:underline underline-offset-4"
                        >
                          {project.title}
                        </Link>
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-[#57554F] whitespace-nowrap shrink-0">
                      {project.location}
                    </span>
                  </div>

                  <div
                    className="relative overflow-hidden border-t bg-[#FAF9F5]"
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

            {/* Deep Architectural Navy Summary Tile */}
            <RevealOnScroll
              delay={0.2}
              className={publishedProjects.length % 2 === 1 ? 'md:mt-10' : ''}
            >
              <div
                className="border rounded-3xl bg-[#0F1D3A] text-[#FAF9F5] p-8 sm:p-10 flex flex-col justify-between min-h-[340px] shadow-md"
                style={{ borderColor }}
              >
                <div className="space-y-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#E88D72]">
                    {config.brand.registrationBadge}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                    Explore Complete Portfolio Archive
                  </h3>
                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed max-w-md">
                    Architecture Design, Heritage Conservation, Structural Envelope Coordination, Interior Joinery, and Full Contract Administration across {config.contact.serviceAreas.slice(0, 4).join(', ')}.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/15 flex items-center justify-between gap-4">
                  <Link
                    href={withClientParam('/projects', clientId)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white hover:text-[#E88D72] transition-colors"
                  >
                    <span>Inspect All Built Works</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-xs font-mono text-[#CBD5E1] tabular-nums">
                    {publishedProjects.length} Case Studies
                  </span>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 6. HOW WE WORK — 4-Stage Architectural Workflow Progression (Reference Image 1 "How We Work") */}
      <section
        id="process"
        className="py-20 md:py-24 bg-[#F4F1EA]/60 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker="Work Flow & Methodology"
            title="How We Work — From Initial Feasibility to Handover"
            subtitle="Architectural projects succeed when design ambition, statutory planning strategy, and cost governance move in lockstep."
            accentColor={accentColor}
          />

          <RevealOnScroll delay={0.05}>
            <div
              className="border rounded-3xl bg-white overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 items-center"
              style={{ borderColor }}
            >
              <div className="lg:col-span-7 aspect-[16/9] w-full overflow-hidden">
                <ArchitecturalPlate
                  plate="home-process-planning"
                  title="Architectural 1:50 elevation drawings and natural material sample board"
                  className="w-full h-full"
                />
              </div>
              <div className="lg:col-span-5 p-8 sm:p-10 space-y-4">
                <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                  RIBA Stages 0–7 Governance
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413]">
                  Measured Drawings, Material Honesty &amp; Itemised Cost Control
                </h3>
                <p className="text-xs sm:text-sm text-[#57554F] leading-relaxed">
                  Every commission is underpinned by 3D point-cloud surveys, physical stone and timber sample boards, and independent quantity surveyor checks before planning submission and contractor tender.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          <BidirectionalStaggerGrid
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            staggerChildren={0.08}
          >
            {content.process.map((stage, idx) => {
              const isHighlighted = idx === 2;
              return (
                <BidirectionalStaggerItem key={stage.stageNumber}>
                  <div
                    className={`h-full rounded-2xl bg-white p-7 flex flex-col justify-between border transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                      isHighlighted ? 'border-b-4 border-r-2 shadow-sm' : ''
                    }`}
                    style={{
                      borderColor: isHighlighted ? accentColor : borderColor,
                    }}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          className="w-11 h-11 rounded-xl flex items-center justify-center font-mono text-xs font-bold text-white"
                          style={{
                            backgroundColor: isHighlighted ? accentColor : '#0F1D3A',
                          }}
                        >
                          {stage.stageNumber}
                        </span>
                        <span className="text-[11px] font-mono text-[#57554F] tabular-nums">
                          {stage.duration}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#9E3B24]">
                          {stage.subtitle}
                        </p>
                        <h3 className="font-serif text-xl font-semibold text-[#141413]">
                          {stage.title}
                        </h3>
                      </div>

                      <p className="text-xs text-[#57554F] leading-relaxed">
                        {stage.description}
                      </p>
                    </div>

                    <div
                      className="mt-6 pt-4 border-t text-[11px] text-[#141413]"
                      style={{ borderColor }}
                    >
                      <span className="font-semibold text-[#0F1D3A]">Outcome: </span>
                      {stage.clientOutcome}
                    </div>
                  </div>
                </BidirectionalStaggerItem>
              );
            })}
          </BidirectionalStaggerGrid>

          <RevealOnScroll className="text-center">
            <Link
              href={withClientParam('/process', clientId)}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0F1D3A] hover:text-[#9E3B24] transition-colors"
            >
              <span>Inspect Detailed Stage-by-Stage Methodology</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* 7. TESTIMONIALS, 2x2 NAVY/TERRACOTTA METRICS & ACCREDITATIONS (Reference Image 1 "Some Awesome Feedback") */}
      <section id="credentials" className="py-20 md:py-24 border-b scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1320px] mx-auto px-6 space-y-16">
          <CenteredSectionHeader
            kicker="Client Endorsements & Chartered Recognition"
            title="Verified Client Feedback & Practice Track Record"
            subtitle="Every commission is measured by planning certainty, strict tender governance, and enduring spatial quality."
            accentColor={accentColor}
          />

          {/* Split Row: Left Testimonials Stack + Right 2x2 Navy/Terracotta Stat Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left 7 Columns: Client Testimonials */}
            <div className="lg:col-span-7 grid grid-cols-1 gap-6">
              {content.testimonials.map((t, idx) => (
                <RevealOnScroll key={t.id} delay={idx * 0.07}>
                  <blockquote
                    className="border rounded-2xl bg-white p-6 sm:p-8 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md transition-shadow"
                    style={{ borderColor }}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white"
                        style={{ backgroundColor: idx % 2 === 0 ? '#0F1D3A' : accentColor }}
                      >
                        <Quote className="w-4 h-4" />
                      </span>
                      <p className="text-sm sm:text-base text-[#141413] leading-relaxed italic">
                        “{t.quote}”
                      </p>
                    </div>
                    <footer
                      className="pt-4 border-t flex flex-wrap items-center justify-between gap-2"
                      style={{ borderColor }}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#141413]">{t.clientName}</p>
                        <p className="text-xs text-[#57554F]">
                          {t.clientRole} · {t.projectTitle}
                        </p>
                      </div>
                      <span
                        className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-[#FAF9F5] border"
                        style={{ color: accentColor, borderColor }}
                      >
                        {t.outcomeMetric}
                      </span>
                    </footer>
                  </blockquote>
                </RevealOnScroll>
              ))}
            </div>

            {/* Right 5 Columns: 2x2 Deep Navy & Terracotta Metrics Matrix (Reference Image 1) */}
            <RevealOnScroll delay={0.12} className="lg:col-span-5 flex flex-col">
              <div className="grid grid-cols-2 gap-4 flex-1">
                {content.hero.metrics.map((m, idx) => {
                  const isTerracotta = idx === 1 || idx === 2;
                  return (
                    <div
                      key={m.label}
                      className="rounded-2xl p-6 sm:p-7 flex flex-col justify-between text-center shadow-md transition-transform duration-300 hover:scale-[1.02]"
                      style={{
                        backgroundColor: isTerracotta ? accentColor : '#0F1D3A',
                        color: '#FAF9F5',
                      }}
                    >
                      <div className="mx-auto w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-serif text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-white">
                          {m.value}
                        </p>
                        <p className="text-xs font-semibold uppercase tracking-wider text-white/95">
                          {m.label}
                        </p>
                        <p className="text-[11px] text-white/75 leading-relaxed">
                          {m.context}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </RevealOnScroll>
          </div>

          {/* Statutory Accreditations & Practice Charters Bar */}
          <RevealOnScroll delay={0.15}>
            <div
              className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t"
              style={{ borderColor }}
            >
              {content.about.accreditations.map((acc) => (
                <div
                  key={acc.code}
                  className="border rounded-2xl bg-white p-6 flex flex-col justify-between space-y-3 shadow-2xs"
                  style={{ borderColor }}
                >
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#9E3B24]">
                      EST. {config.brand.establishedYear} · {acc.code}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#141413]">
                      {acc.name}
                    </h3>
                    <p className="text-xs text-[#57554F] leading-relaxed">{acc.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 8. PRINCIPAL ARCHITECTS TEAM SECTION (Reference Image 1 "Meet Amazing Team") */}
      <section
        id="leadership"
        className="py-20 md:py-24 bg-[#F4F1EA]/50 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker="Our Leadership"
            title="Meet Our Principal Architects"
            subtitle="Every commission is directed personally by a Founding Partner or Technical Principal from initial sketch to final handover."
            accentColor={accentColor}
          />

          <BidirectionalStaggerGrid
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            staggerChildren={0.09}
          >
            {content.about.principals.map((person, idx) => {
              const plateKey = TEAM_BLUEPRINT_KEYS[idx % TEAM_BLUEPRINT_KEYS.length];
              const initials = person.name
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0])
                .join('');
              return (
                <BidirectionalStaggerItem key={person.name}>
                  <article
                    className="h-full border rounded-3xl bg-white overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300 group"
                    style={{ borderColor }}
                  >
                    {/* Top Architectural Studio Backdrop + Monogram Portrait Badge */}
                    <div>
                      <div className="relative h-48 overflow-hidden bg-[#0F1D3A]">
                        <ArchitecturalPlate
                          plate={plateKey}
                          variant="blueprint-only"
                          title={person.name}
                          className="w-full h-full opacity-75 transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1D3A]/90 via-[#0F1D3A]/30 to-transparent" />
                        <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-3">
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center font-serif text-xl font-bold text-white shadow-md border border-white/25"
                            style={{ backgroundColor: accentColor }}
                          >
                            {initials}
                          </div>
                          <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-[#0F1D3A]/90 text-white border border-white/20">
                            {person.credentials}
                          </span>
                        </div>
                      </div>

                      <div className="p-6 sm:p-7 space-y-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                            {person.name}
                          </h3>
                          <p className="text-xs font-medium text-[#9E3B24]">{person.role}</p>
                        </div>
                        <p className="text-xs sm:text-sm text-[#57554F] leading-relaxed">
                          {person.bio}
                        </p>
                      </div>
                    </div>

                    <div
                      className="px-6 sm:px-7 py-4 border-t bg-[#FAF9F5] text-xs text-[#141413]"
                      style={{ borderColor }}
                    >
                      <span className="font-semibold text-[#0F1D3A]">Notable Work: </span>
                      {person.notableWork}
                    </div>
                  </article>
                </BidirectionalStaggerItem>
              );
            })}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS — Centred Header + Accordion */}
      <section id="faq" className="py-20 md:py-24 border-b scroll-mt-20" style={{ borderColor }}>
        <div className="max-w-[1040px] mx-auto px-6 space-y-12">
          <CenteredSectionHeader
            kicker="Common Questions"
            title="Fees, Planning Policy & Project Timelines Explained Plainly"
            subtitle="Every project begins with clarity on budget, statutory permissions, and how our stage fees are structured."
            accentColor={accentColor}
          />

          <RevealOnScroll delay={0.08}>
            <div
              className="rounded-3xl border bg-white p-6 sm:p-10 shadow-xs"
              style={{ borderColor }}
            >
              <FaqAccordion
                config={config}
                faqs={content.faqs.slice(0, 4)}
                showCategoryFilter={false}
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="text-center">
            <Link
              href={withClientParam('/faq', clientId)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0F1D3A] underline underline-offset-8 hover:text-[#9E3B24] transition-colors"
            >
              <span>View Complete Frequently Asked Questions Archive</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* 10. ARCHITECTURAL CONSULTATION CALLOUT ("Have A Project In Mind? Let's Talk") */}
      <section
        id="feasibility"
        className="scroll-mt-20 relative overflow-hidden"
        style={{
          backgroundColor: '#0F1D3A',
          color: '#FAF9F5',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-6 py-20 md:py-24 space-y-14">
          <CenteredSectionHeader
            kicker="Have A Project In Mind? Let's Talk"
            title={config.enquiryForm.headline}
            subtitle={config.enquiryForm.subheading}
            light={true}
            accentColor="#E88D72"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Direct Studio Office & Client Channels */}
            <RevealOnScroll className="lg:col-span-7 rounded-3xl border border-white/15 bg-white/5 p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#E88D72]">
                      For Private Clients
                    </p>
                    <p className="font-mono text-sm text-white">{config.contact.email}</p>
                    <p className="font-mono text-sm text-[#CBD5E1] tabular-nums">
                      {config.contact.phone}
                    </p>
                  </div>
                  <div className="space-y-1 pt-2">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#E88D72]">
                      For Tenders &amp; Partners
                    </p>
                    <p className="font-mono text-sm text-white">
                      tenders@{config.clientId === 'demo-loft' ? 'kensingtonloft.co.uk' : 'alderandvance.co.uk'}
                    </p>
                    <p className="font-mono text-xs text-[#CBD5E1]">
                      Response SLA: Within {config.contact.expectedReplyMinutes} mins
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#E88D72]">
                    London Studio Office
                  </p>
                  <p className="text-sm font-medium text-white">{config.contact.address.street}</p>
                  <p className="text-sm text-[#CBD5E1]">
                    {config.contact.address.locality}, {config.contact.address.postcode}
                  </p>
                  <p className="font-mono text-xs text-[#CBD5E1] pt-1">
                    {config.contact.openingHours}
                  </p>
                  <p className="text-xs text-[#CBD5E1] pt-1">
                    Catchment: {config.contact.servicePostcodes.slice(0, 6).join(', ')}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs text-[#CBD5E1]">
                <span>{config.brand.registrationBadge}</span>
                <span>Complimentary Initial Postcode &amp; Planning Constraint Check</span>
              </div>
            </RevealOnScroll>

            {/* Right Column: Interactive Consultation Card */}
            <RevealOnScroll className="lg:col-span-5 flex flex-col" delay={0.1}>
              <div className="relative flex-1 rounded-3xl bg-[#FAF9F5] text-[#141413] p-8 sm:p-10 flex flex-col justify-between overflow-hidden shadow-xl">
                <div className="space-y-3">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                    {config.contact.address.locality} · {config.contact.address.postcode}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D3A]">
                    Book a Studio Consultation or Site Feasibility Review
                  </h3>
                  <p className="text-xs sm:text-sm text-[#57554F] leading-relaxed">
                    Complete our 4-step architectural brief for an instant feasibility score and direct principal response within {config.contact.expectedReplyMinutes} minutes.
                  </p>
                </div>

                <div className="pt-8 flex items-center justify-between gap-4">
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="px-6 py-3.5 rounded-full text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center gap-2 shadow-sm"
                    style={{ backgroundColor: accentColor }}
                  >
                    <span>{config.primaryCta.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
