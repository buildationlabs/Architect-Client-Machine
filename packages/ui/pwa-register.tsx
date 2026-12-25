'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Download, Share, X } from 'lucide-react';
import { isRadarPwaMode } from '../config/console-mode';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_STORAGE_KEY = 'acm_pwa_install_dismissed_v1';

/**
 * Registers public/sw.js cleanly on supported browsers and surfaces a
 * non-intrusive mobile install prompt (Android beforeinstallprompt / iOS A2HS)
 * inside the Planning Radar / Admin mobile workspace.
 */
export function PwaRegister() {
  const pathname = usePathname() || '/';
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch((err) => {
          if (process.env.NODE_ENV === 'development') {
            console.warn('Service worker registration skipped:', err);
          }
        });
    }

    // Skip banner if already installed as standalone app or previously dismissed
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    try {
      if (window.localStorage.getItem(DISMISS_STORAGE_KEY) === '1') return;
    } catch {
      // Ignore storage errors
    }
    setDismissed(false);

    const ua = window.navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    if (isIos) {
      setShowIosTip(true);
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setShowIosTip(false);
      setDismissed(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const isRadarWorkspace = isRadarPwaMode() || pathname.startsWith('/admin');
  if (!isRadarWorkspace || dismissed || (!deferredPrompt && !showIosTip)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch {
      // Ignore cancellation errors
    } finally {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="lg:hidden fixed bottom-[70px] left-3 right-3 z-40">
      <div className="bg-[#1E3832] text-white rounded-2xl px-3.5 py-2.5 shadow-lg border border-[#2A4D45] flex items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          {deferredPrompt ? (
            <p className="text-[11px] font-medium leading-snug">
              <strong className="text-[#E2A03F]">Install Radar App</strong> for instant access beside WhatsApp
            </p>
          ) : (
            <p className="text-[11px] font-medium leading-snug flex items-center gap-1.5 flex-wrap">
              <span>Install on iPhone: tap</span>
              <Share className="w-3.5 h-3.5 text-[#E2A03F] inline shrink-0" />
              <span>then <strong>&ldquo;Add to Home Screen&rdquo;</strong></span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="px-3 py-1.5 rounded-xl bg-[#E2A03F] text-[#141413] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install tip"
            className="p-1.5 rounded-lg text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
