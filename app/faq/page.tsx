import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { FaqAccordion } from '../../packages/ui/faq-accordion';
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
      <section className="max-w-[1320px] mx-auto px-6 py-14 md:py-20 space-y-14">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs text-[#57554F] font-mono">
            Frequently Asked Questions · {config.brand.name} · CMS: {cmsEnvelope.provider}
          </p>
          <h1
            className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#141413]"
            style={{ textWrap: 'balance' }}
          >
            Straightforward answers on fees, planning permissions, and build programmes.
          </h1>
          <p className="text-base text-[#57554F] leading-relaxed">
            Select a topic below or expand any question to see how we structure commissions and protect your budget.
          </p>
        </div>

        <FaqAccordion
          config={config}
          faqs={content.faqs}
          showCategoryFilter={true}
        />

        <div
          className="border bg-white p-8 md:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              Have a site-specific question?
            </h2>
            <p className="text-sm text-[#57554F]">
              Share your property postcode and brief for a complimentary initial feasibility response within {config.contact.expectedReplyMinutes} minutes.
            </p>
          </div>
          <Link
            href={withClientParam('/contact', clientId)}
            className="px-6 py-3 text-xs font-medium text-white flex items-center gap-2 whitespace-nowrap shrink-0"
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
