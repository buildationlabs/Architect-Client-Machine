import React from 'react';
import { loadClientDeployment } from '../../packages/config/loader';
import { SiteShell } from '../../packages/ui/site-shell';

export default async function LegalPage({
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
      <section className="max-w-3xl mx-auto px-6 py-14 md:py-20 space-y-12">
        <div className="space-y-3">
          <p className="text-xs font-mono text-[#57554F]">Statutory &amp; Privacy Notices</p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#141413]">
            Privacy Policy, Cookie Notice &amp; Terms of Use
          </h1>
        </div>

        <div className="space-y-8 text-sm text-[#57554F] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              1. Data Controller &amp; Enquiry Consent (UK GDPR)
            </h2>
            <p>
              {config.brand.name} ({config.contact.address.street}, {config.contact.address.locality},{' '}
              {config.contact.address.postcode}) acts as the independent Data Controller for all project enquiries submitted through this deployment.
            </p>
            <p>
              When you submit an enquiry or save a partial brief, we record your explicit consent timestamp, project details, and contact preferences solely to evaluate architectural feasibility, verify public site planning constraints, and respond to your request.
            </p>
          </section>

          <section id="cookies" className="space-y-3 pt-6 border-t" style={{ borderColor: config.brand.colors.border }}>
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              2. Cookie Notice &amp; Campaign Attribution
            </h2>
            <p>
              Essential storage is used to preserve your multi-step enquiry form progress locally so you do not lose work if interrupted. Marketing and conversion analytics tags (GA4, Google Ads, Meta Pixel) only fire when you opt in.
            </p>
          </section>

          <section className="space-y-3 pt-6 border-t" style={{ borderColor: config.brand.colors.border }}>
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              3. Data Retention, Export &amp; Erasure Rights
            </h2>
            <p>
              You may request a full JSON/CSV export or permanent deletion of your lead record at any time by emailing{' '}
              <span className="font-mono text-[#141413]">{config.contact.email}</span>. Raw third-party enrichment payloads expire automatically after 30 days.
            </p>
          </section>
        </div>
      </section>
    </SiteShell>
  );
}
