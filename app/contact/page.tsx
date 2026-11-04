import React from 'react';
import { loadClientDeployment } from '../../packages/config/loader';
import { SiteShell } from '../../packages/ui/site-shell';
import { EnquiryForm } from '../../packages/ui/enquiry-form';
import { RevealOnScroll, CenteredSectionHeader } from '../../packages/ui/motion-primitives';

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, isPreviewStaging } = loadClientDeployment(
    resolvedParams?.client
  );

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
    >
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-14">
        <CenteredSectionHeader
          as="h1"
          kicker={`New Commission Enquiry · ${config.brand.name}`}
          title={config.enquiryForm.headline}
          subtitle={config.enquiryForm.subheading}
          accentColor={config.brand.colors.accent}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Studio Details */}
          <RevealOnScroll className="lg:col-span-5 space-y-8">
            <div
              className="border rounded-3xl bg-white p-8 space-y-6 shadow-xs"
              style={{ borderColor: config.brand.colors.border }}
            >
              <h2 className="font-serif text-2xl font-semibold text-[#141413] text-center">
                Studio Contact &amp; Catchment
              </h2>

              <div className="space-y-1 pt-2 border-t" style={{ borderColor: config.brand.colors.border }}>
                <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                  Studio Address
                </p>
                <p className="text-sm font-medium text-[#141413]">
                  {config.contact.address.street}, {config.contact.address.locality},{' '}
                  {config.contact.address.postcode}
                </p>
              </div>

              <div
                className="pt-4 border-t space-y-1"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                  Direct Telephone &amp; Email
                </p>
                <p className="text-sm font-mono tabular-nums font-semibold text-[#141413]">
                  {config.contact.phone}
                </p>
                <p className="text-sm font-mono text-[#57554F]">{config.contact.email}</p>
                <p className="text-xs text-[#57554F] pt-1">{config.contact.openingHours}</p>
              </div>

              <div
                className="pt-4 border-t space-y-2"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="text-xs font-mono uppercase tracking-wider text-[#9E3B24]">
                  Primary London Service Boroughs
                </p>
                <p className="text-xs text-[#57554F] leading-relaxed">
                  {config.contact.serviceAreas.join(' · ')}
                </p>
                <p className="text-[11px] font-mono text-[#57554F]">
                  Postcodes: {config.contact.servicePostcodes.join(', ')}
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Column: 4-Step Config-Driven Enquiry Form */}
          <RevealOnScroll delay={0.08} className="lg:col-span-7">
            <EnquiryForm config={config} />
          </RevealOnScroll>
        </div>
      </section>
    </SiteShell>
  );
}
