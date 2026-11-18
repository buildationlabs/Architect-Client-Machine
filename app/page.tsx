import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../packages/ui/site-shell';
import { ArchitecturalPlate } from '../packages/ui/architectural-plates';
import { FaqAccordion } from '../packages/ui/faq-accordion';
import {
  RevealOnScroll,
  ParallaxFrame,
} from '../packages/ui/motion-primitives';
import {
  ArrowRight,
  ArrowUpRight,
  Quote,
  MapPin,
  Building2,
  Ruler,
  Compass,
  CheckCircle2,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const SERVICE_PLATE_KEYS = [
  'home-services-architecture',
  'home-services-heritage',
  'home-services-urban-infill',
  'home-services-interior',
];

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

  const accentColor = config.brand.colors.accent;
  const borderColor = config.brand.colors.border;
  const primaryTestimonial = content.testimonials[0];

  // 6-Card Portfolio Matrix (matching Havenly reference)
  const portfolioCards = [
    ...publishedProjects.map((project, idx) => ({
      id: project.id,
      href: withClientParam(`/projects/${project.slug}`, clientId),
      plate: project.heroImage.architecturalPlateSvg ?? project.slug,
      alt: project.heroImage.alt,
      badge: idx === 0 ? 'Flagship Commission' : idx === 1 ? 'Planning Granted' : 'Completed Work',
      metaPrimary: project.borough,
      metaSecondary: project.size,
      metaTertiary: String(project.year),
      title: project.title,
      price: project.budgetBand,
      caption: 'Guide Capex',
    })),
    ...content.services.slice(0, Math.max(0, 6 - publishedProjects.length)).map((srv, idx) => ({
      id: srv.id,
      href: withClientParam(`/services#${srv.slug}`, clientId),
      plate: SERVICE_PLATE_KEYS[idx % SERVICE_PLATE_KEYS.length],
      alt: srv.title,
      badge: 'Full Architectural Service',
      metaPrimary: config.contact.serviceAreas[idx] ?? 'London',
      metaSecondary: srv.typicalTimeline,
      metaTertiary: `RIBA Stage ${srv.number}`,
      title: srv.title,
      price: srv.typicalBudget,
      caption: 'Estimated Scope',
    })),
  ].slice(0, 6);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. HAVENLY-INSPIRED FULL-BLEED CURVED HERO (Deep Forest Black + Docked Scope Finder) */}
      <section id="overview" className="pt-3 sm:pt-5 pb-12 sm:pb-16 px-4 sm:px-6">
        <div className="max-w-[1320px] mx-auto">
          <div className="relative rounded-[32px] sm:rounded-[40px] overflow-hidden border border-white/10 shadow-[0_32px_80px_-24px_rgba(11,23,14,0.45)] bg-[#0B170E] min-h-[580px] sm:min-h-[640px] flex flex-col justify-between p-6 sm:p-12 md:p-14">
            {/* Full-Bleed Architectural Dusk Backdrop */}
            <div className="absolute inset-0">
              <ParallaxFrame offset={18} className="w-full h-full">
                <ArchitecturalPlate
                  plate="home-hero-main"
                  title={content.hero.heroImage.alt}
                  className="w-full h-full opacity-65 object-cover"
                />
              </ParallaxFrame>
              {/* Refined gradient scrim without blur or neon halos */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B170E] via-[#0B170E]/50 to-[#0B170E]/80" />
            </div>

            {/* Top Bar Pill inside Hero (Matching Havenly Image 3) */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/15 backdrop-blur-md text-[11px] font-mono uppercase tracking-wider text-white/90">
                <span className="w-2 h-2 rounded-full bg-[#7E9460]" />
                <span>{config.brand.registrationBadge}</span>
              </div>

              <Link
                href={withClientParam('/projects', clientId)}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white transition-colors"
              >
                <span>Selected Works</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#B9C7A2]" />
              </Link>
            </div>

            {/* Hero Main Headline & Subheadline */}
            <div className="relative z-10 max-w-3xl pt-12 pb-6 space-y-4">
              <h1
                className="font-serif font-semibold text-3xl sm:text-5xl lg:text-[4rem] tracking-tight leading-[1.06] text-white"
                style={{ textWrap: 'balance' }}
              >
                {content.hero.headline}
              </h1>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                {content.hero.subheadline}
              </p>
            </div>

            {/* DOCKED 4-COLUMN PROJECT SCOPE & FEASIBILITY CARD (Havenly Style) */}
            <div className="relative z-10 pt-4">
              <div className="bg-[#07110A]/95 border border-white/15 rounded-[26px] p-4 sm:p-5 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
                  {/* Parameter 1: London Borough / Postcode */}
                  <div className="lg:col-span-4 space-y-1 px-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60">
                      Borough / Location
                    </label>
                    <div className="flex items-center gap-2 text-xs font-medium text-white">
                      <MapPin className="w-3.5 h-3.5 text-[#B9C7A2] shrink-0" />
                      <span className="truncate">
                        {config.contact.serviceAreas.slice(0, 3).join(', ')} + London
                      </span>
                    </div>
                  </div>

                  {/* Parameter 2: Commission Scope */}
                  <div className="lg:col-span-3 space-y-1 px-2 border-t sm:border-t-0 sm:border-l border-white/10 pt-2 sm:pt-0">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60">
                      Commission Scope
                    </label>
                    <div className="flex items-center gap-2 text-xs font-medium text-white">
                      <Building2 className="w-3.5 h-3.5 text-[#B9C7A2] shrink-0" />
                      <span className="truncate">
                        {content.services[0]?.title ?? 'Full Architectural Service'}
                      </span>
                    </div>
                  </div>

                  {/* Parameter 3: Guide Capex Bracket */}
                  <div className="lg:col-span-3 space-y-1 px-2 border-t sm:border-t-0 sm:border-l border-white/10 pt-2 sm:pt-0">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-white/60">
                      Guide Capex
                    </label>
                    <div className="flex items-center gap-2 text-xs font-mono font-medium text-white">
                      <Ruler className="w-3.5 h-3.5 text-[#B9C7A2] shrink-0" />
                      <span className="truncate">
                        {content.services[0]?.typicalBudget ?? '£250k – £1.5M+'}
                      </span>
                    </div>
                  </div>

                  {/* Parameter 4: Olive Green Circular Action Trigger */}
                  <div className="lg:col-span-2 flex items-center justify-end pt-2 sm:pt-0">
                    <Link
                      href={withClientParam('/contact', clientId)}
                      className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#7E9460] hover:bg-[#6C8250] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] shadow-sm"
                    >
                      <span>Check Scope</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BENTO FEATURE GRID (Havenly Reference — 26 Years / Planning / Guidance) */}
      <section id="about-studio" className="py-12 sm:py-16 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto space-y-12">
          {/* Header Row */}
          <RevealOnScroll className="max-w-2xl mx-auto text-center space-y-3">
            <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.65rem] text-[#121612] tracking-tight">
              {content.about.headline}
            </h2>
            <p className="text-sm sm:text-base text-[#525953] leading-relaxed">
              {content.about.leadParagraph}
            </p>
          </RevealOnScroll>

          {/* 3-Column Bento Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left (5 cols): Large Architectural Studio Plate with Floating Metric */}
            <RevealOnScroll className="lg:col-span-5">
              <div
                className="relative h-full min-h-[340px] rounded-[28px] overflow-hidden border bg-[#EAE8E1] group"
                style={{ borderColor }}
              >
                <ArchitecturalPlate
                  plate="home-about-studio"
                  title={`${config.brand.name} Studio`}
                  className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                {/* Steady status pill (zero blinking dots) */}
                <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-xs shadow-md text-xs font-medium text-[#121612]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#63774A]" />
                  <span>94% First-Time Planning Consent</span>
                </div>
              </div>
            </RevealOnScroll>

            {/* Middle (4 cols): Warm Stone Card with Clean Philosophy */}
            <RevealOnScroll delay={0.06} className="lg:col-span-4 flex">
              <div
                className="flex-1 rounded-[28px] bg-[#F4F3EE] border p-8 flex flex-col items-center justify-center text-center space-y-4"
                style={{ borderColor }}
              >
                <span className="w-11 h-11 rounded-full bg-white border border-[#E5E3DC] flex items-center justify-center text-[#63774A] shadow-xs">
                  <Compass className="w-5 h-5" />
                </span>
                <h3 className="font-serif font-semibold text-2xl sm:text-3xl text-[#121612] leading-snug">
                  {content.about.philosophy[0]?.title ?? 'Spatial Rigour'}
                </h3>
                <p className="text-sm text-[#525953] leading-relaxed line-clamp-4">
                  {content.about.narrative[0]}
                </p>
                <div className="pt-2">
                  <Link
                    href={withClientParam('/about', clientId)}
                    className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-white border border-[#E5E3DC] text-xs font-semibold text-[#121612] hover:bg-[#121612] hover:text-white transition-colors"
                  >
                    <span>Studio Details</span>
                  </Link>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right (3 cols): Soft Stone Card with Thumbnail & Scope Callout */}
            <RevealOnScroll delay={0.12} className="lg:col-span-3 flex">
              <div
                className="flex-1 rounded-[28px] bg-[#F4F3EE] border p-4 flex flex-col justify-between space-y-4"
                style={{ borderColor }}
              >
                <div
                  className="aspect-[4/3] w-full rounded-[20px] overflow-hidden border bg-white"
                  style={{ borderColor }}
                >
                  <ArchitecturalPlate
                    plate="home-about-courtyard"
                    title={secondaryPlateProject?.title ?? config.brand.name}
                    className="w-full h-full"
                  />
                </div>

                <div className="px-2 pb-1 text-center space-y-3">
                  <p className="text-xs font-mono text-[#525953]">
                    Commissions from {content.services[0]?.typicalBudget ?? '£250k+'}
                  </p>
                  <Link
                    href={withClientParam('/projects', clientId)}
                    className="w-full py-2.5 px-5 rounded-full bg-[#121612] text-white text-xs font-semibold hover:bg-[#252E25] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Explore Works</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* 4-Column Stat Counter Strip with Clean Hairline Dividers */}
          <RevealOnScroll delay={0.08}>
            <div
              className="py-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x border-t border-b"
              style={{ borderColor }}
            >
              {content.hero.metrics.map((m) => (
                <div
                  key={m.label}
                  className="py-4 sm:py-2 px-4 text-center space-y-1"
                  style={{ borderColor }}
                >
                  <p className="font-serif font-semibold text-4xl sm:text-5xl text-[#121612] tracking-tight tabular-nums">
                    {m.value}
                  </p>
                  <p className="text-xs text-[#525953]">{m.label}</p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 3. 6-CARD FEATURED COMMISSIONS MATRIX (Matching Havenly Image 1 & Enova Image 6/7) */}
      <section id="portfolio" className="py-14 sm:py-20 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto space-y-10">
          {/* Header Row + View All Pill Button */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-[#63774A]">
                Selected Portfolio
              </p>
              <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#121612] tracking-tight">
                Discover Featured Commissions
              </h2>
            </div>

            <Link
              href={withClientParam('/projects', clientId)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#63774A] hover:bg-[#52633C] text-white text-xs font-semibold transition-colors shrink-0"
            >
              <span>View All Projects</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 3x2 Grid of 6 Rounded Property Cards with Diagonal Arrow Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {portfolioCards.map((card, idx) => (
              <RevealOnScroll key={card.id} delay={idx * 0.05}>
                <article className="group space-y-3.5">
                  <Link
                    href={card.href}
                    className="block relative aspect-[4/3] rounded-[24px] overflow-hidden border bg-[#EAE8E1] shadow-2xs"
                    style={{ borderColor }}
                  >
                    <ArchitecturalPlate
                      plate={card.plate}
                      title={card.alt}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]"
                    />

                    {/* Top Left Status Badge */}
                    <div className="absolute top-3.5 left-3.5 inline-flex items-center px-3 py-1 rounded-full bg-[#121612]/80 backdrop-blur-xs text-[10px] font-mono uppercase tracking-wider text-white">
                      {card.badge}
                    </div>

                    {/* Bottom Right Diagonal Arrow Action Pill (Havenly Signature) */}
                    <div className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-white text-[#121612] flex items-center justify-center shadow-md group-hover:bg-[#63774A] group-hover:text-white transition-all transform group-hover:scale-105">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </Link>

                  <div className="px-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#838C84]">
                      <span>{card.metaPrimary}</span>
                      <span>·</span>
                      <span>{card.metaSecondary}</span>
                      <span>·</span>
                      <span>{card.metaTertiary}</span>
                    </div>

                    <h3 className="font-serif font-semibold text-xl sm:text-2xl text-[#121612] group-hover:text-[#63774A] transition-colors">
                      <Link href={card.href}>{card.title}</Link>
                    </h3>

                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <span className="font-mono font-bold text-[#121612]">
                        {card.price}
                      </span>
                      <span className="text-[#838C84]">{card.caption}</span>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FREQUENTLY ASKED QUESTIONS ACCORDION */}
      <section id="faq" className="py-14 sm:py-20 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1100px] mx-auto space-y-10">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#121612] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-[#525953]">
              Clear, transparent guidance on planning permissions, conservation consents, party wall awards, and RIBA stage fees.
            </p>
          </div>

          <RevealOnScroll delay={0.05}>
            <FaqAccordion
              config={config}
              faqs={content.faqs.slice(0, 5)}
              showCategoryFilter={false}
            />
          </RevealOnScroll>
        </div>
      </section>

      {/* 5. TESTIMONIALS (Warm Frame + Clean Quote Cards) */}
      {content.testimonials.length > 0 && (
        <section
          id="testimonials"
          data-testid="testimonials-section"
          className="py-14 sm:py-20 px-4 sm:px-6 scroll-mt-20"
        >
          <div className="max-w-[1320px] mx-auto space-y-12">
            <div className="max-w-2xl mx-auto text-center space-y-3">
              <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#121612] tracking-tight">
                What Our Clients Say
              </h2>
              <p className="text-sm sm:text-base text-[#525953]">
                Every project is measured by statutory planning certainty, strict contractor tender governance, and enduring spatial calm.
              </p>
            </div>

            {/* Testimonials Cards Grid */}
            <div
              data-testid="testimonials-tactile-grid"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
            >
              {content.testimonials.map((testimonial, idx) => (
                <RevealOnScroll
                  key={`${testimonial.clientName}-${idx}`}
                  delay={idx * 0.06}
                  className="flex"
                >
                  <article
                    data-testid="testimonial-tactile-card"
                    className="arch-tactile-card p-8 flex flex-col justify-between space-y-6 w-full"
                  >
                    <div className="space-y-4">
                      <Quote
                        className="w-7 h-7 text-[#63774A]"
                        aria-hidden="true"
                      />
                      <blockquote className="font-serif text-lg sm:text-xl text-[#121612] leading-relaxed">
                        &ldquo;{testimonial.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div
                      className="pt-4 border-t space-y-1"
                      style={{ borderColor }}
                    >
                      <p className="font-semibold text-sm text-[#121612]">
                        {testimonial.clientName}
                      </p>
                      <p className="text-xs text-[#525953]">
                        {testimonial.clientRole} · {testimonial.projectTitle}
                      </p>
                    </div>
                  </article>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. DEEP FOREST GREEN BOTTOM CTA BANNER */}
      <section id="enquire" className="pt-6 pb-14 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto">
          <RevealOnScroll>
            <div
              className="relative rounded-[32px] sm:rounded-[40px] overflow-hidden border border-white/10 bg-[#0B170E] px-6 sm:px-12 py-16 sm:py-20 text-center"
            >
              <div className="absolute inset-0 opacity-40">
                <ArchitecturalPlate
                  plate="home-hero-main"
                  title={config.enquiryForm.headline}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-[#0B170E]/80" />
              </div>

              <div className="relative z-10 max-w-2xl mx-auto space-y-5">
                <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-white leading-tight">
                  {config.enquiryForm.headline}
                </h2>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  {config.enquiryForm.subheading}
                </p>
                <div className="pt-2 flex justify-center">
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="px-8 py-3.5 rounded-full bg-[#7E9460] hover:bg-[#6C8250] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-2 shadow-md"
                  >
                    <span>Begin Feasibility Review</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </SiteShell>
  );
}
