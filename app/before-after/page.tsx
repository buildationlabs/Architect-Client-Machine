import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { BeforeAfterSlider } from '../../packages/ui/before-after-slider';
import { MarqueeTicker } from '../../packages/ui/marquee-ticker';
import { ArrowUpRight, TrendingUp, Maximize2, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function BeforeAfterPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const isLoft = config.niche === 'loft';

  const transformations = [
    {
      id: 'living-extension',
      title: isLoft
        ? 'Islington Mansard Loft & Master Suite Transformation'
        : 'Canonbury Regency Living Room & Courtyard Extension',
      category: isLoft ? 'Loft Master Suite' : 'Living & Courtyard',
      borough: isLoft ? 'London Borough of Islington' : 'Islington Conservation Area',
      beforeImage: '/images/home/services/home-services-interior.jpg',
      afterImage: '/images/home/portfolio/home-portfolio-project-01.jpg',
      uplift: '+£285,000 Estimated Value Uplift',
      spaceAdded: '+52 sqm Habitable Living Area',
      timeline: '14 Weeks Build Duration',
      summary: isLoft
        ? 'Converted an uninhabitable 19th-century attic with pigeon nesting and exposed joists into an expansive master bedroom with walk-in wardrobe and ensuite.'
        : 'Transformed a cellular, gloomy lower-ground floor into a bright open-plan family living hub opening seamlessly to a sunken Portland stone garden courtyard.',
    },
    {
      id: 'kitchen-transformation',
      title: isLoft
        ? 'Kensington Wrap-Around Kitchen & Dining Extension'
        : 'Richmond Victorian Townhouse Kitchen & Pantry Renovation',
      category: isLoft ? 'Wrap-Around Kitchen' : 'Kitchen Renovation',
      borough: isLoft ? 'Royal Borough of Kensington & Chelsea' : 'Richmond Green',
      beforeImage: '/images/home/about/home-about-courtyard-elevation.jpg',
      afterImage: '/images/home/portfolio/home-portfolio-project-02.jpg',
      uplift: '+32% Capital Growth Recorded',
      spaceAdded: '+38 sqm Glazed Infill',
      timeline: '12 Weeks Build Duration',
      summary: isLoft
        ? 'Reclaimed an unloved side passage with structural steel box framing and frameless structural glass rooflights, flooding the rear kitchen with zenithal daylight.'
        : 'Replaced an unsympathetic 1980s conservatory with handcrafted sage-green cabinetry, concealed extraction, and seamless terrace threshold transitions.',
    },
    {
      id: 'loft-bedroom-suite',
      title: isLoft
        ? 'Hampstead Hip-to-Gable Double Bedroom & Home Studio'
        : 'Bespoke Chelsea Garden Studio & Annex Conversion',
      category: isLoft ? 'Hip-to-Gable' : 'Garden Studio',
      borough: isLoft ? 'London Borough of Camden' : 'Royal Borough of Kensington',
      beforeImage: '/images/home/process/home-process-design-planning.jpg',
      afterImage: '/images/home/portfolio/home-portfolio-project-03.jpg',
      uplift: '+£340,000 Equity Created',
      spaceAdded: '+45 sqm Luxury Suite',
      timeline: '16 Weeks Build Duration',
      summary:
        'Engineered custom structural steel ridge supports allowing full 2.4m head height, concealed ducted air conditioning, and integrated acoustic soundproofing.',
    },
  ];

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Page Header Banner */}
      <PageHeaderBanner
        title={isLoft ? 'Loft Transformations: Before & After' : 'Before and After'}
        breadcrumbs={[
          { label: 'Home', href: withClientParam('/', clientId) },
          { label: 'Before and After' },
        ]}
      />

      {/* 2. Headline & Introduction */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-20">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
            — BEFORE &amp; AFTER
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
            See Our{' '}
            <span className="font-serif italic text-[#E2A03F] font-normal">
              Design Transformations
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#57554F] leading-relaxed">
            Drag the interactive slider handle left and right to inspect the before-and-after
            progression of our completed commissions across London.
          </p>
        </div>

        {/* 3. Transformations List with Interactive Sliders */}
        <div className="space-y-24">
          {transformations.map((item, index) => (
            <div
              key={item.id}
              className="space-y-8 p-6 sm:p-10 rounded-3xl bg-[#FAF9F5] border border-[#E5E3DC] shadow-sm"
            >
              {/* Header Info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E3DC] pb-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#E2A03F]">
                    Case Study 0{index + 1} · {item.borough}
                  </span>
                  <h3 className="font-sans text-2xl sm:text-3xl font-bold text-[#141413] pt-1">
                    {item.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-semibold hover:bg-[#1E3832]/90 transition-colors"
                  >
                    <span>Request Similar Plan</span>
                    <ArrowUpRight className="w-4 h-4 text-[#E2A03F]" />
                  </Link>
                </div>
              </div>

              {/* Cut-Corner Asymmetric Interactive Slider Frame */}
              <div className="rounded-tl-[40px] sm:rounded-tl-[64px] rounded-br-[40px] sm:rounded-br-[64px] rounded-tr-2xl rounded-bl-2xl overflow-hidden border border-[#E5E3DC] shadow-lg">
                <BeforeAfterSlider
                  pair={{
                    id: item.id,
                    title: item.title,
                    category: item.category,
                    beforeImage: item.beforeImage,
                    afterImage: item.afterImage,
                  }}
                />
              </div>

              {/* Transformation Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#1E3832]/5 text-[#E2A03F] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-mono text-[#57554F]">Financial Growth</p>
                    <p className="font-sans font-bold text-sm text-[#141413]">{item.uplift}</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#1E3832]/5 text-[#E2A03F] flex items-center justify-center shrink-0">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-mono text-[#57554F]">Spatial Gain</p>
                    <p className="font-sans font-bold text-sm text-[#141413]">{item.spaceAdded}</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#1E3832]/5 text-[#E2A03F] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-mono text-[#57554F]">Delivery Speed</p>
                    <p className="font-sans font-bold text-sm text-[#141413]">{item.timeline}</p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-[#57554F] leading-relaxed max-w-4xl pt-2">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />

      {/* 5. Consultation Bottom CTA */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
        <h3 className="font-sans text-3xl sm:text-4xl font-bold text-[#141413]">
          Ready to Plan Your Property Transformation?
        </h3>
        <p className="text-sm text-[#57554F] max-w-lg mx-auto">
          Contact our team today to arrange a site feasibility survey and 3D architectural options appraisal.
        </p>
        <div>
          <Link
            href={withClientParam('/contact', clientId)}
            className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#E2A03F] text-[#141413] text-sm font-bold shadow-md hover:brightness-105 active:scale-95 transition-all"
          >
            <span>Book Your Consultation</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
