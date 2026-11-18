import React from 'react';
import Link from 'next/link';
import type { ClientConfig } from '../config/schema';
import type { CmsMetadataEnvelope } from '../cms/content-model';
import { AiChatWidget } from './ai-chat-widget';
import { CookieConsentBanner } from './cookie-consent-banner';
import { ScrollProgressBar } from './motion-primitives';
import { ChunkErrorRecovery } from './chunk-error-recovery';
import { ArrowUpRight } from 'lucide-react';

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

  const leftNav = config.nav.slice(0, 3);
  const rightNav = config.nav.slice(3);

  return (
    <div
      className="min-h-screen flex flex-col antialiased"
      style={{
        backgroundColor: config.brand.colors.canvas,
        color: config.brand.colors.ink,
      }}
    >
      <ChunkErrorRecovery />
      <ScrollProgressBar accentColor={accentColor} />

      {/* Top Live Sales Switcher Bar (Instant Cold-Call Pitch Switcher) */}
      <div className="bg-[#0E1C12] text-white text-[11px] font-mono py-1.5 px-4 border-b border-white/10 z-50">
        <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#7E9460]" />
            <span className="text-white/60">Active Platform Demo:</span>
            <span className="font-semibold text-white">{config.brand.name}</span>
            <span className="text-white/40 hidden sm:inline">
              ({config.niche === 'architect' ? 'RIBA Chartered Studio' : 'Loft & Extension Specialist'})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-white/50 text-[10px] uppercase">Niche:</span>
            <Link
              href="?client=demo-architect"
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium transition-all ${
                activeClientId === 'demo-architect'
                  ? 'bg-[#63774A] text-white font-semibold shadow-xs'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              🏛️ Architecture
            </Link>
            <Link
              href="?client=demo-loft"
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium transition-all ${
                activeClientId === 'demo-loft'
                  ? 'bg-[#63774A] text-white font-semibold shadow-xs'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              📐 Loft &amp; Build
            </Link>
            <span className="text-white/20">|</span>
            <Link
              href={withClientParam('/admin', activeClientId)}
              className="text-[#D4DDC4] hover:text-white transition-colors"
            >
              Admin Lead Engine →
            </Link>
          </div>
        </div>
      </div>

      {/* Minimalist Architectural Studio Header (matching reference layout) */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 py-4 backdrop-blur-md bg-[#FAF9F5]/90 border-b border-black/[0.05]">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-6">
          {/* Left: Brand Wordmark */}
          <Link
            href={withClientParam('/', activeClientId)}
            prefetch={false}
            className="font-serif font-semibold text-2xl sm:text-[1.7rem] tracking-tight text-[#141413] whitespace-nowrap shrink-0"
          >
            {config.brand.logoText}
          </Link>

          {/* Centre: Clean Editorial Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57554F]"
          >
            {config.nav.map((item) => (
              <Link
                key={item.href}
                href={withClientParam(item.href, activeClientId)}
                prefetch={false}
                className="hover:text-[#141413] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Clean Dark Pill CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={withClientParam(config.primaryCta.href, activeClientId)}
              prefetch={false}
              className="px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#2B2A28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 shadow-2xs"
            >
              <span>{config.primaryCta.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Mobile Scrollable Nav Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="flex md:hidden items-center gap-5 overflow-x-auto px-4 py-2 mt-3 rounded-full border bg-white/90 text-xs font-medium"
          style={{ borderColor }}
        >
          {config.nav.map((item) => (
            <Link
              key={item.href}
              href={withClientParam(item.href, activeClientId)}
              prefetch={false}
              className="text-[#57554F] hover:text-[#141413] whitespace-nowrap shrink-0 py-0.5"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Clean Minimal Light Architectural Footer (matching reference layout to the letter) */}
      <footer className="bg-[#FAF9F5] text-[#141413] pt-12 pb-10">
        <div className="max-w-[1320px] mx-auto px-6">
          {/* Top Row: Two-Tone Editorial Statement on Left + Studio Address & Contact on Right */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10">
            <div className="max-w-xl">
              <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-[2.35rem] leading-[1.15] tracking-tight text-[#141413]">
                Discover Architectural Excellence{' '}
                <span className="text-[#8C8980] font-normal">
                  with Principal Guidance
                </span>
              </h2>
            </div>

            <div className="space-y-1 text-xs sm:text-sm text-[#57554F] md:text-right font-mono">
              <p className="text-[#141413] font-sans font-medium">
                {config.contact.address.street}, {config.contact.address.locality}{' '}
                {config.contact.address.postcode}
              </p>
              <p className="tabular-nums">
                {config.contact.phone} · {config.contact.email}
              </p>
            </div>
          </div>

          {/* Middle Row: Hairline Border Bar with Left Nav, Centred Brand Wordmark, Right Nav */}
          <div
            className="py-5 border-t border-b flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#57554F]"
            style={{ borderColor }}
          >
            <div className="flex flex-wrap items-center justify-center gap-6">
              {leftNav.map((item) => (
                <Link
                  key={item.href}
                  href={withClientParam(item.href, activeClientId)}
                  prefetch={false}
                  className="hover:text-[#141413] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <Link
              href={withClientParam('/', activeClientId)}
              prefetch={false}
              className="font-serif font-semibold text-xl text-[#141413] tracking-tight"
            >
              {config.brand.logoText}
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-6">
              {rightNav.map((item) => (
                <Link
                  key={item.href}
                  href={withClientParam(item.href, activeClientId)}
                  prefetch={false}
                  className="hover:text-[#141413] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={withClientParam('/contact', activeClientId)}
                prefetch={false}
                className="hover:text-[#141413] transition-colors"
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Bottom Row: Copyright & Legal Links */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737068]">
            <p>
              © {new Date().getFullYear()} {config.brand.name}. All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={withClientParam('/legal', activeClientId)}
                prefetch={false}
                className="hover:text-[#141413] transition-colors"
              >
                Privacy Policy
              </Link>
              <span aria-hidden="true">|</span>
              <Link
                href={withClientParam('/legal#cookies', activeClientId)}
                prefetch={false}
                className="hover:text-[#141413] transition-colors"
              >
                Cookie Preferences
              </Link>
              <span aria-hidden="true">|</span>
              <Link
                href="/sitemap.xml"
                prefetch={false}
                className="hover:text-[#141413] transition-colors"
              >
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
