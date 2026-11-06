'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

const CONSENT_STORAGE_KEY = 'acm_cookie_consent_v1';

export interface CookieConsentState {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

export function getAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as CookieConsentState;
    return Boolean(parsed.analytics);
  } catch {
    return false;
  }
}

export function trackConsentGatedEvent(
  eventName:
    | 'form_start'
    | 'form_step'
    | 'lead_submitted'
    | 'qualified_lead'
    | 'phone_click'
    | 'email_click',
  payload?: Record<string, unknown>
): boolean {
  if (!getAnalyticsConsent()) return false;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('acm:analytics_event', {
        detail: { eventName, payload, timestamp: new Date().toISOString() },
      })
    );
  }
  return true;
}

export function CookieConsentBanner({
  brandName,
  borderColor,
  accentColor,
}: {
  brandName: string;
  borderColor: string;
  accentColor: string;
}) {
  const [consent, setConsent] = useState<CookieConsentState | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (saved) {
          setConsent(JSON.parse(saved) as CookieConsentState);
        }
      } catch {
        // Ignore storage error
      }
      setHydrated(true);
    });
  }, []);

  const handleSavePreference = (analytics: boolean) => {
    const nextState: CookieConsentState = {
      essential: true,
      analytics,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage error
    }
    setConsent(nextState);
  };

  if (!hydrated || consent !== null) {
    return null;
  }

  return (
    <aside
      aria-label="Cookie and Analytics Consent"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[780px] border bg-[#FAF9F5]/95 backdrop-blur-md px-5 py-3.5 shadow-md"
      style={{ borderColor }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start sm:items-center gap-2.5 text-[#57554F]">
          <ShieldCheck className="w-4 h-4 text-[#9E3B24] shrink-0 mt-0.5 sm:mt-0" />
          <p>
            <strong className="text-[#141413] font-medium">
              UK GDPR &amp; Consent-Gated Analytics:
            </strong>{' '}
            {brandName} uses essential security tokens (Cloudflare Turnstile) and optional, privacy-first conversion analytics. No analytics scripts run without your consent.{' '}
            <Link href="/legal#cookies" className="underline text-[#141413]">
              Cookie Policy
            </Link>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleSavePreference(false)}
            className="px-3.5 py-1.5 border bg-white text-[#141413] font-medium hover:bg-[#F2EFE9] cursor-pointer"
            style={{ borderColor }}
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleSavePreference(true)}
            className="px-4 py-1.5 text-white font-medium hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            Accept Analytics
          </button>
        </div>
      </div>
    </aside>
  );
}
