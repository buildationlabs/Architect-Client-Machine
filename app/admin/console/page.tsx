import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { loadClientDeployment, listAvailableClients } from '../../../packages/config/loader';
import { SiteShell, withClientParam } from '../../../packages/ui/site-shell';
import {
  AgencyConsoleManager,
  type AgencyClientSummaryRow,
} from '../../../packages/ui/agency-console-manager';
import { architectStore } from '../../../packages/integrations/pipeline/enquiry-pipeline';
import {
  generateProspectPreviewBundle,
  generateClientHandoverManifest,
  type ClientHandoverManifest,
} from '../../../packages/scripts/preview-generator';
import {
  generateWeeklyExecutiveDigest,
  type WeeklyExecutiveDigest,
} from '../../../packages/functions/weekly-report';

export const dynamic = 'force-dynamic';

export default async function AgencyConsolePage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const allClients = listAvailableClients();
  const clientRows: AgencyClientSummaryRow[] = [];
  const weeklyDigests: Record<string, WeeklyExecutiveDigest> = {};
  const handoverManifests: Record<string, ClientHandoverManifest> = {};

  for (const { id: cid } of allClients) {
    const { config: cConfig } = loadClientDeployment(cid);
    const cLeads = architectStore.getLeads(cid);
    const qualifiedCount = cLeads.filter((l) => l.qualified).length;
    const targetCount = cConfig.milestones.qualifiedEnquiryTarget;
    const triggerReached =
      qualifiedCount >= targetCount || cConfig.milestones.dayCounter >= 90;

    clientRows.push({
      clientId: cid,
      brandName: cConfig.brand.name,
      niche: cConfig.niche,
      previewSentAt: cConfig.milestones.previewSentAt ?? '2025-01-28',
      depositPaidAt: cConfig.milestones.depositPaidAt ?? '2025-02-02',
      launchDate: cConfig.milestones.launchDate ?? '2025-02-10',
      dayCounter: cConfig.milestones.dayCounter,
      qualifiedCount,
      targetCount,
      totalLeads: cLeads.length,
      triggerReached,
      medianReplySeconds: 14,
      monthlyTenderCapGBP: cConfig.integrations.tenders.monthlyCapGBP,
      monthlyPlanningCapGBP: cConfig.integrations.planning.monthlyCapGBP,
      monthlySpendGBP: 2.45,
    });

    weeklyDigests[cid] = generateWeeklyExecutiveDigest(cConfig, cLeads);
    handoverManifests[cid] = generateClientHandoverManifest(cid);
  }

  const initialPreviewBundle = generateProspectPreviewBundle({
    prospectName: 'Hampstead Conservation Architects',
    niche: 'architect',
    locality: 'Hampstead, London',
    postcode: 'NW3 1QE',
  });

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      <section className="max-w-[1320px] mx-auto px-6 py-12 space-y-10">
        <div
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-8"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#9E3B24]">
              Buildation Labs · Internal Multi-Client Agency Console · /admin/console
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
              Agency Operations, Prospect Preview Generator &amp; Client Handover
            </h1>
            <p className="text-sm text-[#57554F] max-w-2xl">
              Monitors commercial milestones (10 qualified enquiries or Day 90 trigger), generates 14-day prospect staging previews in under 30 minutes, and exports self-contained client handover bundles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={withClientParam('/admin', clientId)}
              className="px-4 py-2.5 text-xs font-medium border bg-white hover:bg-[#F2EFE9] flex items-center gap-2 whitespace-nowrap shrink-0"
              style={{ borderColor: config.brand.colors.border }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Practice CRM (/admin)</span>
            </Link>
          </div>
        </div>

        <AgencyConsoleManager
          clientRows={clientRows}
          weeklyDigests={weeklyDigests}
          handoverManifests={handoverManifests}
          initialPreviewBundle={initialPreviewBundle}
          borderColor={config.brand.colors.border}
          accentColor={config.brand.colors.accent}
        />
      </section>
    </SiteShell>
  );
}
