'use client';

import React, { useEffect } from 'react';

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const msg = String(error?.message || '');
    const name = String(error?.name || '');
    if (
      name === 'ChunkLoadError' ||
      /Loading chunk [\w/-]+ failed/i.test(msg) ||
      /ChunkLoadError/i.test(msg)
    ) {
      try {
        const key = 'architect_chunk_recovery_ts';
        const now = Date.now();
        const last = Number(window.sessionStorage.getItem(key) || '0');
        if (now - last > 10_000) {
          window.sessionStorage.setItem(key, String(now));
          window.location.reload();
          return;
        }
      } catch {
        window.location.reload();
        return;
      }
    }
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-20 text-center bg-[#FAF9F5] text-[#141413]">
      <div className="max-w-md space-y-4 border border-[#E2DDD3] rounded-3xl bg-white p-8 shadow-xs">
        <p className="font-mono text-xs uppercase tracking-widest text-[#9E3B24]">
          Page Refresh Required
        </p>
        <h2 className="font-serif text-3xl font-semibold text-[#141413] text-center">
          Updating Studio View
        </h2>
        <p className="text-xs text-[#57554F] leading-relaxed">
          A newer version of this page asset is available. Click below to reload the view cleanly.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-medium hover:bg-[#2B2A28] transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full border border-[#E2DDD3] bg-[#FAF9F5] text-[#141413] text-xs font-medium hover:bg-[#F2EFE9] transition-colors cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      </div>
    </div>
  );
}
