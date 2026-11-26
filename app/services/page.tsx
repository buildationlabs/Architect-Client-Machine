import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { MarqueeTicker } from '../../packages/ui/marquee-ticker';
import { ContactQuoteSplit } from '../../packages/ui/contact-quote-split';
import {
  RevealOnScroll,
  BidirectionalStaggerGrid,
  BidirectionalStaggerItem,
} from '../../packages/ui/motion-primitives';
import { ArrowUpRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface ServiceItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  highlighted?: boolean;
}

const ARCHITECT_SERVICES: ServiceItem[] = [
  {
    id: 'arch-design',
    title: 'Architectural Design',
    category: 'Full Commission',
    summary: 'Turnkey concept-to-handover architectural direction for luxury residences, heritage townhouses, and bespoke extensions.',
    image: '/images/home/services/home-services-architecture.jpg',
    highlighted: true,
  },
  {
    id: 'interior-design',
    title: 'Interior Design',
    category: 'Spatial Design',
    summary: 'Harmonious materiality, bespoke joinery detailing, and curated lighting schemes tailored to prime London residences.',
    image: '/images/home/services/home-services-interior-design.jpg',
  },
  {
    id: 'hospitality-design',
    title: 'Hospitality Design',
    category: 'Commercial',
    summary: 'Boutique hotel suites, member clubs, and restaurant interiors designed to leave an unforgettable impression.',
    image: '/images/home/hero/home-hero-secondary-pavilion.jpg',
  },
  {
    id: 'kitchen-design',
    title: 'Kitchen Design',
    category: 'Bespoke Fit-Out',
    summary: 'High-performance culinary sanctuaries featuring solid timber joinery, concealed extractors, and natural stone worktops.',
    image: '/images/home/about/home-about-courtyard-elevation.jpg',
  },
  {
    id: 'furniture-selection',
    title: 'Furniture Selection',
    category: 'FF&E Curation',
    summary: 'Architectural furniture procurement, tactile textile curation, and custom artisan pieces from European ateliers.',
    image: '/images/home/news/home-news-article-01.jpg',
  },
  {
    id: 'residential-design',
    title: 'Residential Design',
    category: 'Private Homes',
    summary: 'Sensitively proportioned family homes and townhouse renovations designed around natural daylight and private garden views.',
    image: '/images/home/portfolio/home-portfolio-project-01.jpg',
  },
  {
    id: 'commercial-design',
    title: 'Commercial Design',
    category: 'Workplace & Retail',
    summary: 'Inspiring contemporary studios, executive boardrooms, and creative workspaces that elevate productivity and brand presence.',
    image: '/images/home/portfolio/home-portfolio-project-02.jpg',
  },
  {
    id: '3d-rendering',
    title: '3D Rendering',
    category: 'Visualization',
    summary: 'Photorealistic architectural visualisations, sunlight orbit simulations, and VR walkthroughs for planning and client alignment.',
    image: '/images/home/portfolio/home-portfolio-project-03.jpg',
  },
  {
    id: 'space-planning',
    title: 'Space Planning',
    category: 'Masterplanning',
    summary: 'Optimised floor layouts, sightline choreography, and storage integration that maximise spatial flow and usable square footage.',
    image: '/images/home/portfolio/home-portfolio-project-04.jpg',
  },
];

const LOFT_SERVICES: ServiceItem[] = [
  {
    id: 'mansard-loft',
    title: 'Mansard Loft Conversions',
    category: 'Heritage Specialists',
    summary: 'Conservation-compliant 70-degree French mansard conversions delivering maximum head height across London period roofs.',
    image: '/images/home/services/home-services-architecture.jpg',
    highlighted: true,
  },
  {
    id: 'dormer-loft',
    title: 'Dormer Loft Conversions',
    category: 'Maximum Volume',
    summary: 'Rear box and L-shaped dormers providing spacious master bedroom suites, en-suites, and walk-in dressing rooms.',
    image: '/images/home/services/home-services-heritage-conservation.jpg',
  },
  {
    id: 'hip-to-gable',
    title: 'Hip-to-Gable Conversions',
    category: 'Semi-Detached',
    summary: 'Transforming sloping hipped roofs into vertical gables to double upper-floor living capacity.',
    image: '/images/home/services/home-services-urban-infill.jpg',
  },
  {
    id: 'rear-kitchen-extension',
    title: 'Rear Kitchen Extensions',
    category: 'Open-Plan Living',
    summary: 'Expansive Crittall-glazed rear extensions integrating open-plan kitchen, dining, and garden terraces.',
    image: '/images/home/about/home-about-courtyard-elevation.jpg',
  },
  {
    id: 'wrap-around-extension',
    title: 'Wrap-Around Extensions',
    category: 'L-Shaped Ground Floor',
    summary: 'Combining side return and rear extensions to completely transform Victorian ground floors into light-filled living hubs.',
    image: '/images/home/portfolio/home-portfolio-project-01.jpg',
  },
  {
    id: 'side-return-extension',
    title: 'Side Return Extensions',
    category: 'Period Terraces',
    summary: 'Glazed side infills reclaiming dead outdoor passageways into wide, bright kitchen and living environments.',
    image: '/images/home/portfolio/home-portfolio-project-02.jpg',
  },
  {
    id: 'structural-steel',
    title: 'Structural Steel Engineering',
    category: 'Engineering & Calcs',
    summary: 'Full structural calculations, building control approval packages, and steel frame beam fabrication.',
    image: '/images/home/process/home-process-design-planning.jpg',
  },
  {
    id: 'party-wall-consents',
    title: 'Party Wall & Planning Consents',
    category: 'Statutory Approvals',
    summary: 'Permitted development certificates, conservation area full planning, and party wall award negotiation.',
    image: '/images/home/portfolio/home-portfolio-project-03.jpg',
  },
  {
    id: 'interior-fitout',
    title: 'Interior Architectural Fit-Out',
    category: 'Turnkey Handover',
    summary: 'Complete mechanical, electrical, bespoke joinery, and bathroom fit-outs ready for immediate occupation.',
    image: '/images/home/services/home-services-interior-design.jpg',
  },
];

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const isLoft = config.niche === 'loft';
  const services = isLoft ? LOFT_SERVICES : ARCHITECT_SERVICES;

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Page Header Banner */}
      <PageHeaderBanner
        title={isLoft ? 'Loft & Extension Services' : 'Our Architectural Services'}
        breadcrumbs={[
          { label: 'Home', href: withClientParam('/', clientId) },
          { label: 'Services' },
        ]}
      />

      {/* 2. Main Services Grid Section */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        {/* Section Header */}
        <RevealOnScroll className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
            — OUR SERVICES
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
            {isLoft ? (
              <>
                Specialist Loft &amp; Build Solutions:{' '}
                <span className="font-serif italic text-[#E2A03F] font-normal">
                  Engineered for Space &amp; Value
                </span>
              </>
            ) : (
              <>
                Explore Our Services:{' '}
                <span className="font-serif italic text-[#E2A03F] font-normal">
                  Your Path to Success
                </span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#57554F] leading-relaxed">
            Every commission is structured around clear deliverables, independent cost checks,
            and accountable leadership from first feasibility to final handover.
          </p>
        </RevealOnScroll>

        {/* 3x3 Cards Grid */}
        <BidirectionalStaggerGrid staggerDelay={0.05} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((item, index) => {
            const isDarkCard = item.highlighted || index === 0;
            return (
              <BidirectionalStaggerItem key={item.id}>
                <article
                  className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-xl group border h-full ${
                    isDarkCard
                      ? 'bg-[#1E3832] text-white border-[#1E3832]'
                      : 'bg-[#FAF9F5] text-[#141413] border-[#E5E3DC] hover:border-[#1E3832]/30'
                  }`}
                >
                  {/* Header text */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-mono uppercase tracking-wider font-semibold ${
                          isDarkCard ? 'text-[#E2A03F]' : 'text-[#8C6D37]'
                        }`}
                      >
                        {item.category}
                      </span>
                      <span
                        className={`text-xs font-mono opacity-60 ${
                          isDarkCard ? 'text-white' : 'text-[#57554F]'
                        }`}
                      >
                        0{index + 1}
                      </span>
                    </div>

                    <h3
                      className={`font-sans text-2xl font-bold tracking-tight ${
                        isDarkCard ? 'text-white' : 'text-[#141413]'
                      }`}
                    >
                      {item.title}
                    </h3>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isDarkCard ? 'text-white/80' : 'text-[#57554F]'
                      }`}
                    >
                      {item.summary}
                    </p>
                  </div>

                  {/* Photo preview with circular diagonal arrow */}
                  <div className="pt-6 relative">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden relative border border-black/5 bg-black/5">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Circular Diagonal Arrow Button */}
                    <Link
                      href={withClientParam('/contact', clientId)}
                      aria-label={`Enquire about ${item.title}`}
                      className={`absolute bottom-3 right-3 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:rotate-45 ${
                        isDarkCard
                          ? 'bg-[#E2A03F] text-[#1E3832]'
                          : 'bg-[#1E3832] text-white'
                      }`}
                    >
                      <ArrowUpRight className="w-5 h-5" />
                    </Link>
                  </div>
                </article>
              </BidirectionalStaggerItem>
            );
          })}
        </BidirectionalStaggerGrid>
      </section>

      {/* 3. Infinite Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />

      {/* 4. Split Contact / Free Quote Section */}
      <ContactQuoteSplit config={config} />

      {/* 5. Lower Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />
    </SiteShell>
  );
}
