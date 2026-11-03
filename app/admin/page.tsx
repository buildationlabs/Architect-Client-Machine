import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../packages/ui/site-shell';
import { FirebaseCrmPanel } from '../../packages/ui/firebase-crm-panel';
import { OpportunityOutreachPanel } from '../../packages/ui/opportunity-outreach-panel';
import { DownloadLeadReportButton } from '../../packages/ui/download-lead-report-button';
import { RevealOnScroll } from '../../packages/ui/motion-primitives';
import { architectStore } from '../../packages/integrations/pipeline/enquiry-pipeline';
import type { ScoredLeadRecord } from '../../packages/integrations/core/schemas';
import { Database, ArrowRight, Building2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{ client?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const deployment = await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const clientId: string = deployment?.clientId || 'demo-architect';
  const config = deployment.config;
  const content = deployment.content;
  const isPreviewStaging = Boolean(deployment.isPreviewStaging);
  const cmsEnvelope = deployment.cmsEnvelope;

  const rawLeads = architectStore.getLeads(clientId) ?? [];
  const leads: ScoredLeadRecord[] = Array.isArray(rawLeads)
    ? JSON.parse(JSON.stringify(rawLeads))
    : [];

  const opportunities = await architectStore.refreshOpportunities(clientId);
  const outreachQuota = architectStore.getOutreachQuotaStatus();
  const runner = architectStore.getRunner();
  const registry = architectStore.getRegistry();

  const accentColor: string = config?.brand?.colors?.accent || '#9E3B24';
  const borderColor: string = config?.brand?.colors?.border || '#E2DDD3';

  const qualifiedLeads = leads.filter((l) => l.qualified);
  const qualifiedCount = qualifiedLeads.length;
  const targetCount = config.milestones.qualifiedEnquiryTarget;
  const triggerReached =
    qualifiedCount >= targetCount || config.milestones.dayCounter >= 90;

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      <section className="max-w-[1320px] mx-auto px-6 py-12 space-y-12">
        {/* Header */}
        <RevealOnScroll>
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-8"
            style={{ borderColor }}
          >
            <div className="space-y-2">
              <p className="text-xs font-mono text-[#57554F]">
                Client CRM, Headless CMS &amp; Buildation V1 Milestone Tracker · /admin
              </p>
              <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
                {config.brand.name} — Lead Engine &amp; Deployment Console
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href={withClientParam('/admin/console', clientId)}
                className="px-4 py-2.5 rounded-full text-xs font-medium border bg-white hover:bg-[#F2EFE9] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                style={{ borderColor }}
              >
                <Building2 className="w-3.5 h-3.5 text-[#9E3B24]" />
                <span>Agency Console (/admin/console)</span>
              </Link>
              <Link
                href={withClientParam('/admin/cms', clientId)}
                className="px-4 py-2.5 rounded-full text-xs font-medium border bg-white hover:bg-[#F2EFE9] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                style={{ borderColor }}
              >
                <Database className="w-3.5 h-3.5 text-[#9E3B24]" />
                <span>Open Headless CMS Studio ({cmsEnvelope.provider})</span>
              </Link>
              <Link
                href={withClientParam('/contact', clientId)}
                className="px-5 py-2.5 rounded-full text-xs font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                + Submit Test Enquiry
              </Link>
            </div>
          </div>
        </RevealOnScroll>

        {/* Headless CMS Summary Card */}
        <RevealOnScroll delay={0.05}>
          <div
            className="border rounded-2xl bg-white p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs"
            style={{ borderColor }}
          >
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-[#9E3B24]">
                Active Headless CMS Provider: {cmsEnvelope.provider} · Space/Dataset: {cmsEnvelope.spaceOrProjectId} ({cmsEnvelope.datasetOrEnvironment})
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#141413]">
                Architectural Content Lake ({content.projects.length} Projects · {content.services.length} Services · {content.faqs.length} FAQs)
              </h2>
              <p className="text-xs text-[#57554F]">
                Manage portfolio entries, services, studio manifesto, and FAQs without code, or inspect the Sanity GROQ &amp; Contentful GraphQL content models.
              </p>
            </div>

            <Link
              href={withClientParam('/admin/cms', clientId)}
              className="px-5 py-3 rounded-full text-xs font-medium bg-[#141413] text-white flex items-center gap-2 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
            >
              <span>Manage Content &amp; Schemas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>

        {/* Phase 2–4: Firebase Auth & Cloud Firestore Real-Time CRM Panel */}
        <FirebaseCrmPanel
          clientId={clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect'}
          config={config}
          pipelineStages={config.pipeline}
          initialLeads={leads}
          borderColor={borderColor}
          accentColor={accentColor}
        />

        {/* 1. Objective Payment Trigger & Milestone Tracker */}
        <RevealOnScroll delay={0.08}>
          <div
            className="border rounded-2xl bg-white p-6 md:p-8 space-y-6 shadow-xs"
            style={{ borderColor }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#141413]">
                  Objective Balance Payment Trigger (10 Qualified Enquiries or Day 90)
                </h2>
                <p className="text-xs text-[#57554F] mt-1">
                  Tracks qualified leads (Score ≥ {config.enquiryForm.qualification.threshold}, verified non-spam, non-duplicate, non-supplier).
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <span className="text-xs font-semibold text-[#141413]">
                  Status: {triggerReached ? 'BALANCE INVOICE TRIGGERED' : 'IN PROGRESS — ACCRUING LEADS'}
                </span>
              </div>
            </div>

            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x bg-[#FAF9F5]"
              style={{ borderColor }}
            >
              <div className="p-4 space-y-1" style={{ borderColor }}>
                <p className="text-xs text-[#57554F]">Qualified Enquiries</p>
                <p className="font-serif text-3xl font-semibold tabular-nums text-[#141413]">
                  {qualifiedCount} / {targetCount}
                </p>
                <p className="text-[11px] text-[#57554F]">Objective payment counter</p>
              </div>

              <div className="p-4 space-y-1" style={{ borderColor }}>
                <p className="text-xs text-[#57554F]">Day Counter (Max 90)</p>
                <p className="font-serif text-3xl font-semibold tabular-nums text-[#141413]">
                  Day {config.milestones.dayCounter} / 90
                </p>
                <p className="text-[11px] text-[#57554F]">Launched {config.milestones.launchDate}</p>
              </div>

              <div className="p-4 space-y-1" style={{ borderColor }}>
                <p className="text-xs text-[#57554F]">Total Leads Captured</p>
                <p className="font-serif text-3xl font-semibold tabular-nums text-[#141413]">
                  {leads.length}
                </p>
                <p className="text-[11px] text-[#57554F]">
                  {leads.length - qualifiedCount} filtered (below threshold / duplicate)
                </p>
              </div>

              <div className="p-4 space-y-1" style={{ borderColor }}>
                <p className="text-xs text-[#57554F]">Deposit &amp; Launch</p>
                <p className="text-sm font-semibold text-[#141413] font-mono tabular-nums">
                  Paid {config.milestones.depositPaidAt}
                </p>
                <p className="text-[11px] text-[#57554F]">Preview sent {config.milestones.previewSentAt}</p>
              </div>

              <div className="p-4 space-y-1" style={{ borderColor }}>
                <p className="text-xs text-[#57554F]">Auto-Reply SLA</p>
                <p className="font-serif text-3xl font-semibold tabular-nums text-[#141413]">
                  &lt; 60s
                </p>
                <p className="text-[11px] text-[#57554F]">100% within 60-second target</p>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* 2. Captured Enquiries Table with Download Lead Report CSV & 100-Point Score Breakdown */}
        <RevealOnScroll delay={0.1}>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-semibold text-[#141413]">
                  Captured Project Enquiries &amp; Qualification Breakdown
                </h2>
                <p className="text-xs text-[#57554F]">
                  Transparent 100-point lead scoring breakdown across Budget Fit (25), Service Area (20), Project Scope (15), Timeline (15), Planning Status (10), Phone Verification (10), and Brief Detail (5).
                </p>
              </div>
              <DownloadLeadReportButton
                leads={leads}
                clientId={clientId}
                accentColor={accentColor}
              />
            </div>

            <div
              className="border rounded-2xl bg-white overflow-x-auto shadow-xs"
              style={{ borderColor }}
            >
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr
                    className="border-b bg-[#FAF9F5] text-[#57554F]"
                    style={{ borderColor }}
                  >
                    <th className="py-3.5 px-4 font-semibold">Client &amp; Contact</th>
                    <th className="py-3.5 px-4 font-semibold">Project &amp; Postcode</th>
                    <th className="py-3.5 px-4 font-semibold">Budget &amp; Horizon</th>
                    <th className="py-3.5 px-4 font-semibold tabular-nums">Score</th>
                    <th className="py-3.5 px-4 font-semibold">100-Point Score Breakdown</th>
                    <th className="py-3.5 px-4 font-semibold">Qualification Status</th>
                    <th className="py-3.5 px-4 font-semibold">Pipeline Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor }}>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAF9F5] transition-colors">
                      <td className="py-4 px-4 align-top space-y-0.5">
                        <p className="font-semibold text-[#141413]">{lead.submission.name}</p>
                        <p className="font-mono text-[#57554F]">{lead.submission.email}</p>
                        <p className="font-mono text-[#57554F] tabular-nums">{lead.submission.phone}</p>
                      </td>
                      <td className="py-4 px-4 align-top space-y-1 max-w-xs">
                        <p className="font-medium text-[#141413]">
                          {lead.submission.postcode.toUpperCase()} · {lead.submission.projectType}
                        </p>
                        <p className="text-[#57554F] line-clamp-2">{lead.submission.description}</p>
                      </td>
                      <td className="py-4 px-4 align-top font-mono tabular-nums text-[#57554F]">
                        <p className="text-[#141413]">{lead.submission.budgetRange}</p>
                        <p>{lead.submission.timeline}</p>
                      </td>
                      <td className="py-4 px-4 align-top font-mono tabular-nums">
                        <p className="font-semibold text-base text-[#141413]">{lead.score}/100</p>
                        <p className="text-[11px] text-[#57554F]">
                          Threshold: {config.enquiryForm.qualification.threshold}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top min-w-[260px]">
                        <div className="space-y-1 font-mono tabular-nums text-[11px]">
                          {(lead.scoreBreakdown || []).map((sig) => (
                            <div
                              key={sig.key}
                              className="flex items-center justify-between gap-3 border-b border-dashed pb-0.5 last:border-b-0"
                              style={{ borderColor }}
                            >
                              <span
                                className={
                                  sig.matched ? 'text-[#141413]' : 'text-[#57554F]'
                                }
                              >
                                {sig.label}
                              </span>
                              <span
                                className={
                                  sig.awarded > 0
                                    ? 'font-semibold text-[#166534]'
                                    : 'text-[#57554F]'
                                }
                              >
                                +{sig.awarded}/{sig.maxPossible}
                              </span>
                            </div>
                          ))}
                          <div className="pt-1 flex items-center justify-between font-semibold text-[#141413]">
                            <span>Total (Capped at 100)</span>
                            <span>{lead.score}/100</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top space-y-1 max-w-xs">
                        <p className="font-semibold text-[#141413]">
                          {lead.qualified ? 'Qualified (Counts toward 10)' : 'Excluded / Unqualified'}
                        </p>
                        <p className="text-[#57554F]">{lead.qualificationReason}</p>
                      </td>
                      <td className="py-4 px-4 align-top font-mono text-[#141413]">
                        {lead.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </RevealOnScroll>

        {/* 3. Phase 6c–6e: Interactive Opportunity Outreach & Bid Studio */}
        <OpportunityOutreachPanel
          clientId={clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect'}
          config={config}
          projects={content.projects}
          initialOpportunities={opportunities}
          initialQuota={outreachQuota}
          borderColor={borderColor}
          accentColor={accentColor}
        />

        {/* 4. Ports & Adapters Health Monitor */}
        <RevealOnScroll delay={0.12}>
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              Registered Ports &amp; Adapters Catalogue ({registry.listAllAdapters().length} Providers)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {registry.listAllAdapters().map((adapter) => (
                <div
                  key={adapter.manifest.id}
                  className="border rounded-xl bg-white p-4 space-y-1 text-xs shadow-2xs"
                  style={{ borderColor }}
                >
                  <p className="font-mono font-semibold text-[#141413]">{adapter.manifest.id}</p>
                  <p className="text-[#57554F]">
                    Type: {adapter.manifest.type} · Vendor: {adapter.manifest.vendor}
                  </p>
                  <p className="text-[#57554F] font-mono tabular-nums">
                    Circuit: {runner.isCircuitOpen(adapter.manifest.id) ? 'OPEN (Degraded)' : 'Closed (Healthy)'} ·{' '}
                    {adapter.manifest.personalData ? 'PII Restricted (Off)' : 'Active'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </SiteShell>
  );
}
