'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { MarqueeTicker } from '../../packages/ui/marquee-ticker';
import { ContactQuoteSplit } from '../../packages/ui/contact-quote-split';
import { RevealOnScroll } from '../../packages/ui/motion-primitives';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { loadClientDeployment } from '../../packages/config/loader';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';

const FAQS = [
  {
    id: 'faq-1',
    question: 'What architectural services do you offer?',
    answer:
      'We provide end-to-end RIBA Stages 1–6 architectural services including site laser surveys, feasibility appraisals, 3D concept design, full planning and listed building applications, technical building regulations specifications, contractor tender management, and on-site contract administration.',
  },
  {
    id: 'faq-2',
    question: 'Can I see examples of your previous work and completed portfolio?',
    answer:
      'Yes, absolutely. We have an extensive portfolio of completed prime London townhouses, listed restorations, and contemporary loft extensions available in our portfolio gallery. We can also arrange private walk-throughs of past commissions with our clients by appointment.',
  },
  {
    id: 'faq-3',
    question: 'How do I get started with a new project?',
    answer:
      'The first step is a direct consultation with one of our founding principals. We will review your property address, council planning constraints, and design aspirations, followed by a complimentary desktop feasibility note and guide budget bracket.',
  },
  {
    id: 'faq-4',
    question: 'Do you provide consultations or initial design concepts?',
    answer:
      'Yes. Our initial feasibility consultation includes an analysis of local planning precedent, permitted development rights, and massing options. Following this, Stage 1 involves delivering 2 to 3 distinct architectural spatial layouts.',
  },
  {
    id: 'faq-5',
    question: 'Do you work within a specific budget range?',
    answer:
      'Our residential architectural commissions typically range from £150,000 for bespoke loft conversions up to £2.5M+ for comprehensive whole-house heritage refurbishments and new-build infill projects.',
  },
  {
    id: 'faq-6',
    question: 'What are your payment and pricing structures?',
    answer:
      'We bill transparently based on fixed RIBA Stage milestones. Each invoice is tied to verifiable deliverables (e.g. Planning Submission, Tender Package, On-Site Milestone Sign-off) so you never pay for unrendered work.',
  },
  {
    id: 'faq-7',
    question: 'What is your design style or philosophy?',
    answer:
      'We design quietly rigorous spaces defined by natural daylight, authentic tactile materials (timber, lime plaster, brick, and bronze), and intelligent spatial flow that respects historic context while creating effortless modern luxury.',
  },
  {
    id: 'faq-8',
    question: 'How long does planning permission usually take in London?',
    answer:
      'Standard statutory planning applications take 8 weeks from validation by the local council. For complex listed buildings or conservation areas, our 94% first-time approval rate is achieved by engaging conservation officers in constructive pre-application dialogue.',
  },
];

export default function FaqPage() {
  const [openId, setOpenId] = useState<string | null>('faq-2');
  const deployment = loadClientDeployment('demo-architect');
  const config = deployment.config;
  const clientId = deployment.clientId;

  return (
    <SiteShell config={config} activeClientId={clientId}>
      {/* 1. Page Header Banner */}
      <PageHeaderBanner
        title="FAQs"
        breadcrumbs={[
          { label: 'Home', href: withClientParam('/', clientId) },
          { label: 'FAQs' },
        ]}
      />

      {/* 2. Main FAQs Stage */}
      <section className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        {/* Section Header */}
        <RevealOnScroll className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#57554F]">
            — FAQ
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#141413]">
            Question?{' '}
            <span className="font-serif italic text-[#E2A03F] font-normal">
              Look here.
            </span>
          </h2>
        </RevealOnScroll>

        {/* Accordion List */}
        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openId === faq.id;
            return (
              <RevealOnScroll key={faq.id} delay={idx * 0.04}>
                <div
                  className={`rounded-2xl transition-all duration-300 border overflow-hidden ${
                    isOpen
                      ? 'bg-[#1E3832] text-white border-[#1E3832] shadow-lg'
                      : 'bg-[#FAF9F5] text-[#141413] border-[#E5E3DC] hover:border-[#1E3832]/30'
                  }`}
                >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-6 sm:px-8 py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span
                    className={`font-sans text-base sm:text-lg font-bold tracking-tight ${
                      isOpen ? 'text-white' : 'text-[#141413]'
                    }`}
                  >
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                      isOpen
                        ? 'bg-[#E2A03F] text-[#1E3832]'
                        : 'bg-black/5 text-[#141413] group-hover:scale-110'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 sm:px-8 pb-6 pt-1 text-xs sm:text-sm text-white/80 leading-relaxed border-t border-white/10">
                    <p>{faq.answer}</p>
                  </div>
                )}
                </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Still have questions prompt */}
        <div className="text-center pt-8 space-y-4">
          <p className="font-sans text-2xl font-bold text-[#141413]">
            Still have a{' '}
            <span className="font-serif italic text-[#E2A03F] font-normal">
              questions?
            </span>
          </p>
          <div>
            <Link
              href={withClientParam('/contact', clientId)}
              className="inline-flex items-center gap-3 px-8 py-3 rounded-full bg-[#E2A03F] text-[#141413] text-sm font-bold shadow-sm hover:brightness-105 active:scale-95 transition-all group cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-[#1E3832] text-white flex items-center justify-center group-hover:rotate-45 transition-transform">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />

      {/* 4. Split Contact / Free Quote Section */}
      <ContactQuoteSplit config={config} />

      {/* 5. Lower Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />
    </SiteShell>
  );
}
