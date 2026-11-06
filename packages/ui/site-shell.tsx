import React from 'react';
import Link from 'next/link';
import type { ClientConfig } from '../config/schema';
import type { CmsMetadataEnvelope } from '../cms/content-model';
import { AiChatWidget } from './ai-chat-widget';
import { CookieConsentBanner } from './cookie-consent-banner';
import { ScrollProgressBar } from './motion-primitives';
import { Phone, Mail, Clock, MapPin, ArrowUpRight } from 'lucide-react';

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
  activeClientId,
  children,
}: SiteShellProps) {
  const accentColor = config.brand.colors.accent;
  const borderColor = config.brand.colors.border;

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#141413] antialiased selection:bg-[#9E3B24] selection:text-white"
      style={{
        backgroundColor: config.brand.colors.canvas,
        color: config.brand.colors.ink,
      }}
    >
      <ScrollProgressBar accentColor={accentColor} />

      {/* Top Architectural Studio Contact Ribbon */}
      <div className="bg-[#0F1D3A] text-[#E6E4DD] text-sm border-b border-white/10 hidden lg:block alumni-sans tracking-wide">
        <div className="max-w-[1320px] mx-auto px-6 py-2.5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <a
              href={`tel:${config.contact.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 hover:text-white transition-colors font-mono text-xs tabular-nums"
            >
              <Phone className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>{config.contact.phone}</span>
            </a>
            <span aria-hidden="true" className="text-white/20">|</span>
            <a
              href={`mailto:${config.contact.email}`}
              className="inline-flex items-center gap-2 hover:text-white transition-colors font-mono text-xs"
            >
              <Mail className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>{config.contact.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-6 text-[#C7C4BA] text-sm">
            <span className="inline-flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>{config.contact.openingHours}</span>
            </span>
            <span aria-hidden="true" className="text-white/20">|</span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>
                {config.contact.address.street}, {config.contact.address.locality} ({config.contact.address.postcode})
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Primary Studio Navigation Header — Sculpted Tactile Capsule Bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-2 backdrop-blur-md bg-[#FAF9F5]/80">
        <div
          className="max-w-[1320px] mx-auto rounded-full border bg-[#FBF9F4]/95 px-6 py-3.5 flex items-center justify-between gap-8 shadow-[0_16px_38px_-14px_rgba(15,29,58,0.14),inset_0_1.5px_0_0_rgba(255,255,255,0.95)]"
          style={{ borderColor }}
        >
          {/* Zone 1: Brand Wordmark in Agbalumo */}
          <Link
            href={withClientParam('/', activeClientId)}
            className="agbalumo-regular font-serif text-2xl md:text-[1.75rem] tracking-tight text-[#0F1D3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {config.brand.logoText}
          </Link>

          {/* Zone 2: Clean Editorial Navigation Links in Alumni Sans */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-2 bg-[#F2EFE8]/90 px-3 py-1.5 rounded-full border border-black/5 alumni-sans text-lg font-semibold tracking-wide"
          >
            {config.nav.map((item) => (
              <Link
                key={item.href}
                href={withClientParam(item.href, activeClientId)}
                className="px-4 py-1 rounded-full text-[#4A4842] hover:text-[#141413] hover:bg-white hover:shadow-2xs transition-all whitespace-nowrap shrink-0"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Single Primary Consultation CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={withClientParam(config.primaryCta.href, activeClientId)}
              className="agbalumo-regular px-6 py-2.5 rounded-full text-xs md:text-sm text-white inline-flex items-center gap-2 transition-all duration-300 hover:scale-[1.03] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 shadow-[0_10px_24px_-6px_rgba(158,59,36,0.45),inset_0_1px_0_0_rgba(255,255,255,0.35)]"
              style={{
                backgroundColor: accentColor,
                color: config.brand.colors.accentContrast,
              }}
            >
              <span>{config.primaryCta.label}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Mobile Secondary Scrollable Nav Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="flex md:hidden items-center gap-5 overflow-x-auto px-5 py-2 mt-2 rounded-full border bg-[#FBF9F4]/95 text-base font-semibold alumni-sans shadow-xs"
          style={{ borderColor }}
        >
          {config.nav.map((item) => (
            <Link
              key={item.href}
              href={withClientParam(item.href, activeClientId)}
              className="text-[#57554F] hover:text-[#141413] whitespace-nowrap shrink-0 py-0.5"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Main Content — Completely Free of Internal CMS/Dev Banners */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Deep Architectural Navy & Terracotta Footer */}
      <footer className="bg-[#0F1D3A] text-[#E6E4DD] border-t border-white/10 mt-20">
        {/* Top Sculpted Terracotta Callout Bar */}
        <div className="max-w-[1320px] mx-auto px-6 -mt-10 relative z-10">
          <div
            className="arch-tactile-terracotta px-8 py-8 md:py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left"
            style={{ backgroundColor: accentColor }}
          >
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-white/90">
                Complimentary Initial Feasibility &amp; Planning Review
              </p>
              <h2 className="agbalumo-regular font-serif text-2xl md:text-3xl text-white">
                Planning a residential extension, heritage restoration, or bespoke build?
              </h2>
            </div>
            <Link
              href={withClientParam('/contact', activeClientId)}
              className="agbalumo-regular px-7 py-4 rounded-full bg-[#0F1D3A] text-white text-xs sm:text-sm inline-flex items-center gap-2.5 hover:bg-[#16284F] transition-all hover:scale-[1.03] whitespace-nowrap shrink-0 shadow-[0_14px_30px_-8px_rgba(9,17,36,0.5),inset_0_1px_0_0_rgba(255,255,255,0.2)]"
            >
              <span>{config.primaryCta.label}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="max-w-[1320px] mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
            {/* Column 1: Practice Identity */}
            <div className="md:col-span-5 space-y-4">
              <p className="agbalumo-regular font-serif text-2xl md:text-3xl tracking-tight text-white">
                {config.brand.name}
              </p>
              <p className="text-base text-[#C7C4BA] max-w-md leading-relaxed alumni-sans">
                {config.brand.tagline}. Established {config.brand.establishedYear}. Every commission is led personally by our Founding Principals from feasibility through contract completion.
              </p>
              <div className="pt-1 space-y-1.5 text-xs text-[#C7C4BA] font-mono">
                <p>
                  {config.contact.address.street} · {config.contact.address.locality} ·{' '}
                  {config.contact.address.postcode}
                </p>
                <p className="tabular-nums">
                  {config.contact.phone} · {config.contact.email}
                </p>
              </div>
            </div>

            {/* Column 2: Studio Navigation */}
            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Studio Navigation
              </p>
              <ul className="space-y-2.5 text-sm text-[#C7C4BA]">
                {config.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={withClientParam(item.href, activeClientId)}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={withClientParam('/contact', activeClientId)}
                    className="hover:text-white transition-colors"
                  >
                    Book a Consultation
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Service Catchment & Hours */}
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                London Boroughs &amp; Studio Hours
              </p>
              <p className="text-xs text-[#C7C4BA] font-mono">
                {config.contact.openingHours}
              </p>
              <p className="text-xs text-[#C7C4BA] leading-relaxed">
                Active Boroughs: {config.contact.serviceAreas.join(' · ')}
              </p>
              <p className="text-xs text-[#C7C4BA] font-mono">
                Catchment Postcodes: {config.contact.servicePostcodes.join(', ')}
              </p>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BA3B5]">
            <p>
              © {new Date().getFullYear()} {config.brand.name}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={withClientParam('/legal', activeClientId)}
                className="hover:text-white transition-colors"
              >
                Privacy Policy &amp; GDPR Notice
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                href={withClientParam('/legal#cookies', activeClientId)}
                className="hover:text-white transition-colors"
              >
                Cookie Preferences
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/sitemap.xml" className="hover:text-white transition-colors">
                XML Sitemap
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsentBanner
        brandName={config.brand.name}
        borderColor={borderColor}
        accentColor={accentColor}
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
