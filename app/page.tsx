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
  MapPin,
  Building2,
  Ruler,
  Calendar,
  Sparkles,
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
  const primaryTestimonial = content.testimonials[0];
  const secondaryTestimonials = content.testimonials.slice(1);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. ROUNDED FULL-BLEED HERO CONTAINER WITH DOCKED FEASIBILITY FILTER CARD */}
      <section
        id="overview"
        className="pt-6 md:pt-10 pb-16 md:pb-20 px-4 sm:px-6"
      >
        <div className="max-w-[1320px] mx-auto">
          <div
            className="relative rounded-[32px] overflow-hidden border shadow-[0_28px_64px_-20px_rgba(15,29,58,0.28)] bg-[#0F1D3A]"
            style={{ borderColor }}
          >
            {/* Full-Bleed Architectural Plate Backdrop */}
            <div className="absolute inset-0">
              <ParallaxFrame offset={18} className="w-full h-full">
                <ArchitecturalPlate
                  plate="home-hero-main"
                  title={content.hero.heroImage.alt}
                  className="w-full h-full opacity-55"
                />
              </ParallaxFrame>
              <div className="absolute inset-0 bg-gradient-to-b from-[#0F1D3A]/80 via-[#0F1D3A]/65 to-[#0F1D3A]/92" />
            </div>

            {/* Hero Inner Content + Docked White Feasibility Card */}
            <div className="relative z-10 px-6 sm:px-10 md:px-14 pt-12 md:pt-16 pb-8 md:pb-12 space-y-10">
              {/* Top Category Pills + Architectural Display Lockup + Centred Headline */}
              <RevealOnScroll className="max-w-4xl mx-auto text-center space-y-6">
                {/* Category Pill Tags (matching reference layout) */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {content.services.slice(0, 3).map((srv) => (
                    <Link
                      key={srv.id}
                      href={withClientParam(`/services#${srv.slug}`, clientId)}
                      className="px-4 py-1.5 rounded-full bg-white/95 text-[#141413] text-xs font-medium shadow-xs hover:bg-white transition-colors"
                    >
                      {srv.title}
                    </Link>
                  ))}
                  <span
                    className="px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider text-white border border-white/25"
                    style={{ backgroundColor: accentColor }}
                  >
                    {content.hero.kicker}
                  </span>
                </div>

                {/* Compact Agbalumo Architectural Lockup */}
                <div
                  aria-hidden="true"
                  className="agbalumo-regular tracking-tight text-white/95 uppercase leading-[0.98] select-none flex flex-wrap items-center justify-center gap-x-3 text-center drop-shadow-sm"
                  style={{ fontSize: 'clamp(1.65rem, 3.6vw, 3.1rem)' }}
                >
                  <span>{isLoft ? 'LOFT & EXTENSION' : 'ARCHITECTURAL'}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span>C</span>
                    <AnimatedCapsuleRing accentColor={accentColor} />
                    <span>{isLoft ? 'NSTRUCTION' : 'NSULTANT'}</span>
                  </span>
                </div>

                {/* Primary Centred Headline & Subheadline */}
                <h1
                  className="agbalumo-regular font-serif text-3xl sm:text-5xl lg:text-[3.4rem] tracking-tight leading-[1.12] text-white text-center mx-auto"
                  style={{ textWrap: 'balance' }}
                >
                  {content.hero.headline}
                </h1>

                <p className="alumni-sans text-lg sm:text-xl text-white/85 leading-relaxed max-w-2xl mx-auto text-center">
                  {content.hero.subheadline}
                </p>
              </RevealOnScroll>

              {/* Docked White Rounded Feasibility / Project Finder Card */}
              <RevealOnScroll delay={0.08}>
                <div
                  className="bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_24px_48px_-12px_rgba(15,29,58,0.35)] border space-y-5 text-[#141413]"
                  style={{ borderColor }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] text-center sm:text-left">
                      Assess Your Commission Feasibility &amp; Scope
                    </h2>
                    <span className="text-xs font-mono text-[#57554F] text-center sm:text-right">
                      {config.brand.registrationBadge} · Response within {config.contact.expectedReplyMinutes} mins
                    </span>
                  </div>

                  {/* 4-Column Project Parameter Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#57554F]">
                        Looking for (Project Scope)
                      </label>
                      <div
                        className="w-full px-4 py-3 rounded-xl bg-[#F4F2EC] border text-xs font-medium text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">
                          {content.services[0]?.title ?? 'Full Architectural Service'}
                        </span>
                        <Building2 className="w-3.5 h-3.5 text-[#9E3B24] shrink-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#57554F]">
                        Construction Budget
                      </label>
                      <div
                        className="w-full px-4 py-3 rounded-xl bg-[#F4F2EC] border text-xs font-mono text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">
                          {content.services[0]?.typicalBudget ?? '£250k – £1.5m+'}
                        </span>
                        <Ruler className="w-3.5 h-3.5 text-[#9E3B24] shrink-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#57554F]">
                        London Borough / Postcode
                      </label>
                      <div
                        className="w-full px-4 py-3 rounded-xl bg-[#F4F2EC] border text-xs font-mono text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">
                          {config.contact.servicePostcodes.slice(0, 4).join(', ')}
                        </span>
                        <MapPin className="w-3.5 h-3.5 text-[#9E3B24] shrink-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#57554F]">
                        Target Timeline &amp; Stage
                      </label>
                      <div
                        className="w-full px-4 py-3 rounded-xl bg-[#F4F2EC] border text-xs font-mono text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">RIBA Stages 0–7 · Immediate</span>
                        <Calendar className="w-3.5 h-3.5 text-[#9E3B24] shrink-0" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Filter Pills + Dark Search/Book CTA Button */}
                  <div
                    className="pt-3 border-t flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    style={{ borderColor }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#141413] mr-1">
                        Catchment:
                      </span>
                      {config.contact.serviceAreas.slice(0, 4).map((area) => (
                        <Link
                          key={area}
                          href={withClientParam('/contact', clientId)}
                          className="px-3.5 py-1.5 rounded-full border bg-[#FAF9F5] hover:bg-[#F2EFE9] text-xs text-[#4A4842] transition-colors"
                          style={{ borderColor }}
                        >
                          {area}
                        </Link>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <Link
                        href={withClientParam('/projects', clientId)}
                        className="px-5 py-3 rounded-full border bg-[#FAF9F5] text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] transition-colors inline-flex items-center gap-1.5"
                        style={{ borderColor }}
                      >
                        <span>{content.hero.secondaryCtaLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#9E3B24]" />
                      </Link>
                      <Link
                        href={withClientParam('/contact', clientId)}
                        className="px-7 py-3 rounded-full bg-[#141413] hover:bg-[#2B2A28] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-2 shadow-sm"
                      >
                        <span>{content.hero.primaryCtaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BENTO FEATURE GRID + 4-COLUMN STAT COUNTER STRIP */}
      <section
        id="about-studio"
        className="py-16 md:py-24 border-t border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker={`About the Practice · Est. ${config.brand.establishedYear}`}
            title={content.about.headline}
            subtitle={content.about.leadParagraph}
            accentColor={accentColor}
          />

          {/* 3-Column Bento Grid matching reference layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Column 1 (Left 5 cols): Large Rounded Architectural Plate + Overlapping Circular Thumbnail Pill */}
            <RevealOnScroll className="lg:col-span-5">
              <div
                className="relative h-full min-h-[380px] rounded-[28px] overflow-hidden border bg-[#E8E4DC] shadow-sm group"
                style={{ borderColor }}
              >
                <ArchitecturalPlate
                  plate="home-about-studio"
                  title={`${config.brand.name} Studio & Material Library`}
                  className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div className="text-white space-y-0.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-white/80">
                      Est. {config.brand.establishedYear} · London
                    </p>
                    <p className="font-serif text-lg font-semibold">
                      {content.hero.heroImage.caption}
                    </p>
                  </div>

                  {/* Overlapping Circular Plate Thumbnails Pill */}
                  <div className="flex items-center -space-x-2 bg-white/95 backdrop-blur-xs p-1.5 rounded-full shadow-md shrink-0">
                    {(['home-about-courtyard', 'home-hero-secondary', 'home-services-architecture'] as const).map(
                      (thumbPlate, i) => (
                        <div
                          key={thumbPlate}
                          className="w-9 h-9 rounded-full overflow-hidden border-2 border-white bg-[#FAF9F5]"
                          title={`Architectural Plate 0${i + 1}`}
                        >
                          <ArchitecturalPlate
                            plate={thumbPlate}
                            title={`Studio detail ${i + 1}`}
                            className="w-full h-full"
                          />
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            {/* Column 2 (Middle 4 cols): Soft Stone Editorial Card with Centred Copy & Pill Button */}
            <RevealOnScroll delay={0.07} className="lg:col-span-4 flex flex-col justify-between gap-4">
              <div
                className="flex-1 rounded-[28px] bg-[#F4F2EC] border p-8 sm:p-9 flex flex-col items-center justify-center text-center space-y-5"
                style={{ borderColor }}
              >
                <span
                  className="w-11 h-11 rounded-2xl bg-white border flex items-center justify-center text-[#9E3B24] shadow-2xs"
                  style={{ borderColor }}
                >
                  <Sparkles className="w-5 h-5" />
                </span>
                <h3 className="agbalumo-regular font-serif text-2xl sm:text-3xl text-[#141413] leading-snug">
                  {content.about.philosophy[0]?.title ?? 'Spatial Rigour & Heritage Stewardship'}
                </h3>
                <p className="alumni-sans text-base sm:text-lg text-[#4A4842] leading-relaxed">
                  {content.about.narrative[0]}
                </p>
                <p className="alumni-sans text-sm text-[#57554F] leading-relaxed">
                  {content.about.narrative[1]}
                </p>
                <div className="pt-1">
                  <Link
                    href={withClientParam('/about', clientId)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border text-xs font-semibold text-[#141413] hover:bg-[#141413] hover:text-white transition-colors shadow-2xs"
                    style={{ borderColor }}
                  >
                    <span>Explore Practice</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>

            {/* Column 3 (Right 3 cols): Stacked Image + Guide Fee / Commission Card */}
            <RevealOnScroll delay={0.12} className="lg:col-span-3 flex flex-col justify-between gap-5">
              <div
                className="flex-1 rounded-[28px] bg-[#F4F2EC] border p-4 flex flex-col justify-between space-y-4"
                style={{ borderColor }}
              >
                <div className="aspect-[4/3] w-full rounded-[20px] overflow-hidden border bg-white" style={{ borderColor }}>
                  <ArchitecturalPlate
                    plate="home-about-courtyard"
                    title={secondaryPlateProject?.title ?? config.brand.name}
                    className="w-full h-full"
                  />
                </div>

                <div className="px-2 pb-2 text-center space-y-3">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                    {new Date().getFullYear() - config.brand.establishedYear}+ Years Practice
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#141413]">
                    Commissions from {content.services[0]?.typicalBudget ?? '£250k – £2.5m+'}
                  </p>
                  <Link
                    href={withClientParam('/projects', clientId)}
                    className="w-full py-3 px-5 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#2B2A28] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Inspect Projects</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* 3 Architectural Philosophy Pillars Row */}
          <BidirectionalStaggerGrid
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            staggerChildren={0.07}
          >
            {content.about.philosophy.map((pillar, idx) => {
              const icons = [Compass, Landmark, Layers];
              const IconComponent = icons[idx % icons.length];
              return (
                <BidirectionalStaggerItem key={pillar.title}>
                  <div
                    className="rounded-3xl border bg-white p-7 flex flex-col justify-between h-full shadow-2xs"
                    style={{ borderColor }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#FAF9F5] border text-[#9E3B24]"
                          style={{ borderColor }}
                        >
                          <IconComponent className="w-5 h-5" />
                        </span>
                        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F4F2EC] text-[#4A4842]">
                          0{idx + 1}
                        </span>
                      </div>
                      <h3 className="agbalumo-regular font-serif text-xl text-[#141413]">
                        {pillar.title}
                      </h3>
                      <p className="alumni-sans text-base text-[#4A4842] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </BidirectionalStaggerItem>
              );
            })}
          </BidirectionalStaggerGrid>

          {/* 4-Column Stat Counter Strip with Vertical Dividers (matching reference layout) */}
          <RevealOnScroll delay={0.1}>
            <div
              className="rounded-[28px] border bg-white p-8 sm:p-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x shadow-2xs"
              style={{ borderColor }}
            >
              {content.hero.metrics.map((m) => (
                <div
                  key={m.label}
                  className="py-4 sm:py-0 sm:px-6 first:pt-0 last:pb-0 text-center space-y-1.5"
                  style={{ borderColor }}
                >
                  <p className="agbalumo-regular font-serif text-4xl sm:text-5xl text-[#141413] tracking-tight tabular-nums">
                    {m.value}
                  </p>
                  <p className="font-semibold text-sm text-[#141413]">
                    {m.label}
                  </p>
                  <p className="text-xs text-[#57554F] leading-relaxed">
                    {m.context}
                  </p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 3. SPATIAL CATCHMENT & FLAGSHIP COMMISSION ("Discover Properties / Planning Certainty") */}
      {spotlightProject && (
        <section
          id="flagship"
          className="py-16 md:py-24 border-b bg-[#F4F2EC]/60 scroll-mt-20"
          style={{ borderColor }}
        >
          <div className="max-w-[1320px] mx-auto px-6 space-y-12">
            <CenteredSectionHeader
              kicker="London Catchment & Flagship Commission"
              title="Discover Architectural Value Across Conservation Boroughs"
              subtitle="From initial feasibility and conservation area consents to structural basement and loft execution across London."
              accentColor={accentColor}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left 6 Columns: Rounded Architectural Map / Elevation Plate with Pin Callout */}
              <RevealOnScroll className="lg:col-span-6">
                <div
                  className="relative rounded-[28px] overflow-hidden border bg-white p-3 shadow-sm"
                  style={{ borderColor }}
                >
                  <Link
                    href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                    className="block relative aspect-[16/10] rounded-[22px] overflow-hidden group"
                  >
                    <ArchitecturalPlate
                      plate={
                        spotlightProject.heroImage.architecturalPlateSvg ??
                        spotlightProject.slug
                      }
                      title={spotlightProject.heroImage.alt}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {/* Location Callout Badge */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="bg-white/95 backdrop-blur-xs border border-black/10 px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2.5">
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: accentColor }}
                        >
                          <MapPin className="w-4 h-4" />
                        </span>
                        <div className="text-left">
                          <p className="text-xs font-bold text-[#141413]">
                            {spotlightProject.title}
                          </p>
                          <p className="text-[11px] font-mono text-[#57554F]">
                            {spotlightProject.location} · {spotlightProject.size}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              </RevealOnScroll>

              {/* Right 6 Columns: Editorial Value Proposition + Catchment Badges + Dark Pill CTA */}
              <RevealOnScroll delay={0.1} className="lg:col-span-6 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                    {spotlightProject.borough} · {spotlightProject.year} · {spotlightProject.type}
                  </p>
                  <h3 className="agbalumo-regular font-serif text-3xl sm:text-4xl text-[#141413] leading-tight">
                    {spotlightProject.title}
                  </h3>
                  <p className="alumni-sans text-lg text-[#4A4842] leading-relaxed">
                    {spotlightProject.summary}
                  </p>
                  <p className="text-xs font-mono text-[#0F1D3A] bg-white px-4 py-2.5 rounded-2xl border inline-block" style={{ borderColor }}>
                    Verified Impact: {spotlightProject.quantifiedImpact}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {content.services.map((srv) => (
                    <span
                      key={srv.id}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border text-xs font-medium text-[#141413]"
                      style={{ borderColor }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#9E3B24]" />
                      {srv.title}
                    </span>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                    className="px-7 py-3.5 rounded-full bg-[#141413] text-white text-xs sm:text-sm font-semibold hover:bg-[#2B2A28] transition-all inline-flex items-center gap-2 shadow-sm"
                  >
                    <span>Inspect Flagship Case Study</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="px-6 py-3.5 rounded-full border bg-white text-xs sm:text-sm font-semibold text-[#141413] hover:bg-[#FAF9F5] transition-colors inline-flex items-center gap-2"
                    style={{ borderColor }}
                  >
                    <span>Check Your Postcode</span>
                    <ArrowUpRight className="w-4 h-4 text-[#9E3B24]" />
                  </Link>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </section>
      )}

      {/* 4. PREMIER PORTFOLIO GRID ("Completed Architectural Commissions") — 3-Column Rounded Card Format */}
      <section
        id="portfolio"
        className="py-20 md:py-24 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <CenteredSectionHeader
            kicker={`Case Studies · ${publishedProjects.length} Built Commissions`}
            title="Completed Architectural Commissions"
            subtitle="Explore recent residential refurbishments, conservation approvals, and contemporary extensions across our core London boroughs."
            accentColor={accentColor}
          />

          <div className="flex items-center justify-center sm:justify-end">
            <Link
              href={withClientParam('/projects', clientId)}
              className="px-6 py-3 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#2B2A28] transition-colors inline-flex items-center gap-2"
            >
              <span>See All Commissions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {publishedProjects.map((project, idx) => (
              <RevealOnScroll key={project.id} delay={idx * 0.06}>
                <article
                  className="rounded-[28px] border bg-white p-3.5 flex flex-col justify-between h-full shadow-2xs hover:shadow-md transition-all group"
                  style={{ borderColor }}
                >
                  <div>
                    {/* Rounded Image Container with Top-Left Pill Badge */}
                    <div className="relative aspect-[4/3] rounded-[22px] overflow-hidden border bg-[#FAF9F5]" style={{ borderColor }}>
                      <Link
                        href={withClientParam(`/projects/${project.slug}`, clientId)}
                        className="block w-full h-full"
                      >
                        <ArchitecturalPlate
                          plate={project.heroImage.architecturalPlateSvg ?? project.slug}
                          title={project.heroImage.alt}
                          className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </Link>
                      <span className="absolute top-3.5 left-3.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-semibold text-[#141413] shadow-xs">
                        {project.type}
                      </span>
                    </div>

                    {/* Metadata & Title below image */}
                    <div className="pt-4 px-2 space-y-2">
                      <div className="flex items-center gap-3 text-xs font-mono text-[#57554F]">
                        <span>{project.borough}</span>
                        <span>·</span>
                        <span>{project.size}</span>
                        <span>·</span>
                        <span>{project.year}</span>
                      </div>

                      <h3 className="agbalumo-regular font-serif text-xl text-[#141413] group-hover:text-[#9E3B24] transition-colors">
                        <Link href={withClientParam(`/projects/${project.slug}`, clientId)}>
                          {project.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-[#57554F] line-clamp-2 leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-4 pt-3 px-2 border-t flex items-center justify-between gap-2 text-xs"
                    style={{ borderColor }}
                  >
                    <div>
                      <span className="font-mono font-bold text-[#141413]">
                        {project.budgetBand}
                      </span>
                      <span className="text-[#57554F] ml-2">
                        {project.location}
                      </span>
                    </div>
                    <Link
                      href={withClientParam(`/projects/${project.slug}`, clientId)}
                      aria-label={`Inspect ${project.title}`}
                      className="w-8 h-8 rounded-full border flex items-center justify-center text-[#141413] group-hover:bg-[#141413] group-hover:text-white transition-colors shrink-0"
                      style={{ borderColor }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              </RevealOnScroll>
            ))}

            {/* Complete Archive Summary Tile in the 3-Column Grid */}
            <RevealOnScroll delay={0.18}>
              <div className="rounded-[28px] bg-[#0F1D3A] text-[#FAF9F5] p-8 flex flex-col justify-between h-full min-h-[360px] shadow-md">
                <div className="space-y-4">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-xs font-mono uppercase tracking-wider text-[#E88D72]">
                    {config.brand.registrationBadge}
                  </span>
                  <h3 className="agbalumo-regular font-serif text-2xl sm:text-3xl text-white">
                    Explore Complete Portfolio Archive
                  </h3>
                  <p className="alumni-sans text-base sm:text-lg text-[#CBD5E1] leading-relaxed">
                    Architecture Design, Heritage Conservation, Structural Envelope Coordination, Interior Joinery, and Full Contract Administration across {config.contact.serviceAreas.slice(0, 4).join(', ')}.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/15 flex items-center justify-between gap-4">
                  <Link
                    href={withClientParam('/projects', clientId)}
                    className="px-5 py-2.5 rounded-full bg-white text-[#141413] text-xs font-semibold hover:bg-[#F4F2EC] transition-colors inline-flex items-center gap-2"
                  >
                    <span>Inspect All Built Works</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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

      {/* 5. ARCHITECTURAL SERVICES & RIBA WORKFLOW ("What We Do" & "How We Work") */}
      <section
        id="capabilities"
        className="py-20 md:py-24 bg-[#F4F2EC]/65 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-16">
          <CenteredSectionHeader
            kicker={`Our Services · ${config.brand.name}`}
            title="What We Do — Architectural Consulting & Full-Stage Delivery"
            subtitle="Every commission is led by a Principal Architect with structured feasibility, planning policy advocacy, and itemised cost governance."
            accentColor={accentColor}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {content.services.map((service, idx) => {
              const plateKey = SERVICE_PLATE_KEYS[idx % SERVICE_PLATE_KEYS.length];
              return (
                <RevealOnScroll key={service.id} delay={idx * 0.06}>
                  <div
                    className="rounded-[28px] border bg-white p-6 sm:p-7 flex flex-col justify-between gap-5 h-full shadow-2xs group"
                    style={{ borderColor }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <span
                          className="inline-block px-3 py-1 rounded-full bg-[#F4F2EC] text-xs font-mono font-semibold"
                          style={{ color: idx === 0 ? accentColor : '#4A4842' }}
                        >
                          {service.number}. · {service.typicalTimeline}
                        </span>
                        <h3 className="agbalumo-regular font-serif text-2xl text-[#141413] group-hover:text-[#9E3B24] transition-colors">
                          {service.title}
                        </h3>
                        <p className="text-xs font-mono text-[#57554F]">
                          Guide Capex: {service.typicalBudget}
                        </p>
                      </div>

                      <div
                        className="w-28 sm:w-36 aspect-[16/10] rounded-2xl overflow-hidden border bg-[#FAF9F5] shrink-0"
                        style={{ borderColor }}
                      >
                        <ArchitecturalPlate
                          plate={plateKey}
                          title={service.title}
                          className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    </div>

                    <p className="alumni-sans text-base sm:text-lg text-[#4A4842] leading-relaxed">
                      {service.summary}
                    </p>

                    <div
                      className="pt-4 border-t flex items-center justify-between gap-4"
                      style={{ borderColor }}
                    >
                      <p className="text-xs font-mono text-[#57554F] truncate">
                        {service.deliverables.slice(0, 3).join(' · ')}
                      </p>
                      <Link
                        href={withClientParam(`/services#${service.slug}`, clientId)}
                        aria-label={`Explore ${service.title}`}
                        className="px-4 py-2 rounded-full bg-[#FAF9F5] border text-xs font-semibold text-[#141413] group-hover:bg-[#141413] group-hover:text-white transition-colors inline-flex items-center gap-1.5 shrink-0"
                        style={{ borderColor }}
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* RIBA 4-Stage Workflow Progression */}
          <div id="process" className="pt-8 space-y-10 scroll-mt-20">
            <CenteredSectionHeader
              kicker="Work Flow & Methodology"
              title="How We Work — From Initial Feasibility to Handover"
              subtitle="Architectural projects succeed when design ambition, statutory planning strategy, and cost governance move in lockstep."
              accentColor={accentColor}
            />

            <BidirectionalStaggerGrid
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              staggerChildren={0.07}
            >
              {content.process.map((stage, idx) => {
                const isHighlighted = idx === 2;
                return (
                  <BidirectionalStaggerItem key={stage.stageNumber}>
                    <div
                      className={`rounded-[26px] border bg-white h-full p-6 flex flex-col justify-between shadow-2xs ${
                        isHighlighted ? 'ring-2 ring-[#9E3B24]/35' : ''
                      }`}
                      style={{ borderColor }}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span
                            className="px-3.5 py-1.5 rounded-full font-mono text-xs font-bold text-white"
                            style={{
                              backgroundColor: isHighlighted ? accentColor : '#0F1D3A',
                            }}
                          >
                            {stage.stageNumber}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#F4F2EC] text-[11px] font-mono text-[#4A4842] tabular-nums">
                            {stage.duration}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[11px] font-mono uppercase tracking-wider text-[#9E3B24]">
                            {stage.subtitle}
                          </p>
                          <h3 className="agbalumo-regular font-serif text-xl text-[#141413]">
                            {stage.title}
                          </h3>
                        </div>
                        <p className="alumni-sans text-base text-[#4A4842] leading-relaxed">
                          {stage.description}
                        </p>
                      </div>
                      <div
                        className="mt-5 pt-3.5 border-t alumni-sans text-sm text-[#141413]"
                        style={{ borderColor }}
                      >
                        <span className="font-bold text-[#0F1D3A]">Outcome: </span>
                        {stage.clientOutcome}
                      </div>
                    </div>
                  </BidirectionalStaggerItem>
                );
              })}
            </BidirectionalStaggerGrid>
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS — Accordion with Inline Plate Preview (matching reference layout) */}
      <section
        id="faq"
        className="py-20 md:py-24 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1120px] mx-auto px-6 space-y-12">
          <CenteredSectionHeader
            kicker="Frequently Asked Questions"
            title="Fees, Planning Policy & Project Timelines Explained Plainly"
            subtitle="Our chartered architects guide you through planning permissions, party wall awards, and transparent RIBA stage fees."
            accentColor={accentColor}
          />

          <RevealOnScroll delay={0.06}>
            <FaqAccordion
              config={config}
              faqs={content.faqs.slice(0, 4)}
              showCategoryFilter={false}
            />
          </RevealOnScroll>

          <RevealOnScroll className="text-center">
            <Link
              href={withClientParam('/faq', clientId)}
              className="agbalumo-regular inline-flex items-center gap-2 text-sm text-[#0F1D3A] underline underline-offset-8 hover:text-[#9E3B24] transition-colors"
            >
              <span>View Complete Frequently Asked Questions Archive</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* 7. WHAT OUR CLIENTS SAY ABOUT US — Split Portrait & Quote Card + Accreditations */}
      <section
        id="credentials"
        className="py-20 md:py-24 border-b scroll-mt-20"
        style={{ borderColor }}
      >
        <div className="max-w-[1320px] mx-auto px-6 space-y-14">
          <CenteredSectionHeader
            kicker="Client Endorsements & Chartered Recognition"
            title="What Our Clients Say About Us"
            subtitle="Every commission is measured by planning certainty, strict tender governance, and enduring spatial quality."
            accentColor={accentColor}
          />

          {/* Featured Split Client Endorsement Card matching reference layout */}
          {primaryTestimonial && (
            <RevealOnScroll delay={0.05}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                {/* Left 5 Columns: Rounded Architectural Portrait / Commission Card */}
                <div
                  className="lg:col-span-5 rounded-[28px] overflow-hidden border bg-[#0F1D3A] relative min-h-[340px] flex flex-col justify-between p-6 text-white"
                  style={{ borderColor }}
                >
                  <div className="absolute inset-0 opacity-65">
                    <ArchitecturalPlate
                      plate="home-hero-secondary"
                      title={primaryTestimonial.projectTitle}
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F1D3A] via-[#0F1D3A]/35 to-transparent" />
                  </div>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-3.5 py-1 rounded-full bg-white/90 text-[#141413] text-xs font-mono font-semibold">
                      Verified Client Review
                    </span>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-mono text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      {primaryTestimonial.outcomeMetric}
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1 pt-24">
                    <p className="font-serif text-2xl font-semibold text-white">
                      {primaryTestimonial.clientName}
                    </p>
                    <p className="text-xs font-mono text-white/80">
                      {primaryTestimonial.clientRole} · {primaryTestimonial.projectTitle}
                    </p>
                  </div>
                </div>

                {/* Right 7 Columns: Soft Stone Rounded Quote Card */}
                <div
                  className="lg:col-span-7 rounded-[28px] bg-[#F4F2EC] border p-8 sm:p-12 flex flex-col justify-between space-y-6"
                  style={{ borderColor }}
                >
                  <div className="space-y-5">
                    <span
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xs"
                      style={{ backgroundColor: accentColor }}
                    >
                      <Quote className="w-5 h-5" />
                    </span>
                    <blockquote className="font-serif text-xl sm:text-2xl lg:text-3xl text-[#141413] leading-relaxed">
                      “{primaryTestimonial.quote}”
                    </blockquote>
                  </div>

                  <div
                    className="pt-6 border-t flex flex-wrap items-center justify-between gap-4"
                    style={{ borderColor }}
                  >
                    <div>
                      <p className="agbalumo-regular font-serif text-lg text-[#141413]">
                        {primaryTestimonial.clientName}
                      </p>
                      <p className="text-xs font-mono text-[#57554F]">
                        {primaryTestimonial.clientRole} · {primaryTestimonial.projectTitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#9E3B24]" />
                      <span className="text-xs font-mono font-semibold text-[#141413]">
                        {primaryTestimonial.outcomeMetric}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          )}

          {/* Secondary Testimonials Row */}
          {secondaryTestimonials.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {secondaryTestimonials.map((t, idx) => (
                <RevealOnScroll key={t.id} delay={idx * 0.06}>
                  <blockquote
                    className="rounded-[24px] border bg-white p-7 flex flex-col justify-between h-full space-y-4 shadow-2xs"
                    style={{ borderColor }}
                  >
                    <p className="alumni-sans text-lg text-[#141413] leading-relaxed italic">
                      “{t.quote}”
                    </p>
                    <footer
                      className="pt-4 border-t flex flex-wrap items-center justify-between gap-2"
                      style={{ borderColor }}
                    >
                      <div>
                        <p className="agbalumo-regular font-serif text-base text-[#141413]">
                          {t.clientName}
                        </p>
                        <p className="text-xs font-mono text-[#57554F]">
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
          )}

          {/* Statutory Accreditations & Practice Charters Bar */}
          <RevealOnScroll delay={0.1}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {content.about.accreditations.map((acc) => (
                <div
                  key={acc.code}
                  className="rounded-2xl border bg-[#FAF9F5] p-5 space-y-2"
                  style={{ borderColor }}
                >
                  <p className="text-xs font-mono text-[#9E3B24]">
                    EST. {config.brand.establishedYear} · {acc.code}
                  </p>
                  <h3 className="agbalumo-regular font-serif text-lg text-[#141413]">
                    {acc.name}
                  </h3>
                  <p className="alumni-sans text-base text-[#4A4842] leading-relaxed">
                    {acc.detail}
                  </p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 8. PRINCIPAL ARCHITECTS LEADERSHIP SECTION */}
      <section
        id="leadership"
        className="py-20 md:py-24 bg-[#F4F2EC]/50 border-b scroll-mt-20"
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
            className="grid grid-cols-1 md:grid-cols-3 gap-7"
            staggerChildren={0.08}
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
                    className="rounded-[28px] border bg-white h-full overflow-hidden p-3.5 flex flex-col justify-between shadow-2xs group"
                    style={{ borderColor }}
                  >
                    <div>
                      <div className="relative h-48 rounded-[20px] overflow-hidden bg-[#0F1D3A]">
                        <ArchitecturalPlate
                          plate={plateKey}
                          variant="blueprint-only"
                          title={person.name}
                          className="w-full h-full opacity-75 transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1D3A]/90 via-[#0F1D3A]/30 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center agbalumo-regular font-serif text-lg text-white shadow-md border border-white/25"
                            style={{ backgroundColor: accentColor }}
                          >
                            {initials}
                          </div>
                          <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-[#0F1D3A]/90 text-white border border-white/20">
                            {person.credentials}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div>
                          <h3 className="agbalumo-regular font-serif text-2xl text-[#141413]">
                            {person.name}
                          </h3>
                          <p className="alumni-sans text-base font-bold text-[#9E3B24]">
                            {person.role}
                          </p>
                        </div>
                        <p className="alumni-sans text-base sm:text-lg text-[#4A4842] leading-relaxed">
                          {person.bio}
                        </p>
                      </div>
                    </div>

                    <div
                      className="mx-2 mb-2 px-4 py-3 rounded-2xl border bg-[#FAF9F5] alumni-sans text-sm text-[#141413]"
                      style={{ borderColor }}
                    >
                      <span className="font-bold text-[#0F1D3A]">Notable Work: </span>
                      {person.notableWork}
                    </div>
                  </article>
                </BidirectionalStaggerItem>
              );
            })}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* 9. FULL-WIDTH ROUNDED DARK ARCHITECTURAL CTA BANNER (matching bottom of reference layout) */}
      <section id="feasibility" className="py-16 md:py-20 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div
            className="relative rounded-[32px] overflow-hidden border bg-[#0F1D3A] text-white px-6 sm:px-12 py-16 md:py-24 text-center shadow-xl"
            style={{ borderColor }}
          >
            <div className="absolute inset-0 opacity-45">
              <ArchitecturalPlate
                plate="home-process-planning"
                title={config.enquiryForm.headline}
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0F1D3A]/85 via-[#0F1D3A]/75 to-[#0F1D3A]/90" />
            </div>

            <RevealOnScroll className="relative z-10 max-w-3xl mx-auto space-y-6">
              <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-mono uppercase tracking-widest text-white">
                Have A Project In Mind? Let&apos;s Talk
              </span>
              <h2 className="agbalumo-regular font-serif text-3xl sm:text-5xl text-white leading-tight text-center">
                {config.enquiryForm.headline}
              </h2>
              <p className="alumni-sans text-lg sm:text-xl text-white/85 leading-relaxed max-w-2xl mx-auto text-center">
                {config.enquiryForm.subheading}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href={withClientParam('/contact', clientId)}
                  className="px-8 py-4 rounded-full bg-white text-[#141413] text-xs sm:text-sm font-semibold hover:bg-[#F4F2EC] transition-all inline-flex items-center gap-2 shadow-lg"
                >
                  <span>{config.primaryCta.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#9E3B24]" />
                </Link>
                <Link
                  href={withClientParam('/projects', clientId)}
                  className="px-7 py-4 rounded-full border border-white/30 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-all inline-flex items-center gap-2"
                >
                  <span>Inspect Portfolio</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </RevealOnScroll>
          </div>

          {/* Direct Studio Office & Catchment Strip */}
          <div
            className="rounded-[24px] border bg-white p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs"
            style={{ borderColor }}
          >
            <div className="space-y-1">
              <p className="font-mono uppercase tracking-wider text-[#9E3B24]">
                Private Commissions &amp; Feasibility
              </p>
              <p className="font-serif text-lg font-semibold text-[#141413]">
                {config.contact.email}
              </p>
              <p className="font-mono text-[#57554F] tabular-nums">
                {config.contact.phone} · SLA: {config.contact.expectedReplyMinutes} mins
              </p>
            </div>

            <div className="space-y-1">
              <p className="font-mono uppercase tracking-wider text-[#9E3B24]">
                London Studio Office
              </p>
              <p className="font-serif text-lg font-semibold text-[#141413]">
                {config.contact.address.street}, {config.contact.address.locality}
              </p>
              <p className="font-mono text-[#57554F]">
                {config.contact.address.postcode} · {config.contact.openingHours}
              </p>
            </div>

            <div className="space-y-1">
              <p className="font-mono uppercase tracking-wider text-[#9E3B24]">
                Core London Postcode Catchment
              </p>
              <p className="font-serif text-lg font-semibold text-[#141413]">
                {config.contact.serviceAreas.slice(0, 3).join(' · ')}
              </p>
              <p className="font-mono text-[#57554F]">
                Postcodes: {config.contact.servicePostcodes.slice(0, 6).join(', ')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

