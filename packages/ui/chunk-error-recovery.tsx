'use client';

import { useEffect } from 'react';

function isChunkLoadFailure(err: unknown): boolean {
  if (!err) return false;
  if (typeof err === 'object') {
    const maybeErr = err as { name?: string; message?: string };
    const name = String(maybeErr.name || '');
    const message = String(maybeErr.message || '');
    if (
      name === 'ChunkLoadError' ||
      /Loading chunk [\w/-]+ failed/i.test(message) ||
      /ChunkLoadError/i.test(message) ||
      /Failed to fetch dynamically imported module/i.test(message)
    ) {
      return true;
    }
  }
  if (typeof err === 'string') {
    return (
      /ChunkLoadError/i.test(err) ||
      /Loading chunk [\w/-]+ failed/i.test(err) ||
      /Failed to fetch dynamically imported module/i.test(err)
    );
  }
  return false;
}

export function ChunkErrorRecovery() {
  useEffect(() => {
    const attemptChunkRecovery = () => {
      try {
        const key = 'architect_chunk_recovery_ts';
        const now = Date.now();
        const last = Number(window.sessionStorage.getItem(key) || '0');
        // Guard against reload loops: only auto-reload if > 10s since last recovery
        if (now - last > 10_000) {
          window.sessionStorage.setItem(key, String(now));
          window.location.reload();
        }
      } catch {
        window.location.reload();
      }
    };

    const handleWindowError = (event: ErrorEvent) => {
      if (
        isChunkLoadFailure(event.error) ||
        isChunkLoadFailure(event.message)
      ) {
        event.preventDefault();
        attemptChunkRecovery();
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadFailure(event.reason)) {
        event.preventDefault();
        attemptChunkRecovery();
      }
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener(
        'unhandledrejection',
        handleUnhandledRejection
      );
    };
  }, []);

  return null;
}

export default ChunkErrorRecovery;
