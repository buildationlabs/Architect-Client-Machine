import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { RevealOnScroll } from '../../packages/ui/motion-primitives';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

const PROCESS_STAGE_IMAGES = [
  {
    src: '/images/home/about/home-about-studio.jpg',
    alt: 'Initial site survey review and studio material feasibility board',
  },
  {
    src: '/images/home/process/home-process-design-planning.jpg',
    alt: 'Architectural 1:50 drawings paired with Portland stone and oak samples',
  },
  {
    src: '/images/home/services/home-services-heritage-conservation.jpg',
    alt: 'Statutory planning and conservation area architectural design facade',
  },
  {
    src: '/images/shared/architectural-details/shared-detail-stone-joinery.jpg',
    alt: 'Technical construction joinery detailing and contractor tender package',
  },
  {
    src: '/images/home/hero/home-hero-main-building.jpg',
    alt: 'Completed architectural residence handed over after final completion inspection',
  },
];

export default async function ProcessPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Image-Backed Header Banner (No eyebrow kicker, no 'architectural projects' subtext, refined headline) */}
      <PageHeaderBanner
        title="How We Take Your Project from Initial Feasibility Call to Completed Building"
        backgroundImage="/images/home/process/home-process-design-planning.jpg"
        titleClassName="font-sans text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white max-w-3xl mx-auto leading-snug"
      />

      {/* 2. Visual Zigzag Steps (Image & Concise Text Alternating Left / Right) */}
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-16">
        <div className="space-y-14">
          {content.process.map((stage, idx) => {
            const isEven = idx % 2 === 0;
            const visual =
              PROCESS_STAGE_IMAGES[idx % PROCESS_STAGE_IMAGES.length];

            return (
              <RevealOnScroll
                key={stage.stageNumber}
                delay={idx * 0.05}
                direction="down"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Visual Column (Alternates Left/Right Zigzag) */}
                  <div
                    className={`lg:col-span-6 ${
                      isEven ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="arch-cut-corner-frame relative aspect-[16/10] w-full overflow-hidden border border-[#E5E3DC] shadow-md bg-[#FAF9F5] group">
                      <Image
                        src={visual.src}
                        alt={visual.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 620px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#1E3832]/90 backdrop-blur-md text-white text-[11px] font-mono font-bold uppercase tracking-wider border border-white/15">
                        {stage.stageNumber}
                      </div>
                    </div>
                  </div>

                  {/* Minimal Text Column */}
                  <div
                    className={`lg:col-span-6 space-y-5 text-left ${
                      isEven ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#9E3B24] font-semibold">
                      <span>{stage.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#57554F]">{stage.duration}</span>
                    </div>

                    <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#141413] tracking-tight text-left leading-tight">
                      {stage.title}
                    </h2>

                    <div
                      className="flex items-start gap-3 p-5 rounded-2xl border bg-[#FAF9F5] text-sm text-[#141413]"
                      style={{ borderColor: config.brand.colors.border }}
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#1E3832] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#57554F] font-semibold">
                          Stage Deliverable
                        </p>
                        <p className="text-sm sm:text-base text-[#141413] leading-relaxed">
                          {stage.clientOutcome}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* 3. Image-Backed Closing Callout Banner */}
        <RevealOnScroll direction="down">
          <div
            className="relative border rounded-3xl bg-[#1E3832] text-white p-10 md:p-14 flex flex-col items-center text-center space-y-6 shadow-xl overflow-hidden"
            style={{ borderColor: config.brand.colors.border }}
          >
            <Image
              src="/images/home/hero/home-hero-secondary-pavilion.jpg"
              alt="Architectural garden pavilion background"
              fill
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#1E3832]/85 via-[#1E3832]/75 to-[#142722]/90"
            />

            <div className="relative z-10 space-y-2 max-w-xl mx-auto">
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-white text-center">
                Ready to Begin Stage 01?
              </h2>
              <p className="text-sm text-white/80 text-center">
                Share your postcode for a complimentary planning check and studio consultation.
              </p>
            </div>
            <Link
              href={withClientParam('/contact', clientId)}
              className="relative z-10 px-7 py-3.5 rounded-full text-xs font-bold text-[#141413] bg-[#E2A03F] hover:bg-[#DCA035] flex items-center gap-2 whitespace-nowrap shrink-0 transition-all shadow-md"
            >
              <span>{config.primaryCta.label}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </RevealOnScroll>
      </section>
    </SiteShell>
  );
}
