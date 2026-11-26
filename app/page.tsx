import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { headlessCmsStore } from '../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../packages/ui/site-shell';
import { ArchitecturalPlate } from '../packages/ui/architectural-plates';
import { FaqAccordion } from '../packages/ui/faq-accordion';
import { MarqueeTicker } from '../packages/ui/marquee-ticker';
import { BeforeAfterSlider } from '../packages/ui/before-after-slider';
import { HeroImageSlider } from '../packages/ui/hero-image-slider';
import {
  RevealOnScroll,
  HeroSettleEntrance,
  BidirectionalStaggerGrid,
  BidirectionalStaggerItem,
} from '../packages/ui/motion-primitives';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Shield,
  Award,
  Star,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  Building2,
  FileCheck,
  Hammer,
  Key,
} from 'lucide-react';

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
  const primaryTestimonial = content.testimonials[0];

  // Before & After Sample Data
  const beforeAfterPair = {
    id: 'transform-01',
    title: config.niche === 'loft' ? 'Victorian Mansard Transformation' : 'Georgian Townhouse Renovation',
    category: config.niche === 'loft' ? 'Mansard Loft & Kitchen' : 'Heritage Restoration',
    beforeImage: '/images/home/about/home-about-courtyard-elevation.jpg',
    afterImage: '/images/home/hero/home-hero-main-building.jpg',
    beforeAlt: 'Original existing building state before planning and structural overhaul',
    afterAlt: 'Completed luxury architectural transformation with full bespoke glazing',
  };

  // Niche-aware copy highlights
  const isLoft = config.niche === 'loft';
  const heroYears = isLoft ? '2016' : '2014';
  const experienceYears = isLoft ? '9' : '11';

  const heroSlides = isLoft
    ? [
        {
          src: '/images/home/hero/home-hero-secondary-pavilion.jpg',
          alt: 'Bespoke mansard loft extension and rear garden terrace elevation',
        },
        {
          src: '/images/home/portfolio/home-portfolio-project-02.jpg',
          alt: 'Cantilevered timber and brick side-return kitchen extension',
        },
        {
          src: '/images/home/services/home-services-interior-design.jpg',
          alt: 'Daylit open-plan interior architecture and bespoke oak joinery',
        },
        {
          src: '/images/home/hero/home-hero-main-building.jpg',
          alt: 'Evening architectural facade with full structural glazing',
        },
        {
          src: '/images/home/portfolio/home-portfolio-project-03.jpg',
          alt: 'Standing-seam zinc dormer and courtyard daylighting study',
        },
      ]
    : [
        {
          src: '/images/home/hero/home-hero-main-building.jpg',
          alt: 'Contemporary Portland stone and bronze-framed courtyard pavilion at dusk',
        },
        {
          src: '/images/home/portfolio/home-portfolio-project-01.jpg',
          alt: 'Canonbury Courtyard House sunken yorkstone garden elevation',
        },
        {
          src: '/images/home/hero/home-hero-secondary-pavilion.jpg',
          alt: 'Residential garden pavilion and limestone colonnade elevation',
        },
        {
          src: '/images/home/portfolio/home-portfolio-project-04.jpg',
          alt: 'Richmond Green Orangerie structural glass and ashlar pier link',
        },
        {
          src: '/images/home/services/home-services-architecture.jpg',
          alt: 'Exposed Douglas fir ceiling and bronze-mullioned living space',
        },
      ];

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* ====================================================================
          1. HERO SECTION (Deep Forest Green #1E3832 with Settle & 5-Image Slider)
          ==================================================================== */}
      <section className="bg-[#1E3832] text-white pt-10 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1360px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <HeroSettleEntrance delay={0.02} className="lg:col-span-6 space-y-6">
              {/* Kicker with warm gold line */}
              <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
                <span>SINCE {heroYears}</span>
              </div>

              {/* Headline with Dual Typography: Bold Sans + Italic Gold Serif */}
              <h1
                className="font-sans font-bold text-4xl sm:text-5xl lg:text-[3.85rem] tracking-tight leading-[1.08] text-white"
                style={{ textWrap: 'balance' }}
              >
                Experience{' '}
                <span className="font-serif italic font-normal text-[#E2A03F]">
                  {isLoft ? 'Bespoke Loft Luxury' : 'Modern Luxury'}
                </span>{' '}
                in {isLoft ? 'London Engineering' : 'Architecture'}
              </h1>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                {content.hero.subheadline}
              </p>

              {/* Get Started Button */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href={withClientParam('/contact', clientId)}
                  className="px-8 py-3.5 rounded-full bg-[#E2A03F] hover:bg-[#DCA035] text-[#141413] text-sm font-bold inline-flex items-center gap-2.5 transition-all shadow-md group"
                >
                  <span>Get Started</span>
                  <div className="w-6 h-6 rounded-full bg-[#1E3832] text-white flex items-center justify-center transition-transform group-hover:translate-x-1">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>

                <Link
                  href={withClientParam('/projects', clientId)}
                  className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-medium border border-white/20 transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Portfolio</span>
                  <ArrowUpRight className="w-4 h-4 text-[#E2A03F]" />
                </Link>
              </div>
            </HeroSettleEntrance>

            {/* Right Photo Frame: 5-Image Sliding & Crossfading Cut-Corner Showcase */}
            <HeroSettleEntrance delay={0.09} className="lg:col-span-6 relative">
              <HeroImageSlider slides={heroSlides} heroYears={heroYears} intervalMs={8000} />
            </HeroSettleEntrance>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. THREE VALUE PILLARS STRIP (Fast Staggered Bidirectional Pop-In)
          ==================================================================== */}
      <section className="bg-white py-8 border-b border-[#EBE8E1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <BidirectionalStaggerGrid
            staggerDelay={0.07}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <BidirectionalStaggerItem>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF9F5] border border-[#EBE8E1] h-full">
                <div className="w-12 h-12 rounded-full bg-[#FBF3E2] text-[#E2A03F] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#141413]">Reasonable &amp; Fixed Pricing</h3>
                  <p className="text-xs text-[#57554F]">Transparent RIBA stage fees with zero surprise overruns.</p>
                </div>
              </div>
            </BidirectionalStaggerItem>

            <BidirectionalStaggerItem>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF9F5] border border-[#EBE8E1] h-full">
                <div className="w-12 h-12 rounded-full bg-[#FBF3E2] text-[#E2A03F] flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#141413]">Timely Project Delivery</h3>
                  <p className="text-xs text-[#57554F]">Disciplined schedule milestones from concept to completion.</p>
                </div>
              </div>
            </BidirectionalStaggerItem>

            <BidirectionalStaggerItem>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF9F5] border border-[#EBE8E1] h-full">
                <div className="w-12 h-12 rounded-full bg-[#FBF3E2] text-[#E2A03F] flex items-center justify-center shrink-0">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#141413]">Chartered Professional Team</h3>
                  <p className="text-xs text-[#57554F]">Personally led by Founding Principals and Senior Architects.</p>
                </div>
              </div>
            </BidirectionalStaggerItem>
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* ====================================================================
          3. ABOUT US SECTION (Fast Sequential Reveal after Pillars)
          ==================================================================== */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Cut-Corner Experience Card */}
            <RevealOnScroll delay={0.14} direction="down" className="lg:col-span-5 relative">
              <div className="arch-cut-corner-frame aspect-[4/3] relative bg-[#FAF9F5] border-2 border-[#1E3832] p-8 flex flex-col justify-between shadow-xl">
                <div className="w-14 h-14 rounded-full bg-[#1E3832] text-[#E2A03F] flex items-center justify-center font-bold text-xl">
                  {config.niche === 'loft' ? 'K' : 'A'}
                </div>

                <div className="space-y-1">
                  <p className="font-sans font-extrabold text-7xl sm:text-8xl text-[#1E3832] tracking-tighter leading-none">
                    {experienceYears}
                  </p>
                  <p className="font-sans font-bold text-lg text-[#141413]">
                    Years of Chartered Practice
                  </p>
                  <p className="text-xs text-[#57554F]">
                    Leading luxury architectural commissions across Central &amp; Greater London.
                  </p>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right Story & Metrics */}
            <RevealOnScroll delay={0.18} direction="down" className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
                <span>ABOUT US</span>
              </div>

              <h2 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[2.65rem] text-[#141413] tracking-tight leading-tight">
                Turning{' '}
                <span className="font-serif italic font-normal text-[#E2A03F]">
                  Your Dream Home
                </span>{' '}
                into Reality
              </h2>

              <p className="text-sm sm:text-base text-[#57554F] leading-relaxed">
                {content.about.leadParagraph}
              </p>

              {/* 3 Metrics */}
              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#EBE8E1]">
                <div>
                  <p className="font-sans font-bold text-3xl sm:text-4xl text-[#1E3832]">
                    250+
                  </p>
                  <p className="text-xs text-[#57554F] font-medium pt-1">Projects Completed</p>
                </div>
                <div>
                  <p className="font-sans font-bold text-3xl sm:text-4xl text-[#1E3832]">
                    94%
                  </p>
                  <p className="text-xs text-[#57554F] font-medium pt-1">First-Time Planning</p>
                </div>
                <div>
                  <p className="font-sans font-bold text-3xl sm:text-4xl text-[#1E3832]">
                    99%
                  </p>
                  <p className="text-xs text-[#57554F] font-medium pt-1">Client Satisfaction</p>
                </div>
              </div>

              {/* Principal Signature */}
              <div className="pt-4 flex items-center justify-between border-t border-[#EBE8E1]">
                <div>
                  <p className="font-serif italic text-2xl text-[#1E3832] font-semibold">
                    {isLoft ? 'David Kensington' : 'Julian Alder & Clara Vance'}
                  </p>
                  <p className="text-xs font-mono text-[#57554F]">
                    Founding Principal Architects · ARB RIBA
                  </p>
                </div>

                <Link
                  href={withClientParam('/about', clientId)}
                  className="px-5 py-2.5 rounded-full border border-[#141413] hover:bg-[#141413] hover:text-white text-xs font-semibold transition-colors"
                >
                  Full Studio Story
                </Link>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. SERVICES SECTION (Deep Forest Green #1E3832 from New Screens)
          ==================================================================== */}
      <section className="bg-[#1E3832] text-white py-16 sm:py-24">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-12">
          {/* Header Row */}
          <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
                <span>OUR SERVICES</span>
              </div>
              <h2 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[2.65rem] text-white tracking-tight">
                Explore Our Services:{' '}
                <span className="font-serif italic font-normal text-[#E2A03F]">
                  Your Path to Success
                </span>
              </h2>
            </div>

            <Link
              href={withClientParam('/services', clientId)}
              className="px-6 py-3 rounded-full bg-[#E2A03F] hover:bg-[#DCA035] text-[#141413] text-xs font-bold inline-flex items-center gap-2 transition-all shrink-0 shadow-sm"
            >
              <span>View All Services</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>

          {/* 3 Service Cards Grid */}
          <BidirectionalStaggerGrid staggerDelay={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.services.slice(0, 3).map((service, idx) => (
              <BidirectionalStaggerItem key={service.id}>
                <article
                  className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5 hover:bg-white/10 transition-colors group h-full flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <h3 className="font-sans font-bold text-xl text-white group-hover:text-[#E2A03F] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs text-white/70 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden relative border border-white/10">
                    <Image
                      src={`/images/home/services/${idx === 0 ? 'home-services-architecture.jpg' : idx === 1 ? 'home-services-heritage-conservation.jpg' : 'home-services-interior-design.jpg'}`}
                      alt={service.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <Link
                      href={withClientParam(`/services#${service.slug}`, clientId)}
                      className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#E2A03F] text-[#141413] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                      aria-label={`View details on ${service.title}`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              </BidirectionalStaggerItem>
            ))}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* ====================================================================
          5. MARQUEE TICKER TAPE (Yellow-Gold Starburst Band)
          ==================================================================== */}
      <MarqueeTicker niche={config.niche} />

      {/* ====================================================================
          6. OUR WORK PROCESS (Survey -> Design -> Construct -> Handover)
          ==================================================================== */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-14">
          <RevealOnScroll className="text-center space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
              <span className="w-6 h-[2px] bg-[#E2A03F]" />
              <span>OUR WORK PROCESS</span>
              <span className="w-6 h-[2px] bg-[#E2A03F]" />
            </div>
            <h2 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[2.65rem] text-[#141413] tracking-tight">
              Our Work Process:{' '}
              <span className="font-serif italic font-normal text-[#E2A03F]">
                Crafting Architectural Excellence
              </span>
            </h2>
          </RevealOnScroll>

          {/* 4 Connected Process Steps */}
          <BidirectionalStaggerGrid staggerDelay={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {[
              { num: '01', title: 'Survey & Feasibility', desc: 'Detailed measured survey, 3D laser scan, and statutory council planning audit.', icon: <Building2 className="w-5 h-5" /> },
              { num: '02', title: 'Design & Consent', desc: 'Concept floor plans, spatial 3D visualization, and planning permission submission.', icon: <FileCheck className="w-5 h-5" /> },
              { num: '03', title: 'Construct & Tender', desc: 'Full building regulations pack, competitive contractor tender, and site admin.', icon: <Hammer className="w-5 h-5" /> },
              { num: '04', title: 'Final Handover', desc: 'Practical completion certificates, sign-offs, and seamless building handover.', icon: <Key className="w-5 h-5" /> },
            ].map((step) => (
              <BidirectionalStaggerItem key={step.num}>
                <div className="text-center space-y-4 p-6 rounded-3xl bg-[#FAF9F5] border border-[#EBE8E1] relative group hover:border-[#E2A03F] transition-colors h-full">
                  <div className="w-14 h-14 rounded-full bg-[#1E3832] text-[#E2A03F] flex items-center justify-center mx-auto shadow-md relative">
                    {step.icon}
                    <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#E2A03F] text-[#141413] text-[10px] font-mono font-bold flex items-center justify-center">
                      {step.num}
                    </span>
                  </div>

                  <h3 className="font-sans font-bold text-lg text-[#141413]">{step.title}</h3>
                  <p className="text-xs text-[#57554F] leading-relaxed">{step.desc}</p>
                </div>
              </BidirectionalStaggerItem>
            ))}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* ====================================================================
          7. MARQUEE TICKER TAPE
          ==================================================================== */}
      <MarqueeTicker niche={config.niche} />

      {/* ====================================================================
          8. OUR PROJECTS PORTFOLIO (Filter Pills + 2 Flagship Showcase Cards)
          ==================================================================== */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-12">
          {/* Header */}
          <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
                <span>OUR PROJECTS</span>
              </div>
              <h2 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[2.65rem] text-[#141413] tracking-tight">
                Explore{' '}
                <span className="font-serif italic font-normal text-[#E2A03F]">
                  Our Portfolio
                </span>{' '}
                of Featured Projects
              </h2>
            </div>

            <Link
              href={withClientParam('/projects', clientId)}
              className="px-6 py-3 rounded-full bg-[#E2A03F] hover:bg-[#DCA035] text-[#141413] text-xs font-bold inline-flex items-center gap-2 transition-all shrink-0 shadow-sm"
            >
              <span>View All Projects</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>

          {/* Filter Pills */}
          <RevealOnScroll delay={0.05} className="flex items-center gap-2.5 overflow-x-auto pb-2 text-xs font-medium">
            <span className="px-4 py-1.5 rounded-full bg-[#E2A03F] text-[#141413] font-bold shadow-2xs shrink-0">
              All Works
            </span>
            {['Residential', 'Heritage Conservation', 'Loft Conversions', 'Rear Extensions', 'Interior Architecture'].map((f) => (
              <Link
                key={f}
                href={withClientParam('/projects', clientId)}
                className="px-4 py-1.5 rounded-full border border-[#EBE8E1] hover:border-[#141413] text-[#57554F] hover:text-[#141413] shrink-0 transition-colors"
              >
                {f}
              </Link>
            ))}
          </RevealOnScroll>

          {/* 2 Flagship Project Cards (matching New Screens Layout) */}
          <BidirectionalStaggerGrid staggerDelay={0.08} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {publishedProjects.slice(0, 2).map((project, idx) => (
              <BidirectionalStaggerItem key={project.id}>
                <article
                  className="arch-cut-corner-frame relative aspect-[16/10] border-2 border-[#1E3832] overflow-hidden group shadow-lg"
                >
                  <Image
                    src={`/images/home/portfolio/${idx === 0 ? 'home-portfolio-project-01.jpg' : 'home-portfolio-project-02.jpg'}`}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 650px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                  {/* Bottom Overlay Content */}
                  <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
                    <div className="space-y-2 max-w-md">
                      <h3 className="font-sans font-bold text-xl sm:text-2xl text-white group-hover:text-[#E2A03F] transition-colors">
                        {project.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-mono">
                          {project.year}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-mono">
                          {project.borough}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#E2A03F] text-[#141413] text-[11px] font-bold">
                          {project.budgetBand}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={withClientParam(`/projects/${project.slug}`, clientId)}
                      className="w-12 h-12 rounded-full bg-[#1E3832] text-white flex items-center justify-center shadow-lg border border-white/20 group-hover:bg-[#E2A03F] group-hover:text-[#141413] transition-all transform group-hover:scale-110 shrink-0"
                    >
                      <ArrowUpRight className="w-5 h-5" />
                    </Link>
                  </div>
                </article>
              </BidirectionalStaggerItem>
            ))}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* ====================================================================
          9. AWARDS & RECOGNITION (4 Laurel Wreaths)
          ==================================================================== */}
      <section className="py-14 bg-[#FAF9F5] border-t border-b border-[#EBE8E1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-10">
          <RevealOnScroll className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
              <span className="w-6 h-[2px] bg-[#E2A03F]" />
              <span>OUR AWARDS</span>
              <span className="w-6 h-[2px] bg-[#E2A03F]" />
            </div>
            <h2 className="font-sans font-bold text-3xl sm:text-4xl text-[#141413] tracking-tight">
              Our{' '}
              <span className="font-serif italic font-normal text-[#E2A03F]">
                Award-Winning
              </span>{' '}
              Journey
            </h2>
          </RevealOnScroll>

          <BidirectionalStaggerGrid staggerDelay={0.065} className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { year: '2024', name: 'RIBA London Shortlist', desc: 'Excellence in Conservation' },
              { year: '2023', name: 'British Homes Award', desc: 'Best Residential Transformation' },
              { year: '2022', name: 'Architects Journal Award', desc: 'Sustainable Heritage Infill' },
              { year: '2021', name: 'Historic England Commendation', desc: 'Grade II Listed Craftsmanship' },
            ].map((award) => (
              <BidirectionalStaggerItem key={award.year}>
                <div className="p-6 rounded-2xl bg-white border border-[#EBE8E1] space-y-2 shadow-2xs h-full">
                  <div className="w-12 h-12 rounded-full bg-[#FBF3E2] text-[#E2A03F] flex items-center justify-center mx-auto">
                    <Award className="w-6 h-6" />
                  </div>
                  <p className="font-mono text-xs font-bold text-[#E2A03F]">{award.year}</p>
                  <h3 className="font-bold text-sm text-[#141413]">{award.name}</h3>
                  <p className="text-[11px] text-[#57554F]">{award.desc}</p>
                </div>
              </BidirectionalStaggerItem>
            ))}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* ====================================================================
          10. INTERACTIVE BEFORE & AFTER SECTION (Deep Forest Green #1E3832)
          ==================================================================== */}
      <section id="before-after" className="bg-[#1E3832] text-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-10">
          <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
                <span>BEFORE &amp; AFTER</span>
              </div>
              <h2 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[2.65rem] text-white tracking-tight">
                See Our{' '}
                <span className="font-serif italic font-normal text-[#E2A03F]">
                  Design Transformations
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-white/70 max-w-sm">
              Slide the handle horizontally to inspect the structural transformation before and after planning execution.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={0.07}>
            <BeforeAfterSlider pair={beforeAfterPair} />
          </RevealOnScroll>
        </div>
      </section>

      {/* ====================================================================
          11. TESTIMONIALS (What Our Clients Say About Us)
          ==================================================================== */}
      {content.testimonials.length > 0 && (
        <section className="py-16 sm:py-24 bg-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-12">
            <RevealOnScroll className="text-center space-y-2 max-w-xl mx-auto">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
                <span>TESTIMONIALS</span>
                <span className="w-6 h-[2px] bg-[#E2A03F]" />
              </div>
              <h2 className="font-sans font-bold text-3xl sm:text-4xl text-[#141413] tracking-tight">
                What{' '}
                <span className="font-serif italic font-normal text-[#E2A03F]">
                  Our Clients
                </span>{' '}
                Say About Us
              </h2>
            </RevealOnScroll>

            {/* Testimonials Carousel Card */}
            <RevealOnScroll delay={0.07}>
              <div className="max-w-4xl mx-auto arch-cut-corner-frame bg-[#FAF9F5] border-2 border-[#1E3832] p-8 sm:p-12 shadow-lg">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="w-32 h-32 rounded-2xl overflow-hidden relative shrink-0 border border-[#E5E3DC]">
                    <Image
                      src="/images/home/about/home-about-studio.jpg"
                      alt={primaryTestimonial.clientName}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-4 text-center md:text-left flex-1">
                    <div className="flex items-center justify-center md:justify-start gap-1 text-[#E2A03F]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                      <span className="text-xs font-bold text-[#141413] ml-2">5.0 / 5.0</span>
                    </div>

                    <blockquote className="font-serif italic text-lg sm:text-2xl text-[#141413] leading-relaxed">
                      &ldquo;{primaryTestimonial.quote}&rdquo;
                    </blockquote>

                    <div>
                      <p className="font-bold text-sm text-[#141413]">{primaryTestimonial.clientName}</p>
                      <p className="text-xs text-[#57554F] font-mono">
                        {primaryTestimonial.clientRole} · {primaryTestimonial.projectTitle}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>
      )}

      {/* ====================================================================
          12. CONTACT US & FREE QUOTE (Split Form & Dark Forest Card)
          ==================================================================== */}
      <section id="contact-quote" className="py-16 sm:py-24 bg-[#FAF9F5] border-t border-[#EBE8E1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Form */}
            <RevealOnScroll className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2A03F] font-semibold">
                  <span className="w-6 h-[2px] bg-[#E2A03F]" />
                  <span>CONTACT US</span>
                </div>
                <h2 className="font-sans font-bold text-3xl sm:text-4xl text-[#141413] tracking-tight">
                  Get Your{' '}
                  <span className="font-serif italic font-normal text-[#E2A03F]">
                    Free Quote Today!
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-[#57554F]">
                  Enter your project details below and an architect will review your planning constraints.
                </p>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#141413]">Your Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Eleanor Vance"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#E2A03F]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#141413]">Email *</label>
                    <input
                      type="email"
                      placeholder="e.g. eleanor@example.co.uk"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#E2A03F]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#141413]">Project Location / Postcode *</label>
                  <input
                    type="text"
                    placeholder="e.g. SW3 or Kensington"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#E2A03F]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#141413]">Brief Project Description</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your vision (rear extension, full townhouse renovation, mansard loft)..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#E2A03F]"
                  />
                </div>

                <Link
                  href={withClientParam('/contact', clientId)}
                  className="w-full py-3.5 rounded-full bg-[#E2A03F] hover:bg-[#DCA035] text-[#141413] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <span>Submit Detailed Brief (4-Step Engine)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </RevealOnScroll>

            {/* Right Dark Forest Green Studio Details Card (with Cut Corner) */}
            <RevealOnScroll delay={0.08} className="lg:col-span-5">
              <div className="arch-cut-corner-frame bg-[#1E3832] text-white p-8 sm:p-10 space-y-8 shadow-xl">
                <div className="space-y-2">
                  <h3 className="font-sans font-bold text-2xl text-white">Direct Studio Access</h3>
                  <p className="text-xs text-white/75 leading-relaxed">
                    Clients are welcomed to our studio library by appointment to inspect physical material palettes and 3D architectural models.
                  </p>
                </div>

                <div className="space-y-4 border-t border-white/15 pt-6 text-xs font-mono">
                  <div className="space-y-1">
                    <p className="text-[#E2A03F] font-bold uppercase tracking-wider text-[11px]">Address</p>
                    <p className="text-white font-sans text-sm">{config.contact.address.street}</p>
                    <p className="text-white/80">{config.contact.address.locality}, {config.contact.address.postcode}</p>
                  </div>

                  <div className="space-y-1 pt-2">
                    <p className="text-[#E2A03F] font-bold uppercase tracking-wider text-[11px]">Contact</p>
                    <p className="text-white">{config.contact.phone}</p>
                    <p className="text-white">{config.contact.email}</p>
                  </div>

                  <div className="space-y-1 pt-2">
                    <p className="text-[#E2A03F] font-bold uppercase tracking-wider text-[11px]">Opening Hours</p>
                    <p className="text-white/80">{config.contact.openingHours}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="w-full py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Request Studio Appointment</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#E2A03F]" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ====================================================================
          13. FAQ SECTION (Question? Look here.)
          ==================================================================== */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-10">
          <RevealOnScroll className="text-center space-y-2 max-w-xl mx-auto">
            <h2 className="font-sans font-bold text-3xl sm:text-4xl text-[#141413] tracking-tight">
              Question?{' '}
              <span className="font-serif italic font-normal text-[#E2A03F]">
                Look here.
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#57554F]">
              Everything you need to know about planning permissions, fees, and timelines.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={0.07}>
            <FaqAccordion
              config={config}
              faqs={content.faqs.slice(0, 5)}
              showCategoryFilter={false}
            />
          </RevealOnScroll>
        </div>
      </section>

      {/* ====================================================================
          14. FINAL MARQUEE TICKER TAPE
          ==================================================================== */}
      <MarqueeTicker niche={config.niche} />
    </SiteShell>
  );
}
