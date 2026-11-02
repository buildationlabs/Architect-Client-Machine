import React from 'react';
import { loadClientDeployment } from '../../packages/config/loader';
import { SiteShell } from '../../packages/ui/site-shell';
import { EnquiryForm } from '../../packages/ui/enquiry-form';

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
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Editorial Context & Direct Studio Details */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-4">
              <p className="text-xs text-[#57554F] font-mono">
                New Commission Enquiry · {config.brand.name}
              </p>
              <h1
                className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#141413]"
                style={{ textWrap: 'balance' }}
              >
                {config.enquiryForm.headline}
              </h1>
              <p className="text-sm md:text-base text-[#57554F] leading-relaxed">
                {config.enquiryForm.subheading}
              </p>
            </div>

            <div
              className="border bg-white p-6 space-y-5"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#141413]">Studio Address</p>
                <p className="text-sm text-[#57554F]">
                  {config.contact.address.street}, {config.contact.address.locality},{' '}
                  {config.contact.address.postcode}
                </p>
              </div>

              <div
                className="pt-4 border-t space-y-1"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="text-xs font-semibold text-[#141413]">Direct Telephone &amp; Email</p>
                <p className="text-sm font-mono tabular-nums text-[#141413]">
                  {config.contact.phone}
                </p>
                <p className="text-sm font-mono text-[#57554F]">{config.contact.email}</p>
                <p className="text-xs text-[#57554F] pt-1">{config.contact.openingHours}</p>
              </div>

              <div
                className="pt-4 border-t space-y-2"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="text-xs font-semibold text-[#141413]">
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
          </div>

          {/* Right Column: 4-Step Config-Driven Enquiry Form */}
          <div className="lg:col-span-7">
            <EnquiryForm config={config} />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
