import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { ArchitecturalPlate } from '../../packages/ui/architectural-plates';
import { RevealOnScroll, CenteredSectionHeader } from '../../packages/ui/motion-primitives';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AboutPage({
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
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-20">
        <CenteredSectionHeader
          as="h1"
          kicker={`About the Practice · Established ${config.brand.establishedYear}`}
          title={content.about.headline}
          subtitle={content.about.leadParagraph}
          accentColor={config.brand.colors.accent}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <RevealOnScroll className="lg:col-span-7 space-y-5 text-sm md:text-base text-[#57554F] leading-relaxed">
            {content.about.narrative.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </RevealOnScroll>

          <RevealOnScroll delay={0.1} className="lg:col-span-5 space-y-6">
            <div
              className="border rounded-3xl bg-white overflow-hidden shadow-xs"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="aspect-[4/3]">
                <ArchitecturalPlate
                  plate="home-about-studio"
                  title={config.brand.name}
                  className="w-full h-full"
                />
              </div>
              <div className="p-6 space-y-2">
                <p className="text-xs font-semibold text-[#141413]">{config.brand.name}</p>
                <p className="text-xs text-[#57554F]">
                  {config.contact.address.street} · {config.contact.address.locality} ·{' '}
                  {config.contact.address.postcode}
                </p>
                <p className="text-xs font-mono text-[#9E3B24]">
                  {config.brand.registrationBadge}
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </div>

        <div
          className="pt-16 border-t space-y-12"
          style={{ borderColor: config.brand.colors.border }}
        >
          <CenteredSectionHeader
            kicker="Practice Principles"
            title="Three Commitments on Every Commission"
            accentColor={config.brand.colors.accent}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.about.philosophy.map((item, idx) => (
              <RevealOnScroll key={item.title} delay={idx * 0.07}>
                <div
                  className="border rounded-3xl bg-white p-8 space-y-3 h-full shadow-2xs"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#57554F] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>

        <div
          className="pt-16 border-t space-y-12"
          style={{ borderColor: config.brand.colors.border }}
        >
          <CenteredSectionHeader
            kicker="Leadership"
            title="Principals & Senior Architects"
            accentColor={config.brand.colors.accent}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.about.principals.map((person, idx) => (
              <RevealOnScroll key={person.name} delay={idx * 0.07}>
                <article
                  className="border rounded-3xl bg-white p-8 flex flex-col justify-between space-y-6 h-full shadow-2xs"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <div className="space-y-4">
                    <div
                      className="w-16 h-16 rounded-2xl border flex items-center justify-center font-serif text-xl font-semibold bg-[#0F1D3A] text-white"
                      style={{ borderColor: config.brand.colors.border }}
                    >
                      {person.name
                        .split(' ')
                        .slice(0, 2)
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                        {person.name}
                      </h3>
                      <p className="text-xs text-[#57554F]">{person.role}</p>
                      <p className="text-xs font-mono text-[#9E3B24]">{person.credentials}</p>
                    </div>
                    <p className="text-sm text-[#57554F] leading-relaxed">{person.bio}</p>
                  </div>

                  <p
                    className="pt-4 border-t text-xs text-[#141413]"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    {person.notableWork}
                  </p>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>

        <RevealOnScroll>
          <div
            className="pt-16 border-t flex flex-col items-center text-center gap-6"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-2 max-w-xl mx-auto">
              <h2 className="font-serif text-3xl font-semibold text-[#141413] text-center">
                Speak Directly with a Founding Principal
              </h2>
              <p className="text-sm text-[#57554F] text-center">
                Every initial project enquiry is reviewed by a Director rather than a sales team.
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
