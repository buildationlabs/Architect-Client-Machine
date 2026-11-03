import React from 'react';
import Link from 'next/link';
import type { ClientConfig } from '../config/schema';
import type { CmsMetadataEnvelope } from '../cms/content-model';
import { AiChatWidget } from './ai-chat-widget';
import { CookieConsentBanner } from './cookie-consent-banner';
import { ScrollProgressBar } from './motion-primitives';

export interface SiteShellProps {
  config: ClientConfig;
  isPreviewStaging?: boolean;
  activeClientId: string;
  cmsEnvelope?: CmsMetadataEnvelope;
  currentPath?: string;
  children: React.ReactNode;
}

export function withClientParam(href: string, clientId: string): string {
  if (clientId === 'demo-architect') return href;
  const [basePath, hashFragment] = href.split('#');
  const separator = basePath.includes('?') ? '&' : '?';
  return `${basePath}${separator}client=${clientId}${hashFragment ? `#${hashFragment}` : ''}`;
}

export function SiteShell({
  config,
  isPreviewStaging = false,
  activeClientId,
  cmsEnvelope,
  children,
}: SiteShellProps) {
  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#141413] antialiased selection:bg-[#9E3B24] selection:text-white"
      style={{
        backgroundColor: config.brand.colors.canvas,
        color: config.brand.colors.ink,
      }}
    >
      <ScrollProgressBar accentColor={config.brand.colors.accent} />

      {/* Top Bar Contract (frontend-design Section 2): Strictly 1 row, 3 zones separated by gap-8 */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md bg-[#FAF9F5]/95"
        style={{
          borderColor: config.brand.colors.border,
          backgroundColor: `${config.brand.colors.canvas}F2`,
        }}
      >
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <Link
            href={withClientParam('/', activeClientId)}
            className="font-serif text-xl md:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {config.brand.logoText}
          </Link>

          {/* Zone 2: 4-5 concise single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {config.nav.map((item) => (
              <Link
                key={item.href}
                href={withClientParam(item.href, activeClientId)}
                className="text-[#57554F] hover:text-[#141413] underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 py-1"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={withClientParam(config.primaryCta.href, activeClientId)}
              className="px-5 py-2.5 rounded-full text-xs md:text-sm font-medium text-white transition-all duration-200 hover:opacity-90 hover:scale-[1.02] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: config.brand.colors.accent,
                color: config.brand.colors.accentContrast,
              }}
            >
              {config.primaryCta.label}
            </Link>
          </div>
        </div>

        {/* Mobile Secondary Scrollable Nav Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="flex md:hidden items-center gap-6 overflow-x-auto px-6 py-2.5 border-t text-xs font-medium"
          style={{ borderColor: config.brand.colors.border }}
        >
          {config.nav.map((item) => (
            <Link
              key={item.href}
              href={withClientParam(item.href, activeClientId)}
              className="text-[#57554F] hover:text-[#141413] whitespace-nowrap shrink-0 py-1"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {/* Deployment, Niche & Headless CMS Status Bar (below header fold) */}
        <div
          className="border-b text-xs"
          style={{
            borderColor: config.brand.colors.border,
            backgroundColor: config.brand.colors.surface,
          }}
        >
          <div className="max-w-[1320px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[#57554F]">
              <span className="font-medium text-[#141413]">
                {isPreviewStaging ? 'Preview Draft (Staging)' : 'Live Deployment'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                CMS: <strong className="font-mono text-[#141413]">{cmsEnvelope?.provider ?? 'sanity.io'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Niche: {config.niche === 'architect' ? 'RIBA Architecture' : 'Loft & Extension'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex flex-wrap items-center gap-1 p-0.5 rounded-full border bg-white/70"
                style={{ borderColor: config.brand.colors.border }}
                role="group"
                aria-label="Switch Client Niche Configuration"
              >
                <Link
                  href="?client=demo-architect"
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeClientId === 'demo-architect'
                      ? 'bg-[#141413] text-white'
                      : 'text-[#57554F] hover:text-[#141413]'
                  }`}
                >
                  Architect Niche
                </Link>
                <Link
                  href="?client=demo-loft"
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeClientId === 'demo-loft'
                      ? 'bg-[#141413] text-white'
                      : 'text-[#57554F] hover:text-[#141413]'
                  }`}
                >
                  Loft Niche
                </Link>
              </div>
              <span aria-hidden="true" className="text-[#57554F]">·</span>
              <Link
                href={withClientParam('/admin/cms', activeClientId)}
                className="font-medium underline underline-offset-4 hover:opacity-80 whitespace-nowrap shrink-0"
              >
                Headless CMS Studio
              </Link>
              <span aria-hidden="true" className="text-[#57554F]">·</span>
              <Link
                href={withClientParam('/admin', activeClientId)}
                className="font-medium underline underline-offset-4 hover:opacity-80 whitespace-nowrap shrink-0"
              >
                CRM Console
              </Link>
              <span aria-hidden="true" className="text-[#57554F]">·</span>
              <Link
                href={withClientParam('/admin/console', activeClientId)}
                className="font-medium underline underline-offset-4 hover:opacity-80 whitespace-nowrap shrink-0"
              >
                Agency Console
              </Link>
            </div>
          </div>
        </div>

        {children}
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        className="border-t mt-20"
        style={{
          borderColor: config.brand.colors.border,
          backgroundColor: config.brand.colors.surface,
        }}
      >
        <div className="max-w-[1320px] mx-auto px-6 py-16">
          <div
            className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="md:col-span-5 space-y-4">
              <p className="font-serif text-2xl font-semibold tracking-tight">
                {config.brand.name}
              </p>
              <p className="text-sm text-[#57554F] max-w-md leading-relaxed">
                {config.brand.tagline}. Established {config.brand.establishedYear}.{' '}
                {config.brand.registrationBadge}.
              </p>
              <p className="text-xs text-[#57554F]">
                {config.contact.address.street} · {config.contact.address.locality} ·{' '}
                {config.contact.address.postcode}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#141413]">
                Practice &amp; CMS Navigation
              </p>
              <ul className="space-y-2 text-sm text-[#57554F]">
                {config.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={withClientParam(item.href, activeClientId)}
                      className="hover:text-[#141413] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={withClientParam('/contact', activeClientId)}
                    className="hover:text-[#141413] transition-colors"
                  >
                    Enquire / Feasibility Review
                  </Link>
                </li>
                <li>
                  <Link
                    href={withClientParam('/admin/cms', activeClientId)}
                    className="hover:text-[#141413] transition-colors"
                  >
                    Headless CMS Studio (/admin/cms)
                  </Link>
                </li>
                <li>
                  <Link
                    href={withClientParam('/admin', activeClientId)}
                    className="hover:text-[#141413] transition-colors"
                  >
                    Practice CRM Dashboard (/admin)
                  </Link>
                </li>
                <li>
                  <Link
                    href={withClientParam('/admin/console', activeClientId)}
                    className="hover:text-[#141413] transition-colors"
                  >
                    Buildation Agency Console (/admin/console)
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#141413]">
                Direct Studio Desk &amp; Catchment
              </p>
              <p className="text-sm text-[#141413] font-mono tabular-nums">
                {config.contact.phone} · {config.contact.email}
              </p>
              <p className="text-xs text-[#57554F]">{config.contact.openingHours}</p>
              <p className="text-xs text-[#57554F] leading-relaxed">
                Active Boroughs: {config.contact.serviceAreas.join(' · ')}
              </p>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57554F]">
            <p>
              © {new Date().getFullYear()} {config.brand.name}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={withClientParam('/legal', activeClientId)}
                className="hover:text-[#141413] transition-colors"
              >
                Privacy Policy &amp; GDPR Notice
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                href={withClientParam('/legal#cookies', activeClientId)}
                className="hover:text-[#141413] transition-colors"
              >
                Cookie Preferences
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/sitemap.xml" className="hover:text-[#141413] transition-colors">
                XML Sitemap
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsentBanner
        brandName={config.brand.name}
        borderColor={config.brand.colors.border}
        accentColor={config.brand.colors.accent}
      />

      {config.features.aiAssistant && (
        <AiChatWidget
          clientId={activeClientId === 'demo-loft' ? 'demo-loft' : 'demo-architect'}
          brandName={config.brand.name}
          registrationBadge={config.brand.registrationBadge}
          expectedReplyMinutes={config.contact.expectedReplyMinutes}
          servicePostcodes={config.contact.servicePostcodes}
          defaultProjectType={config.enquiryForm.projectTypes[0]?.value ?? 'full-architectural-service'}
          defaultBudgetBand={config.enquiryForm.budgetRanges[1]?.value ?? '500k-1m'}
        />
      )}
    </div>
  );
}
