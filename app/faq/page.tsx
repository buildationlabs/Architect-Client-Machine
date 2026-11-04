import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { FaqAccordion } from '../../packages/ui/faq-accordion';
import { RevealOnScroll, CenteredSectionHeader } from '../../packages/ui/motion-primitives';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function FaqPage({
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
      <section className="max-w-[1100px] mx-auto px-6 py-14 md:py-20 space-y-14">
        <CenteredSectionHeader
          as="h1"
          kicker={`Frequently Asked Questions · ${config.brand.name}`}
          title="Straightforward Answers on Fees, Planning Permissions & Build Programmes"
          subtitle="Select a topic below or expand any question to see how we structure commissions and protect your budget."
          accentColor={config.brand.colors.accent}
        />

        <RevealOnScroll>
          <div
            className="rounded-3xl border bg-white p-6 sm:p-10 shadow-xs"
            style={{ borderColor: config.brand.colors.border }}
          >
            <FaqAccordion
              config={config}
              faqs={content.faqs}
              showCategoryFilter={true}
            />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div
            className="border rounded-3xl bg-[#0F1D3A] text-white p-8 md:p-12 flex flex-col items-center text-center gap-6 shadow-md"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-2 max-w-xl mx-auto">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-white text-center">
                Have a Site-Specific Question?
              </h2>
              <p className="text-sm text-[#CBD5E1] text-center">
                Share your property postcode and brief for a complimentary initial feasibility response within {config.contact.expectedReplyMinutes} minutes.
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
