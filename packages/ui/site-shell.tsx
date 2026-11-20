import React from 'react';
import Link from 'next/link';
import type { ClientConfig } from '../config/schema';
import type { CmsMetadataEnvelope } from '../cms/content-model';
import { AiChatWidget } from './ai-chat-widget';
import { CookieConsentBanner } from './cookie-consent-banner';
import { ScrollProgressBar } from './motion-primitives';
import { ChunkErrorRecovery } from './chunk-error-recovery';
import { Phone, Mail, Compass, ArrowUpRight } from 'lucide-react';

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
  const accentColor = '#E2A03F'; // Honey Gold from New Screens
  const borderColor = '#E5E3DC';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141413] antialiased">
      <ChunkErrorRecovery />
      <ScrollProgressBar accentColor={accentColor} />

      {/* 1. TOP UTILITY BAR (matching New Screens top header) */}
      <div className="bg-[#FAF9F5] border-b border-[#EBE8E1] text-xs text-[#57554F]">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between px-4 sm:px-6 py-2">
          {/* Left: Contact Info */}
          <div className="flex items-center gap-6 text-xs font-mono">
            <a
              href={`tel:${config.contact.phone}`}
              className="inline-flex items-center gap-1.5 hover:text-[#141413] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#E2A03F]" />
              <span>{config.contact.phone}</span>
            </a>
            <a
              href={`mailto:${config.contact.email}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#141413] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#E2A03F]" />
              <span>{config.contact.email}</span>
            </a>
          </div>

          {/* Right: Live Sales Niche Switcher Pill & Admin Link */}
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-1 bg-[#E2A03F] text-[#141413] px-3 py-1 rounded-full text-[11px] font-medium shadow-2xs">
              <span className="font-semibold hidden md:inline">Demo Switcher:</span>
              <Link
                href="?client=demo-architect"
                className={`px-2 py-0.5 rounded-full transition-all ${
                  activeClientId === 'demo-architect'
                    ? 'bg-[#1E3832] text-white font-semibold'
                    : 'hover:bg-white/30 text-[#141413]'
                }`}
              >
                🏛️ Architecture
              </Link>
              <Link
                href="?client=demo-loft"
                className={`px-2 py-0.5 rounded-full transition-all ${
                  activeClientId === 'demo-loft'
                    ? 'bg-[#1E3832] text-white font-semibold'
                    : 'hover:bg-white/30 text-[#141413]'
                }`}
              >
                📐 Loft &amp; Extensions
              </Link>
            </div>

            <Link
              href={withClientParam('/admin', activeClientId)}
              className="text-xs font-mono text-[#57554F] hover:text-[#141413] underline underline-offset-2 hidden sm:inline"
            >
              CRM Console →
            </Link>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION (matching Arch Studio Header in New Screens) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EBE8E1] px-4 sm:px-6 py-4">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-6">
          {/* Logo with Emblem */}
          <Link
            href={withClientParam('/', activeClientId)}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-9 h-9 rounded-full bg-[#1E3832] text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs">
              {config.niche === 'loft' ? 'K' : 'A'}
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-bold text-lg sm:text-xl text-[#141413] tracking-tight group-hover:text-[#E2A03F] transition-colors">
                {config.brand.logoText}
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57554F]"
          >
            <Link
              href={withClientParam('/', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              Home
            </Link>
            <Link
              href={withClientParam('/services', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              Services
            </Link>
            <Link
              href={withClientParam('/projects', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              Projects
            </Link>
            <Link
              href={withClientParam('/#before-after', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              Before &amp; After
            </Link>
            <Link
              href={withClientParam('/process', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              Process
            </Link>
            <Link
              href={withClientParam('/about', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              About Us
            </Link>
            <Link
              href={withClientParam('/faq', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              FAQ
            </Link>
            <Link
              href={withClientParam('/contact', activeClientId)}
              className="hover:text-[#141413] transition-colors"
            >
              Contact Us
            </Link>
          </nav>

          {/* "Get A Quote" Pill Action Button */}
          <div className="flex items-center gap-3">
            <Link
              href={withClientParam('/contact', activeClientId)}
              className="px-6 py-2.5 rounded-full bg-[#1E3832] hover:bg-[#142722] text-white text-xs font-semibold inline-flex items-center gap-2 transition-all shadow-sm shrink-0"
            >
              <span>Get A Quote</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E2A03F]" />
            </Link>
          </div>
        </div>

        {/* Mobile Horizontal Navigation Scroll */}
        <nav
          aria-label="Mobile Navigation"
          className="flex md:hidden items-center gap-4 overflow-x-auto px-2 py-2 mt-2 text-xs font-medium text-[#57554F]"
        >
          <Link href={withClientParam('/', activeClientId)} className="shrink-0 py-1">
            Home
          </Link>
          <Link href={withClientParam('/services', activeClientId)} className="shrink-0 py-1">
            Services
          </Link>
          <Link href={withClientParam('/projects', activeClientId)} className="shrink-0 py-1">
            Projects
          </Link>
          <Link href={withClientParam('/#before-after', activeClientId)} className="shrink-0 py-1">
            Before &amp; After
          </Link>
          <Link href={withClientParam('/about', activeClientId)} className="shrink-0 py-1">
            About
          </Link>
          <Link href={withClientParam('/contact', activeClientId)} className="shrink-0 py-1">
            Contact
          </Link>
        </nav>
      </header>

      {/* 3. MAIN PAGE CONTENT */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* 4. FOOTER (Deep Forest Green from New Screens) */}
      <footer className="bg-[#1E3832] text-white pt-16 pb-12">
        <div className="max-w-[1360px] mx-auto px-6 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Column 1: Brand & Bio */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#E2A03F] text-[#1E3832] flex items-center justify-center font-serif text-lg font-bold">
                  {config.niche === 'loft' ? 'K' : 'A'}
                </div>
                <span className="font-sans font-bold text-xl text-white">
                  {config.brand.name}
                </span>
              </div>
              <p className="text-sm text-white/75 leading-relaxed">
                {config.brand.tagline}
              </p>
              <p className="text-xs font-mono text-[#E2A03F]">
                {config.brand.registrationBadge}
              </p>
            </div>

            {/* Column 2: Quick Links */}
            <div className="lg:col-span-2 space-y-3 text-sm">
              <h3 className="font-bold text-white uppercase text-xs tracking-wider">Company</h3>
              <ul className="space-y-2 text-white/70">
                <li>
                  <Link href={withClientParam('/about', activeClientId)} className="hover:text-white transition-colors">
                    Our Team
                  </Link>
                </li>
                <li>
                  <Link href={withClientParam('/services', activeClientId)} className="hover:text-white transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href={withClientParam('/projects', activeClientId)} className="hover:text-white transition-colors">
                    Projects
                  </Link>
                </li>
                <li>
                  <Link href={withClientParam('/faq', activeClientId)} className="hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href={withClientParam('/contact', activeClientId)} className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact Info */}
            <div className="lg:col-span-3 space-y-3 text-sm">
              <h3 className="font-bold text-white uppercase text-xs tracking-wider">Contact</h3>
              <div className="space-y-2 text-white/70 text-xs font-mono">
                <p>{config.contact.phone}</p>
                <p>{config.contact.email}</p>
                <p className="text-white/60">
                  {config.contact.address.street}, {config.contact.address.locality},{' '}
                  {config.contact.address.postcode}
                </p>
                <p className="text-[#E2A03F] pt-1">{config.contact.openingHours}</p>
              </div>
            </div>

            {/* Column 4: Newsletter / Consultation Subscription */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-bold text-white uppercase text-xs tracking-wider">
                Direct Feasibility
              </h3>
              <p className="text-xs text-white/70">
                Request an initial planning &amp; capex assessment for your postcode.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#E2A03F]"
                />
                <Link
                  href={withClientParam('/contact', activeClientId)}
                  className="px-4 py-2.5 rounded-lg bg-[#E2A03F] hover:bg-[#DCA035] text-[#141413] text-xs font-bold shrink-0 transition-colors"
                >
                  Go
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright & Legal */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
            <p>
              Copyright © {new Date().getFullYear()} {config.brand.name}. All Rights Reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link href={withClientParam('/legal', activeClientId)} className="hover:text-white transition-colors">
                User Terms &amp; Conditions
              </Link>
              <span>|</span>
              <Link href={withClientParam('/legal#privacy', activeClientId)} className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsentBanner
        brandName={config.brand.name}
        borderColor={borderColor}
        accentColor="#E2A03F"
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
