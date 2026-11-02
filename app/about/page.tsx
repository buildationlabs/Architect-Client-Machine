import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { ArchitecturalPlate } from '../../packages/ui/architectural-plates';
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs text-[#57554F] font-mono">
              About the Practice · Established {config.brand.establishedYear} · CMS: {cmsEnvelope.provider}
            </p>
            <h1
              className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#141413]"
              style={{ textWrap: 'balance' }}
            >
              {content.about.headline}
            </h1>
            <p className="text-lg text-[#141413] leading-relaxed font-medium">
              {content.about.leadParagraph}
            </p>
            <div className="space-y-4 text-sm md:text-base text-[#57554F] leading-relaxed">
              {content.about.narrative.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div
              className="border bg-white overflow-hidden"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="aspect-[4/3]">
                <ArchitecturalPlate
                  plate={config.niche === 'architect' ? 'richmond' : 'fulham'}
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
          </div>
        </div>

        <div
          className="pt-16 border-t space-y-10"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2">
            <p className="text-xs text-[#57554F]">Practice Principles</p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#141413]">
              Three commitments on every commission
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.about.philosophy.map((item) => (
              <div
                key={item.title}
                className="border bg-white p-8 space-y-3"
                style={{ borderColor: config.brand.colors.border }}
              >
                <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#57554F] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="pt-16 border-t space-y-10"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2">
            <p className="text-xs text-[#57554F]">Leadership</p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#141413]">
              Principals &amp; Senior Architects
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.about.principals.map((person) => (
              <article
                key={person.name}
                className="border bg-white p-8 flex flex-col justify-between space-y-6"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="space-y-4">
                  <div
                    className="w-16 h-16 border flex items-center justify-center font-serif text-xl font-semibold bg-[#FAF9F5] text-[#141413]"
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
            ))}
          </div>
        </div>

        <div
          className="pt-16 border-t flex flex-col md:flex-row items-start md:items-center justify-between gap-8"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2">
            <h2 className="font-serif text-3xl font-semibold text-[#141413]">
              Speak directly with a Founding Principal.
            </h2>
            <p className="text-sm text-[#57554F]">
              Every initial project enquiry is reviewed by a Director rather than a sales team.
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
