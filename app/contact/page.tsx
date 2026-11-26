import React from 'react';
import { loadClientDeployment } from '../../packages/config/loader';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { PageHeaderBanner } from '../../packages/ui/page-header-banner';
import { ContactQuoteSplit } from '../../packages/ui/contact-quote-split';
import { MarqueeTicker } from '../../packages/ui/marquee-ticker';
import { RevealOnScroll } from '../../packages/ui/motion-primitives';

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
      {/* 1. Page Header Banner */}
      <PageHeaderBanner
        title="Contact Us"
        breadcrumbs={[
          { label: 'Home', href: withClientParam('/', clientId) },
          { label: 'Contact Us' },
        ]}
      />

      {/* 2. Main Contact & Studio Details Split */}
      <RevealOnScroll>
        <ContactQuoteSplit config={config} className="py-16 sm:py-24" />
      </RevealOnScroll>

      {/* 3. Marquee Ticker */}
      <MarqueeTicker niche={config.niche} />
    </SiteShell>
  );
}
