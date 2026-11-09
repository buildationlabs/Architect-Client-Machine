import React, { Suspense } from 'react';
import { AdminAuthGuard } from '../../packages/ui/admin-auth-guard';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#F3EFE6] text-[#141413] flex items-center justify-center p-6">
          <p className="text-xs font-mono uppercase tracking-widest text-[#57554F]">
            Verifying Staff Credentials…
          </p>
        </div>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
