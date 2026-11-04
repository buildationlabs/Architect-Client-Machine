import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { RevealOnScroll, CenteredSectionHeader } from '../../packages/ui/motion-primitives';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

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
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-16">
        <CenteredSectionHeader
          as="h1"
          kicker={`Client Journey & Methodology · ${config.brand.name}`}
          title="How We Take Your Project from Initial Feasibility Call to Completed Building"
          subtitle="Architectural projects succeed when design ambition, statutory planning strategy, and cost governance move in lockstep. Here is what happens at each stage."
          accentColor={config.brand.colors.accent}
        />

        <div className="space-y-8">
          {content.process.map((stage, idx) => (
            <RevealOnScroll key={stage.stageNumber} delay={idx * 0.06}>
              <div
                className="border rounded-3xl bg-white p-8 md:p-10 space-y-6 shadow-xs"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="text-center max-w-2xl mx-auto space-y-2 border-b pb-6" style={{ borderColor: config.brand.colors.border }}>
                  <p className="text-xs font-mono text-[#9E3B24] tabular-nums uppercase tracking-wider">
                    Stage {stage.stageNumber} · {stage.subtitle}
                  </p>
                  <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413] text-center mx-auto">
                    {stage.title}
                  </h2>
                  <p className="text-xs font-mono text-[#57554F] tabular-nums">
                    Typical Duration: {stage.duration}
                  </p>
                </div>

                <div className="max-w-3xl mx-auto space-y-4">
                  <p className="text-sm md:text-base text-[#57554F] leading-relaxed text-center">
                    {stage.description}
                  </p>
                  <div
                    className="p-4 rounded-2xl border bg-[#FAF9F5] text-xs text-[#141413] text-center"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <strong className="font-semibold text-[#0F1D3A]">Stage Outcome &amp; Sign-Off: </strong>
                    {stage.clientOutcome}
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>

        <RevealOnScroll>
          <div
            className="border rounded-3xl bg-[#0F1D3A] text-white p-8 md:p-12 flex flex-col items-center text-center space-y-6 shadow-md"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-2 max-w-xl mx-auto">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-white text-center">
                Ready to Begin Stage 01?
              </h2>
              <p className="text-sm text-[#CBD5E1] text-center">
                Submit your postcode and project brief for a complimentary initial planning constraint check and director consultation.
              </p>
            </div>
            <Link
              href={withClientParam('/contact', clientId)}
              className="px-7 py-3.5 rounded-full text-xs font-medium text-white flex items-center gap-2 whitespace-nowrap shrink-0"
              style={{ backgroundColor: config.brand.colors.accent }}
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
