'use client';

import { useEffect } from 'react';

/**
 * Registers public/sw.js cleanly on supported browsers for PWA installability.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Service worker registration skipped:', err);
      }
    });
  }, []);

  return null;
}
