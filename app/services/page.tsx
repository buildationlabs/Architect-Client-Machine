import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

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
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs text-[#57554F] font-mono">
            Architectural Services · {config.brand.name} · CMS: {cmsEnvelope.provider}
          </p>
          <h1
            className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#141413]"
            style={{ textWrap: 'balance' }}
          >
            Comprehensive design, planning, and technical delivery tailored to your property.
          </h1>
          <p className="text-base text-[#57554F] leading-relaxed">
            Every commission is structured around clear deliverables, independent cost checks, and accountable leadership from first feasibility study to final completion certificate.
          </p>
        </div>

        <div className="space-y-12">
          {content.services.map((service) => (
            <article
              key={service.id}
              id={service.slug}
              className="border bg-white p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3 text-xs font-mono text-[#57554F]">
                  <span>Service {service.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{service.typicalTimeline}</span>
                </div>

                <h2 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
                  {service.title}
                </h2>

                <p className="text-base text-[#57554F] leading-relaxed">
                  {service.description}
                </p>

                <div className="pt-4">
                  <Link
                    href={withClientParam('/contact', clientId)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium text-white transition-opacity hover:opacity-90"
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
                  <h3 className="text-xs font-semibold text-[#141413]">
                    Key Stage Deliverables
                  </h3>
                  <ul className="space-y-2.5 text-xs text-[#57554F]">
                    {service.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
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
                  <p className="text-xs font-semibold text-[#141413]">Typical Process Sequence</p>
                  <ol className="space-y-1 text-xs text-[#57554F] font-mono">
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
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
