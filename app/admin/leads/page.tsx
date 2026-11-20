import React from 'react';
import AdminPage from '../page';
import { BricklineLeadPipeline } from '../../../packages/ui/brickline-lead-pipeline';
import Link from 'next/link';
import { ArrowLeft, LayoutGrid, SlidersHorizontal } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsRoute({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
    autostart?: string;
    view?: string; // 'pipeline' | 'classic'
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const clientId =
    resolvedParams?.client === 'demo-loft' ? 'demo-loft' : 'demo-architect';
  const isClassicView = resolvedParams?.view === 'classic';

  if (isClassicView) {
    return (
      <div className="space-y-4">
        <div className="bg-[#FAF9F5] px-6 py-3 border-b border-[#E5E3DC] flex items-center justify-between">
          <Link
            href={`/admin/leads?client=${clientId}`}
            className="text-xs font-bold text-[#1E3832] flex items-center gap-1.5 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Switch to Brickline Lead Pipeline View
          </Link>
        </div>
        <AdminPage
          searchParams={Promise.resolve({
            ...resolvedParams,
            tab: 'leads',
          })}
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="bg-[#FAF9F5] px-6 py-2.5 border-b border-[#E5E3DC] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
            Brickline CRM • Live Pipeline Feed
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/opportunities?client=${clientId}`}
            className="text-xs font-semibold text-[#57554F] hover:text-[#141413] flex items-center gap-1"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Listings Management</span>
          </Link>
          <span className="text-[#E5E3DC]">|</span>
          <Link
            href={`/admin/leads?client=${clientId}&view=classic`}
            className="text-xs font-semibold text-[#57554F] hover:text-[#141413] flex items-center gap-1"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Classic Console</span>
          </Link>
        </div>
      </div>
      <BricklineLeadPipeline clientId={clientId} />
    </div>
  );
}
