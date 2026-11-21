import React from 'react';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { PlanningRadarView } from '../../../packages/ui/planning-radar-view';
import { EnovaListingsManager } from '../../../packages/ui/enova-listings-manager';
import Link from 'next/link';
import { LayoutGrid, Radar } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminOpportunitiesRoute({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
    autostart?: string;
    view?: string; // 'radar' | 'listings'
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const clientId =
    resolvedParams?.client === 'demo-loft' ? 'demo-loft' : 'demo-architect';
  const showListingsCatalog = resolvedParams?.view === 'listings';

  return (
    <FlowdeskAdminShell clientId={clientId}>
      {/* Sub-View Switcher Pill */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/opportunities?client=${clientId}&view=radar`}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              !showListingsCatalog
                ? 'bg-[#1E3832] text-white shadow-xs'
                : 'bg-white border border-[#E5E3DC] text-[#57554F] hover:bg-[#FAF9F5]'
            }`}
          >
            <Radar className="w-3.5 h-3.5 text-[#E2A03F]" />
            <span>Local Planning Radar</span>
          </Link>

          <Link
            href={`/admin/opportunities?client=${clientId}&view=listings`}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              showListingsCatalog
                ? 'bg-[#1E3832] text-white shadow-xs'
                : 'bg-white border border-[#E5E3DC] text-[#57554F] hover:bg-[#FAF9F5]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Active Inventory Catalog (Enova)</span>
          </Link>
        </div>
      </div>

      {showListingsCatalog ? (
        <EnovaListingsManager clientId={clientId} />
      ) : (
        <PlanningRadarView clientId={clientId} />
      )}
    </FlowdeskAdminShell>
  );
}
