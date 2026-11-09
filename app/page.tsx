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

  // Build a clean 6-card (3x2) portfolio grid using published commissions + flagship studio capabilities
  const portfolioCards = [
    ...publishedProjects.map((project) => ({
      id: project.id,
      href: withClientParam(`/projects/${project.slug}`, clientId),
      plate: project.heroImage.architecturalPlateSvg ?? project.slug,
      alt: project.heroImage.alt,
      badge: project.type,
      metaPrimary: project.borough,
      metaSecondary: project.size,
      metaTertiary: String(project.year),
      title: project.title,
      price: project.budgetBand,
      caption: project.location,
    })),
    ...content.services.slice(0, Math.max(0, 6 - publishedProjects.length)).map((srv, idx) => ({
      id: srv.id,
      href: withClientParam(`/services#${srv.slug}`, clientId),
      plate: SERVICE_PLATE_KEYS[idx % SERVICE_PLATE_KEYS.length],
      alt: srv.title,
      badge: 'Full Service',
      metaPrimary: config.contact.serviceAreas[idx] ?? 'London',
      metaSecondary: srv.typicalTimeline,
      metaTertiary: `Stage ${srv.number}`,
      title: srv.title,
      price: srv.typicalBudget,
      caption: 'Guide Capex',
    })),
  ].slice(0, 6);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. ROUNDED FULL-BLEED HERO WITH DOCKED WHITE 4-COLUMN FINDER CARD */}
      <section id="overview" className="pt-4 md:pt-6 pb-14 md:pb-20 px-4 sm:px-6">
        <div className="max-w-[1320px] mx-auto">
          <div
            className="relative rounded-[32px] overflow-hidden border shadow-[0_24px_60px_-20px_rgba(15,29,58,0.22)] bg-[#0F1D3A]"
            style={{ borderColor }}
          >
            {/* Full-Bleed Architectural Plate Backdrop */}
            <div className="absolute inset-0">
              <ParallaxFrame offset={16} className="w-full h-full">
                <ArchitecturalPlate
                  plate="home-hero-main"
                  title={content.hero.heroImage.alt}
                  className="w-full h-full opacity-60"
                />
              </ParallaxFrame>
              <div className="absolute inset-0 bg-gradient-to-b from-[#0F1D3A]/65 via-[#0F1D3A]/50 to-[#0F1D3A]/88" />
            </div>

            {/* Hero Inner Content + Docked White Finder Card */}
            <div className="relative z-10 px-6 sm:px-10 md:px-14 pt-12 md:pt-16 pb-8 md:pb-10 space-y-10">
              <RevealOnScroll className="max-w-3xl mx-auto text-center space-y-5">
                {/* Clean Centred Headline & Concise Subheadline */}
                <h1
                  className="font-serif font-semibold text-4xl sm:text-5xl lg:text-[3.75rem] tracking-tight leading-[1.08] text-white text-center mx-auto"
                  style={{ textWrap: 'balance' }}
                >
                  {content.hero.headline}
                </h1>

                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl mx-auto text-center">
                  {content.hero.subheadline}
                </p>
              </RevealOnScroll>

              {/* Docked White 4-Column Project Finder Card */}
              <RevealOnScroll delay={0.08}>
                <div
                  className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_20px_44px_-12px_rgba(15,29,58,0.3)] border space-y-5 text-[#141413]"
                  style={{ borderColor }}
                >
                  <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#141413] text-center sm:text-left">
                    Find the best architectural commission scope
                  </h2>

                  {/* 4-Column Parameter Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-medium text-[#57554F]">
                        Looking for
                      </label>
                      <div
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F2EC] border text-xs font-medium text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">
                          {content.services[0]?.title ?? 'Full Architectural Service'}
                        </span>
                        <Building2 className="w-3.5 h-3.5 text-[#57554F] shrink-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-medium text-[#57554F]">
                        Price / Budget
                      </label>
                      <div
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F2EC] border text-xs font-mono text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">
                          {content.services[0]?.typicalBudget ?? '£250k – £1.5m+'}
                        </span>
                        <Ruler className="w-3.5 h-3.5 text-[#57554F] shrink-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-medium text-[#57554F]">
                        Locations
                      </label>
                      <div
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F2EC] border text-xs font-mono text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">
                          {config.contact.servicePostcodes.slice(0, 4).join(', ')}
                        </span>
                        <MapPin className="w-3.5 h-3.5 text-[#57554F] shrink-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-medium text-[#57554F]">
                        Timeline &amp; Stage
                      </label>
                      <div
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F2EC] border text-xs font-mono text-[#141413] flex items-center justify-between"
                        style={{ borderColor }}
                      >
                        <span className="truncate">RIBA Stages 0–7</span>
                        <Calendar className="w-3.5 h-3.5 text-[#57554F] shrink-0" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Consultation CTA */}
                  <div className="pt-2 flex items-center justify-end">
                    <Link
                      href={withClientParam('/contact', clientId)}
                      className="px-7 py-2.5 rounded-full bg-[#141413] hover:bg-[#2B2A28] text-white text-xs font-semibold transition-all inline-flex items-center justify-center gap-2 shrink-0"
                    >
                      <span>{content.hero.primaryCtaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-COLUMN BENTO FEATURE GRID + 3. CLEAN 4-COLUMN STAT COUNTER STRIP */}
      <section id="about-studio" className="py-12 md:py-16 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto space-y-12">
          {/* Header Row */}
          <RevealOnScroll className="max-w-3xl mx-auto text-center space-y-3">
            <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#141413] tracking-tight text-center">
              {content.about.headline}
            </h2>
            <p className="text-sm sm:text-base text-[#57554F] leading-relaxed text-center">
              {content.about.leadParagraph}
            </p>
          </RevealOnScroll>

          {/* 3-Column Bento Row (matching reference layout to the letter) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left (5 cols): Large Rounded Architectural Plate + 3 Overlapping Circular Avatars Pill */}
            <RevealOnScroll className="lg:col-span-5">
              <div
                className="relative h-full min-h-[340px] rounded-[28px] overflow-hidden border bg-[#E8E4DC] group"
                style={{ borderColor }}
              >
                <ArchitecturalPlate
                  plate="home-about-studio"
                  title={`${config.brand.name} Studio`}
                  className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                <div className="absolute bottom-4 right-4 flex items-center -space-x-2 bg-white/95 backdrop-blur-xs p-1.5 rounded-full shadow-md">
                  {(
                    [
                      'home-about-courtyard',
                      'home-hero-secondary',
                      'home-services-architecture',
                    ] as const
                  ).map((thumbPlate, i) => (
                    <div
                      key={thumbPlate}
                      className="w-8 h-8 rounded-full overflow-hidden border-2 border-white bg-[#FAF9F5]"
                    >
                      <ArchitecturalPlate
                        plate={thumbPlate}
                        title={`Plate ${i + 1}`}
                        className="w-full h-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            {/* Middle (4 cols): Soft Warm Stone Card with Centred Title, Short Copy & White Pill Button */}
            <RevealOnScroll delay={0.06} className="lg:col-span-4 flex">
              <div
                className="flex-1 rounded-[28px] bg-[#F4F2EC] border p-8 flex flex-col items-center justify-center text-center space-y-4"
                style={{ borderColor }}
              >
                <span
                  className="w-10 h-10 rounded-full bg-white border flex items-center justify-center text-[#9E3B24]"
                  style={{ borderColor }}
                >
                  <Sparkles className="w-4 h-4" />
                </span>
                <h3 className="font-serif font-semibold text-2xl sm:text-3xl text-[#141413] leading-snug text-center">
                  {content.about.philosophy[0]?.title ?? 'Spatial Rigour'}
                </h3>
                <p className="text-sm text-[#57554F] leading-relaxed line-clamp-4">
                  {content.about.narrative[0]}
                </p>
                <div className="pt-1">
                  <Link
                    href={withClientParam('/about', clientId)}
                    className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-white border text-xs font-semibold text-[#141413] hover:bg-[#141413] hover:text-white transition-colors"
                    style={{ borderColor }}
                  >
                    <span>Details</span>
                  </Link>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right (3 cols): Soft Stone Card with Top Rounded Image, Fee Caption & Dark Pill CTA */}
            <RevealOnScroll delay={0.12} className="lg:col-span-3 flex">
              <div
                className="flex-1 rounded-[28px] bg-[#F4F2EC] border p-4 flex flex-col justify-between space-y-4"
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
                  <p className="text-xs text-[#57554F]">
                    Commissions from {content.services[0]?.typicalBudget ?? '£250k+'}
                  </p>
                  <Link
                    href={withClientParam('/projects', clientId)}
                    className="w-full py-2.5 px-5 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#2B2A28] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Explore Projects</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* 3. Clean 4-Column Stat Counter Strip with Vertical Dividers */}
          <RevealOnScroll delay={0.08}>
            <div
              className="py-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x"
              style={{ borderColor }}
            >
              {content.hero.metrics.map((m) => (
                <div
                  key={m.label}
                  className="py-4 sm:py-2 px-4 text-center space-y-1"
                  style={{ borderColor }}
                >
                  <p className="font-serif font-semibold text-4xl sm:text-5xl text-[#141413] tracking-tight tabular-nums">
                    {m.value}
                  </p>
                  <p className="text-xs text-[#57554F]">{m.label}</p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 4. 2-COLUMN MAP / LOCATION PIN SPLIT */}
      {spotlightProject && (
        <section id="flagship" className="py-12 md:py-16 px-4 sm:px-6 scroll-mt-20">
          <div className="max-w-[1320px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left (6 cols): Rounded Architectural Plate with Floating Location Pin Card */}
              <RevealOnScroll className="lg:col-span-6">
                <Link
                  href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                  className="block relative aspect-[16/10] rounded-[28px] overflow-hidden border bg-[#E8E4DC] group shadow-xs"
                  style={{ borderColor }}
                >
                  <ArchitecturalPlate
                    plate={
                      spotlightProject.heroImage.architecturalPlateSvg ??
                      spotlightProject.slug
                    }
                    title={spotlightProject.heroImage.alt}
                    className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>
              </RevealOnScroll>

              {/* Right (6 cols): Clean Heading, 2-Line Description & Single Dark Pill Button */}
              <RevealOnScroll delay={0.08} className="lg:col-span-6 space-y-5 text-center lg:text-left">
                <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.65rem] text-[#141413] leading-tight text-center">
                  Discover Architectural Commissions Across {spotlightProject.borough}
                </h2>
                <p className="text-sm sm:text-base text-[#57554F] leading-relaxed text-center">
                  {spotlightProject.summary}
                </p>
                <div className="pt-1 flex justify-center">
                  <Link
                    href={withClientParam(`/projects/${spotlightProject.slug}`, clientId)}
                    className="px-7 py-3 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#2B2A28] transition-all inline-flex items-center gap-2"
                  >
                    <span>Explore Commission</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </section>
      )}

      {/* 5. 3x2 ROUNDED PORTFOLIO GRID ("Explore our premier commissions") */}
      <section id="portfolio" className="py-14 md:py-20 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto space-y-10">
          {/* Header + See All Pill Button */}
          <div className="space-y-4 text-center">
            <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#141413] tracking-tight text-center">
              Explore our premier commissions
            </h2>
            <p className="text-sm sm:text-base text-[#57554F] max-w-2xl mx-auto text-center">
              Each commission offers a refined response to listed heritage, conservation context, and contemporary domestic space.
            </p>
            <div className="pt-1 flex justify-center">
              <Link
                href={withClientParam('/projects', clientId)}
                className="px-6 py-2.5 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#2B2A28] transition-colors inline-flex items-center gap-2"
              >
                <span>See All Commissions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Clean 3x2 Grid of 6 Unboxed Rounded Portfolio Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {portfolioCards.map((card, idx) => (
              <RevealOnScroll key={card.id} delay={idx * 0.05}>
                <article className="group space-y-3.5">
                  <Link
                    href={card.href}
                    className="block relative aspect-[4/3] rounded-[24px] overflow-hidden border bg-[#E8E4DC]"
                    style={{ borderColor }}
                  >
                    <ArchitecturalPlate
                      plate={card.plate}
                      title={card.alt}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </Link>

                  <div className="px-1 space-y-1.5">
                    <div className="flex items-center gap-2.5 text-xs font-mono text-[#737068]">
                      <span>{card.metaPrimary}</span>
                      <span>·</span>
                      <span>{card.metaSecondary}</span>
                      <span>·</span>
                      <span>{card.metaTertiary}</span>
                    </div>

                    <h3 className="font-serif font-semibold text-xl sm:text-2xl text-[#141413] group-hover:text-[#9E3B24] transition-colors">
                      <Link href={card.href}>{card.title}</Link>
                    </h3>

                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <span className="font-mono font-bold text-[#141413]">
                        {card.price}
                      </span>
                      <span className="text-[#737068]">{card.caption}</span>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS ACCORDION WITH INLINE PREVIEW PLATE */}
      <section id="faq" className="py-14 md:py-20 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#141413] tracking-tight text-center">
              Frequently asked questions
            </h2>
            <p className="text-sm sm:text-base text-[#57554F] text-center">
              Our chartered architects guide you through planning permissions, party wall awards, and transparent RIBA stage fees.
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

      {/* 7. "WHAT OUR CLIENTS SAY ABOUT US" — TESTIMONIALS MAPPED IN ARCH-TACTILE-CARDS */}
      {content.testimonials.length > 0 && (
        <section
          id="credentials"
          data-testid="testimonials-section"
          className="py-14 md:py-20 px-4 sm:px-6 scroll-mt-20"
        >
          <div className="max-w-[1320px] mx-auto space-y-12">
            <div className="max-w-2xl mx-auto text-center space-y-3">
              <h2 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-[2.75rem] text-[#141413] tracking-tight text-center">
                What our clients say about us
              </h2>
              <p className="text-sm sm:text-base text-[#57554F] text-center">
                Every commission is measured by planning certainty, strict tender governance, and enduring spatial quality.
              </p>
            </div>

            {primaryTestimonial && (
              <RevealOnScroll delay={0.05}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left (5 cols): Rounded Architectural Portrait / Commission Image */}
                  <div
                    className="lg:col-span-5 rounded-[28px] overflow-hidden border bg-[#0F1D3A] relative min-h-[300px]"
                    style={{ borderColor }}
                  >
                    <ArchitecturalPlate
                      plate="home-hero-secondary"
                      title={primaryTestimonial.projectTitle}
                      className="w-full h-full"
                    />
                  </div>

                  {/* Right (7 cols): Warm Stone Quote Card */}
                  <div
                    className="lg:col-span-7 rounded-[28px] border bg-[#F4F2EC] p-8 sm:p-11 flex flex-col justify-between space-y-6"
                    style={{ borderColor }}
                  >
                    <Quote
                      className="w-9 h-9"
                      style={{ color: accentColor }}
                      aria-hidden="true"
                    />

                    <blockquote className="font-serif text-lg sm:text-2xl text-[#141413] leading-relaxed">
                      &ldquo;{primaryTestimonial.quote}&rdquo;
                    </blockquote>

                    <div className="pt-2">
                      <p className="font-bold text-sm text-[#141413]">
                        {primaryTestimonial.clientName}
                      </p>
                      <p className="text-xs text-[#57554F]">
                        {primaryTestimonial.clientRole} · {primaryTestimonial.projectTitle}
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            )}

            {/* All Client Testimonials Mapped Within Styled arch-tactile-card Containers */}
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
                        className="w-7 h-7"
                        style={{ color: accentColor }}
                        aria-hidden="true"
                      />
                      <blockquote className="font-serif text-lg sm:text-xl text-[#141413] leading-relaxed">
                        &ldquo;{testimonial.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div
                      className="pt-4 border-t space-y-1"
                      style={{ borderColor }}
                    >
                      <p className="font-semibold text-sm text-[#141413]">
                        {testimonial.clientName}
                      </p>
                      <p className="text-xs text-[#57554F]">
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

      {/* 8. FULL-WIDTH ROUNDED DARK CTA BANNER */}
      <section id="enquire" className="pt-8 pb-12 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto">
          <RevealOnScroll>
            <div
              className="relative rounded-[32px] overflow-hidden border bg-[#0F1D3A] px-6 sm:px-12 py-16 sm:py-20 text-center"
              style={{ borderColor }}
            >
              <div className="absolute inset-0 opacity-45">
                <ArchitecturalPlate
                  plate="home-hero-main"
                  title={config.enquiryForm.headline}
                  className="w-full h-full"
                />
                <div className="absolute inset-0 bg-[#0F1D3A]/75" />
              </div>

              <div className="relative z-10 max-w-2xl mx-auto space-y-5">
                <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-white leading-tight text-center">
                  {config.enquiryForm.headline}
                </h2>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed text-center">
                  {config.enquiryForm.subheading}
                </p>
                <div className="pt-2 flex justify-center">
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="px-7 py-3 rounded-full bg-white text-[#141413] text-xs sm:text-sm font-semibold hover:bg-[#F4F2EC] transition-all inline-flex items-center gap-2 shadow-sm"
                  >
                    <span>Get Started</span>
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
