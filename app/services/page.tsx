import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { ArchitecturalPlate } from '../../packages/ui/architectural-plates';
import { RevealOnScroll, CenteredSectionHeader } from '../../packages/ui/motion-primitives';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

const SERVICE_PLATE_KEYS = [
  'home-services-architecture',
  'home-services-heritage',
  'home-services-infill',
  'home-services-interior',
];

export default async function ServicesPage({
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
          kicker={`Architectural Services · ${config.brand.name}`}
          title="Comprehensive Design, Planning & Technical Delivery"
          subtitle="Every commission is structured around clear deliverables, independent cost checks, and accountable leadership from first feasibility study to final completion certificate."
          accentColor={config.brand.colors.accent}
        />

        <div className="space-y-12">
          {content.services.map((service, idx) => {
            const plateKey = SERVICE_PLATE_KEYS[idx % SERVICE_PLATE_KEYS.length];
            return (
              <RevealOnScroll key={service.id} delay={idx * 0.06}>
                <article
                  id={service.slug}
                  className="border rounded-3xl bg-white p-8 md:p-12 space-y-10 shadow-xs"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  {/* Centred Service Heading */}
                  <div className="text-center max-w-3xl mx-auto space-y-3 border-b pb-8" style={{ borderColor: config.brand.colors.border }}>
                    <div className="flex items-center justify-center gap-3 text-xs font-mono text-[#9E3B24] uppercase tracking-wider">
                      <span>Service {service.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.typicalTimeline}</span>
                    </div>

                    <h2 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413] text-center mx-auto">
                      {service.title}
                    </h2>

                    <p className="text-sm text-[#57554F] max-w-2xl mx-auto">
                      {service.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    <div className="lg:col-span-7 space-y-6">
                      <div
                        className="aspect-[16/9] rounded-2xl border overflow-hidden bg-[#FAF9F5]"
                        style={{ borderColor: config.brand.colors.border }}
                      >
                        <ArchitecturalPlate
                          plate={plateKey}
                          title={service.title}
                          className="w-full h-full"
                        />
                      </div>

                      <p className="text-base text-[#57554F] leading-relaxed">
                        {service.description}
                      </p>

                      <div className="pt-2">
                        <Link
                          href={withClientParam('/contact', clientId)}
                          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs font-medium text-white transition-opacity hover:opacity-90"
                          style={{ backgroundColor: config.brand.colors.accent }}
                        >
                          <span>Enquire About {service.title}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>

                    <div
                      className="lg:col-span-5 border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-10 space-y-6"
                      style={{ borderColor: config.brand.colors.border }}
                    >
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#0F1D3A]">
                          Key Stage Deliverables
                        </h3>
                        <ul className="space-y-2.5 text-xs text-[#57554F]">
                          {service.deliverables.map((item, itemIdx) => (
                            <li key={itemIdx} className="flex items-start gap-2">
                              <span className="text-[#9E3B24] font-bold">·</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div
                        className="pt-4 border-t space-y-2"
                        style={{ borderColor: config.brand.colors.border }}
                      >
                        <p className="text-xs font-mono uppercase tracking-wider font-semibold text-[#0F1D3A]">
                          Typical Process Sequence
                        </p>
                        <ol className="space-y-1.5 text-xs text-[#57554F] font-mono">
                          {service.processSteps.map((step, i) => (
                            <li key={i}>
                              {i + 1}. {step}
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div
                        className="pt-4 border-t text-xs font-mono text-[#141413]"
                        style={{ borderColor: config.brand.colors.border }}
                      >
                        Guide Construction Bracket: {service.typicalBudget}
                      </div>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
