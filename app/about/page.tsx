import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { MarqueeTicker } from '../../packages/ui/marquee-ticker';
import {
  RevealOnScroll,
  BidirectionalStaggerGrid,
  BidirectionalStaggerItem,
} from '../../packages/ui/motion-primitives';
import { ArrowUpRight, Award, Play } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const isLoft = config.niche === 'loft';

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      {/* 1. Page Header Banner */}
      <PageHeaderBanner
        title={isLoft ? 'About Kensington Loft Studio' : 'About Arch Studio'}
        breadcrumbs={[
          { label: 'Home', href: withClientParam('/', clientId) },
          { label: 'About Us' },
        ]}
      />

      {/* 2. Hero Video / Studio Showcase Frame with Asymmetric Cut-Corners */}
      <RevealOnScroll className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="relative aspect-[16/8] sm:aspect-[21/9] rounded-tl-[48px] sm:rounded-tl-[80px] rounded-br-[48px] sm:rounded-br-[80px] rounded-tr-3xl rounded-bl-3xl overflow-hidden border border-[#E5E3DC] shadow-xl bg-[#1E3832]/5">
          <Image
            src="/images/home/about/home-about-studio.jpg"
            alt="Studio Design Team Collaborating"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/90 text-[#1E3832] flex items-center justify-center shadow-2xl backdrop-blur-md cursor-pointer hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-[#1E3832] translate-x-0.5" />
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* 3. "Turning Your Dream Home into Reality" Bento Stage */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: 18 / 11 Years Experience Cut-Corner Card */}
          <RevealOnScroll delay={0.05} className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[420px] aspect-square bg-[#FAF9F5] border border-[#E5E3DC] rounded-tl-[64px] rounded-br-[64px] rounded-tr-3xl rounded-bl-3xl p-8 sm:p-12 flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden group">
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#E2A03F]/10 rounded-full blur-2xl pointer-events-none" />
              <span className="font-sans text-7xl sm:text-8xl font-black tracking-tighter text-[#1E3832]">
                {isLoft ? '09' : '18'}
              </span>
              <p className="font-sans text-xl sm:text-2xl font-bold text-[#141413] pt-2">
                Years of Experience
              </p>
              <p className="text-xs sm:text-sm text-[#57554F] pt-2 max-w-[220px]">
                {isLoft
                  ? 'Dedicated loft design, fabrication, and structural conversions across Greater London.'
                  : 'Chartered architectural leadership across Grade II listed residences and prime estates.'}
              </p>
            </div>
          </RevealOnScroll>

          {/* Right: Narrative, 3 Metrics, Signature */}
          <RevealOnScroll delay={0.1} className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
                — ABOUT US
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
                Turning{' '}
                <span className="font-serif italic text-[#E2A03F] font-normal">
                  Your Dream Home
                </span>{' '}
                into Reality
              </h2>
              <p className="text-sm sm:text-base text-[#57554F] leading-relaxed pt-2">
                Founded on principles of daylight choreography, material honesty, and planning
                precision, our team bridges imaginative design with bulletproof technical execution.
                We coordinate laser surveys, 3D structural modelling, and council consents so your
                build proceeds with complete clarity.
              </p>
            </div>

            {/* 3 Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 border-y border-[#E5E3DC] py-6 text-center sm:text-left">
              <div>
                <p className="font-sans text-3xl sm:text-4xl font-black text-[#1E3832]">
                  {isLoft ? '320+' : '250+'}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#57554F] pt-1">
                  Projects Completed
                </p>
              </div>
              <div>
                <p className="font-sans text-3xl sm:text-4xl font-black text-[#1E3832]">
                  {isLoft ? '98%' : '35+'}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#57554F] pt-1">
                  {isLoft ? 'Planning Approval' : 'Awards Gained'}
                </p>
              </div>
              <div>
                <p className="font-sans text-3xl sm:text-4xl font-black text-[#1E3832]">99%</p>
                <p className="text-xs sm:text-sm font-medium text-[#57554F] pt-1">
                  Satisfied Customers
                </p>
              </div>
            </div>

            {/* Principal Signature */}
            <div className="flex items-center gap-6 pt-2">
              <div className="font-serif italic text-3xl sm:text-4xl text-[#1E3832]">
                {isLoft ? 'Harrison Cole' : 'Julian Alder & Clara Vance'}
              </div>
              <div className="border-l border-[#E5E3DC] pl-6 text-xs text-[#57554F]">
                <p className="font-bold text-[#141413]">
                  {isLoft ? 'Harrison Cole' : 'Julian Alder'}
                </p>
                <p>{isLoft ? 'Managing Director' : 'Principal Architect · RIBA'}</p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 4. "Our Award-Winning Journey" Laurel Wreath Grid */}
      <section className="bg-[#FAF9F5] py-20 sm:py-24 border-y border-[#E5E3DC]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <RevealOnScroll className="text-center space-y-3 max-w-xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
              — OUR AWARDS
            </p>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
              Our{' '}
              <span className="font-serif italic text-[#E2A03F] font-normal">
                Award-Winning
              </span>{' '}
              Journey
            </h2>
          </RevealOnScroll>

          <BidirectionalStaggerGrid staggerDelay={0.065} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                year: '2024',
                award: 'Innovative Design Award',
                detail: 'RIBA London Regional Shortlist for sustainable heritage infill.',
              },
              {
                year: '2023',
                award: 'Design Excellence Award',
                detail: 'British Homes Awards Finalist for townhouse reconfiguration.',
              },
              {
                year: '2022',
                award: 'Design Mastery Award',
                detail: 'AJ Architecture Awards for exceptional conservation craft.',
              },
              {
                year: '2021',
                award: 'Creative Design Award',
                detail: "Don't Move, Improve! Selected London residential practice.",
              },
            ].map((item, idx) => (
              <BidirectionalStaggerItem key={idx}>
                <div
                  className="bg-white rounded-3xl p-8 border border-[#E5E3DC] flex flex-col items-center text-center space-y-4 hover:shadow-lg transition-shadow h-full"
                >
                  <div className="w-16 h-16 rounded-full bg-[#1E3832]/5 text-[#E2A03F] flex items-center justify-center">
                    <Award className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#E2A03F] uppercase tracking-wider">
                    {item.year}
                  </span>
                  <h3 className="font-sans text-lg font-bold text-[#141413]">
                    {item.award}
                  </h3>
                  <p className="text-xs text-[#57554F] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </BidirectionalStaggerItem>
            ))}
          </BidirectionalStaggerGrid>
        </div>
      </section>

      {/* 5. "Meet Our Expert Team" Arched Frames */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 space-y-16">
        <RevealOnScroll className="text-center space-y-3 max-w-xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
            — OUR TEAM
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
            Meet Our{' '}
            <span className="font-serif italic text-[#E2A03F] font-normal">
              Expert Team
            </span>
          </h2>
        </RevealOnScroll>

        <BidirectionalStaggerGrid staggerDelay={0.07} className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
          {[
            {
              name: isLoft ? 'Darlene Robertson' : 'Julian Alder',
              role: isLoft ? 'Senior Project Architect' : 'Founding Principal · RIBA',
              image: '/images/home/about/home-about-courtyard-elevation.jpg',
            },
            {
              name: isLoft ? 'Dianne Russell' : 'Clara Vance',
              role: isLoft ? 'Lead Interior Designer' : 'Design & Planning Director · ARB',
              image: '/images/home/services/home-services-interior-design.jpg',
            },
            {
              name: isLoft ? 'Devon Lane' : 'Marcus Thorne',
              role: isLoft ? 'Structural Project Lead' : 'Senior Associate · Passivhaus',
              image: '/images/home/process/home-process-design-planning.jpg',
            },
          ].map((member, idx) => (
            <BidirectionalStaggerItem key={idx}>
              <div className="space-y-4 text-center group">
                <div className="aspect-[3/4] rounded-t-[140px] rounded-b-3xl overflow-hidden relative border border-[#E5E3DC] shadow-md bg-[#FAF9F5]">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div>
                  <h3 className="font-sans text-xl font-bold text-[#141413]">
                    {member.name}
                  </h3>
                  <p className="text-xs text-[#57554F] pt-0.5">{member.role}</p>
                </div>
              </div>
            </BidirectionalStaggerItem>
          ))}
        </BidirectionalStaggerGrid>
      </section>

      {/* 6. "Our Work Process" 4 Steps */}
      <section className="bg-[#FAF9F5] py-20 sm:py-24 border-y border-[#E5E3DC]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
              — OUR WORK PROCESS
            </p>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
              Our Work Process:{' '}
              <span className="font-serif italic text-[#E2A03F] font-normal">
                Crafting Architectural Excellence
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {[
              {
                step: '01',
                title: 'Survey',
                desc: 'Laser scan measurement, structural appraisal, and local council planning feasibility.',
              },
              {
                step: '02',
                title: 'Design',
                desc: '3D spatial concept, daylight studies, material specifications, and planning submission.',
              },
              {
                step: '03',
                title: 'Construct',
                desc: 'Technical fabrication drawings, engineer sign-off, and weekly site inspection.',
              },
              {
                step: '04',
                title: 'Handover',
                desc: 'Building control certification, snag-free final sign-off, and 10-year warranty handover.',
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-8 border border-[#E5E3DC] space-y-4 text-center hover:shadow-md transition-shadow relative"
              >
                <div className="w-14 h-14 rounded-full bg-[#1E3832] text-[#E2A03F] font-sans font-black text-lg flex items-center justify-center mx-auto shadow-md">
                  {p.step}
                </div>
                <h3 className="font-sans text-xl font-bold text-[#141413]">
                  {p.title}
                </h3>
                <p className="text-xs text-[#57554F] leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />

      {/* 8. Call To Action Stage: "The Dream Project: Your Journey Begins Here!" */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center space-y-8">
        <div className="space-y-3 max-w-2xl mx-auto">
          <h2 className="font-sans text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#141413]">
            The Dream Project:{' '}
            <span className="font-serif italic text-[#E2A03F] font-normal">
              Your Journey Begins Here!
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#57554F] leading-relaxed max-w-xl mx-auto">
            Book an obligation-free feasibility review with a senior director. We will analyse your
            site constraints and guide your project forward.
          </p>
        </div>

        <div className="flex justify-center pt-4">
          <Link
            href={withClientParam('/contact', clientId)}
            className="w-28 h-28 rounded-full bg-[#1E3832] text-white flex flex-col items-center justify-center hover:scale-105 transition-transform shadow-2xl group cursor-pointer"
          >
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#E2A03F]">
              Get In Touch
            </span>
            <div className="w-8 h-8 rounded-full bg-[#E2A03F] text-[#1E3832] flex items-center justify-center mt-1 group-hover:rotate-45 transition-transform">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </section>

      {/* 9. Lower Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />
    </SiteShell>
  );
}
