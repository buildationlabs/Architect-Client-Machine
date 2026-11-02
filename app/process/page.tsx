import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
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
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs text-[#57554F] font-mono">
            Client Journey &amp; Methodology · {config.brand.name} · CMS: {cmsEnvelope.provider}
          </p>
          <h1
            className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#141413]"
            style={{ textWrap: 'balance' }}
          >
            How we take your project from initial feasibility call to completed building.
          </h1>
          <p className="text-base text-[#57554F] leading-relaxed">
            Architectural projects succeed when design ambition, statutory planning strategy, and cost governance move in lockstep. Here is what happens at each stage.
          </p>
        </div>

        <div className="space-y-8">
          {content.process.map((stage) => (
            <div
              key={stage.stageNumber}
              className="border bg-white p-8 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="md:col-span-4 space-y-2">
                <p className="text-xs font-mono text-[#9E3B24] tabular-nums">
                  {stage.stageNumber} · {stage.subtitle}
                </p>
                <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413]">
                  {stage.title}
                </h2>
                <p className="text-xs font-mono text-[#57554F] tabular-nums">
                  Typical Duration: {stage.duration}
                </p>
              </div>

              <div className="md:col-span-8 space-y-4">
                <p className="text-sm md:text-base text-[#57554F] leading-relaxed">
                  {stage.description}
                </p>
                <div
                  className="p-4 border bg-[#FAF9F5] text-xs text-[#141413]"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <strong className="font-semibold">Stage Outcome &amp; Sign-Off: </strong>
                  {stage.clientOutcome}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          className="border bg-white p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413]">
              Ready to begin Stage 01?
            </h2>
            <p className="text-sm text-[#57554F]">
              Submit your postcode and project brief for a complimentary initial planning constraint check and director consultation.
            </p>
          </div>
          <Link
            href={withClientParam('/contact', clientId)}
            className="px-6 py-3.5 text-xs font-medium text-white flex items-center gap-2 whitespace-nowrap shrink-0"
            style={{ backgroundColor: config.brand.colors.accent }}
          >
            <span>{config.primaryCta.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
