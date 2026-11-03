'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  FileCode2,
  Mail,
  PackageCheck,
  ShieldAlert,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import type {
  ProspectPreviewBundle,
  ClientHandoverManifest,
} from '../scripts/preview-generator';
import type { WeeklyExecutiveDigest } from '../functions/weekly-report';

export interface AgencyClientSummaryRow {
  clientId: string;
  brandName: string;
  niche: 'architect' | 'loft';
  previewSentAt: string;
  depositPaidAt: string;
  launchDate: string;
  dayCounter: number;
  qualifiedCount: number;
  targetCount: number;
  totalLeads: number;
  triggerReached: boolean;
  medianReplySeconds: number;
  monthlyTenderCapGBP: number;
  monthlyPlanningCapGBP: number;
  monthlySpendGBP: number;
}

export interface AgencyConsoleManagerProps {
  clientRows: AgencyClientSummaryRow[];
  weeklyDigests: Record<string, WeeklyExecutiveDigest>;
  handoverManifests: Record<string, ClientHandoverManifest>;
  initialPreviewBundle: ProspectPreviewBundle;
  borderColor: string;
  accentColor: string;
}

export function AgencyConsoleManager({
  clientRows,
  weeklyDigests,
  handoverManifests,
  initialPreviewBundle,
  borderColor,
  accentColor,
}: AgencyConsoleManagerProps) {
  const [selectedDigestClient, setSelectedDigestClient] = useState<string>(
    clientRows[0]?.clientId ?? 'demo-architect'
  );
  const [selectedHandoverClient, setSelectedHandoverClient] = useState<string>(
    clientRows[0]?.clientId ?? 'demo-architect'
  );

  // Prospect Preview Generator state
  const [prospectName, setProspectName] = useState('Hampstead Conservation Architects');
  const [prospectNiche, setProspectNiche] = useState<'architect' | 'loft'>('architect');
  const [prospectLocality, setProspectLocality] = useState('Hampstead, London');
  const [prospectPostcode, setProspectPostcode] = useState('NW3 1QE');
  const [prospectAccent, setProspectAccent] = useState('#9E3B24');
  const [generatedPreview, setGeneratedPreview] =
    useState<ProspectPreviewBundle>(initialPreviewBundle);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const handleGeneratePreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prospectName.trim() || !prospectPostcode.trim()) return;

    const slug =
      prospectName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'prospect-studio';

    const now = new Date();
    const expires = new Date(now.getTime() + 14 * 86400 * 1000);
    const postcodePrefix = (prospectPostcode.trim().split(' ')[0] || 'NW3').toUpperCase();
    const baseClientId = prospectNiche === 'loft' ? 'demo-loft' : 'demo-architect';

    const nextBundle: ProspectPreviewBundle = {
      ...generatedPreview,
      clientId: `preview-${slug}`,
      previewDraft: true,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      stagingUrl: `https://preview-${slug}.buildationlabs.co.uk/?client=${baseClientId}&preview=true`,
      robotsMeta: 'noindex, nofollow',
      config: {
        ...generatedPreview.config,
        clientId: `preview-${slug}`,
        niche: prospectNiche,
        previewDraft: true,
        brand: {
          ...generatedPreview.config.brand,
          name: prospectName.trim(),
          shortName: prospectName.trim().split(' ')[0] || prospectName.trim(),
          logoText: prospectName.trim().toUpperCase(),
          colors: {
            ...generatedPreview.config.brand.colors,
            accent: prospectAccent,
          },
        },
        contact: {
          ...generatedPreview.config.contact,
          email: `studio@${slug}.co.uk`,
          address: {
            ...generatedPreview.config.contact.address,
            locality: prospectLocality.trim(),
            postcode: prospectPostcode.trim().toUpperCase(),
          },
          servicePostcodes: [postcodePrefix, 'N1', 'NW1', 'SW3'],
        },
      },
      seededTestLeadSummary: {
        name: 'Sample Qualified Homeowner (Preview Seed)',
        postcode: `${postcodePrefix} 4AA`,
        projectType:
          prospectNiche === 'loft'
            ? 'dormer-hip-to-gable'
            : 'heritage-refurbishment',
        score: 94,
        qualified: true,
      },
    };

    setGeneratedPreview(nextBundle);
    setCopiedNotice(`Preview bundle generated for ${prospectName.trim()} (expires in 14 days).`);
  };

  const handleCopyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(`${label} copied to clipboard.`);
    } catch {
      setCopiedNotice(`${label} ready for export.`);
    }
  };

  const activeDigest =
    weeklyDigests[selectedDigestClient] ?? Object.values(weeklyDigests)[0];
  const activeHandover =
    handoverManifests[selectedHandoverClient] ?? Object.values(handoverManifests)[0];

  return (
    <div className="space-y-12">
      {/* Zero-PII Guardrail Banner (PRD Section 7.2) */}
      <div
        className="border bg-white p-6 md:p-8 space-y-6"
        style={{ borderColor }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#9E3B24] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Zero-PII Multi-Client Agency Ledger (PRD Section 7.2)</span>
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              Active Client Deployments &amp; Objective Balance Triggers
            </h2>
            <p className="text-xs text-[#57554F]">
              Strictly isolated from homeowner PII. Tracks preview-to-launch dates, qualified enquiry counters (10-lead / Day-90 balance trigger), SLA performance, and monthly Apify/provider spend caps.
            </p>
          </div>
          {copiedNotice && (
            <div className="px-3.5 py-2 border bg-[#F0FDF4] border-[#166534] text-[#166534] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{copiedNotice}</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto border" style={{ borderColor }}>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="border-b bg-[#FAF9F5] text-[#57554F]"
                style={{ borderColor }}
              >
                <th className="py-3.5 px-4 font-semibold">Client &amp; Niche</th>
                <th className="py-3.5 px-4 font-semibold">Commercial Milestones</th>
                <th className="py-3.5 px-4 font-semibold tabular-nums">
                  Qualified Counter
                </th>
                <th className="py-3.5 px-4 font-semibold tabular-nums">
                  Day Counter
                </th>
                <th className="py-3.5 px-4 font-semibold">Balance Trigger</th>
                <th className="py-3.5 px-4 font-semibold tabular-nums">
                  Median Auto-Reply
                </th>
                <th className="py-3.5 px-4 font-semibold tabular-nums">
                  Provider Spend / Cap
                </th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor }}>
              {clientRows.map((row) => (
                <tr key={row.clientId} className="hover:bg-[#FAF9F5]">
                  <td className="py-4 px-4 align-top space-y-0.5">
                    <p className="font-semibold text-[#141413]">{row.brandName}</p>
                    <p className="font-mono text-[#57554F]">
                      ID: {row.clientId} · {row.niche.toUpperCase()}
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top font-mono text-[11px] text-[#57554F] space-y-0.5 tabular-nums">
                    <p>Preview: {row.previewSentAt}</p>
                    <p>Deposit: {row.depositPaidAt}</p>
                    <p className="text-[#141413]">Launch: {row.launchDate}</p>
                  </td>
                  <td className="py-4 px-4 align-top font-mono tabular-nums">
                    <p className="text-sm font-semibold text-[#141413]">
                      {row.qualifiedCount} / {row.targetCount}
                    </p>
                    <p className="text-[11px] text-[#57554F]">
                      {row.totalLeads} total enquiries
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top font-mono tabular-nums">
                    <p className="text-sm font-semibold text-[#141413]">
                      Day {row.dayCounter} / 90
                    </p>
                    <p className="text-[11px] text-[#57554F]">
                      {90 - row.dayCounter} days remaining
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top">
                    <span
                      className={`font-mono font-semibold text-xs ${
                        row.triggerReached ? 'text-[#166534]' : 'text-[#9E3B24]'
                      }`}
                    >
                      {row.triggerReached
                        ? 'TRIGGERED — INVOICE BALANCE'
                        : 'ACCRUING QUALIFIED LEADS'}
                    </span>
                  </td>
                  <td className="py-4 px-4 align-top font-mono tabular-nums text-[#141413]">
                    {row.medianReplySeconds}s (&lt;60s SLA)
                  </td>
                  <td className="py-4 px-4 align-top font-mono tabular-nums text-[#57554F]">
                    <p className="text-[#141413]">
                      £{row.monthlySpendGBP.toFixed(2)} / £
                      {row.monthlyTenderCapGBP + row.monthlyPlanningCapGBP}
                    </p>
                    <p className="text-[11px]">Circuit: Healthy</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prospect Preview Generator (PRD Section 7.1) */}
      <div
        className="border bg-white p-6 md:p-8 space-y-6"
        style={{ borderColor }}
      >
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#9E3B24] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Phase 6 · Prospect Preview Generator (PRD Section 7.1 — Under 30 Mins)</span>
          </p>
          <h2 className="font-serif text-2xl font-semibold text-[#141413]">
            Generate Branded Staging Preview for Outbound Prospect
          </h2>
          <p className="text-xs text-[#57554F]">
            Creates a non-indexed (`noindex, nofollow`) staging deployment config with a 14-day automatic expiry and a seeded qualified enquiry.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleGeneratePreview}
            className="lg:col-span-5 space-y-4 border bg-[#FAF9F5] p-5"
            style={{ borderColor }}
          >
            <div className="space-y-1">
              <label
                htmlFor="prospect-name"
                className="block text-xs font-semibold text-[#141413]"
              >
                Prospect Practice / Studio Name
              </label>
              <input
                id="prospect-name"
                type="text"
                required
                value={prospectName}
                onChange={(e) => setProspectName(e.target.value)}
                className="w-full border bg-white px-3 py-2 text-xs text-[#141413]"
                style={{ borderColor }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="prospect-niche"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Target Niche Preset
                </label>
                <select
                  id="prospect-niche"
                  value={prospectNiche}
                  onChange={(e) =>
                    setProspectNiche(e.target.value as 'architect' | 'loft')
                  }
                  className="w-full border bg-white px-3 py-2 text-xs text-[#141413]"
                  style={{ borderColor }}
                >
                  <option value="architect">RIBA Architecture Studio</option>
                  <option value="loft">Loft &amp; Extension Specialist</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="prospect-postcode"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Primary Postcode
                </label>
                <input
                  id="prospect-postcode"
                  type="text"
                  required
                  value={prospectPostcode}
                  onChange={(e) => setProspectPostcode(e.target.value)}
                  className="w-full border bg-white px-3 py-2 text-xs font-mono text-[#141413]"
                  style={{ borderColor }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="prospect-locality"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Borough / Locality
                </label>
                <input
                  id="prospect-locality"
                  type="text"
                  required
                  value={prospectLocality}
                  onChange={(e) => setProspectLocality(e.target.value)}
                  className="w-full border bg-white px-3 py-2 text-xs text-[#141413]"
                  style={{ borderColor }}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="prospect-accent"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Brand Accent Hex
                </label>
                <input
                  id="prospect-accent"
                  type="text"
                  value={prospectAccent}
                  onChange={(e) => setProspectAccent(e.target.value)}
                  className="w-full border bg-white px-3 py-2 text-xs font-mono text-[#141413]"
                  style={{ borderColor }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-medium text-white cursor-pointer hover:opacity-90"
              style={{ backgroundColor: accentColor }}
            >
              Generate 14-Day Staging Preview Config
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#141413] font-semibold">
                Staging URL: {generatedPreview.stagingUrl}
              </span>
              <span className="text-[#9E3B24]">
                Expires: {generatedPreview.expiresAt.slice(0, 10)} · {generatedPreview.robotsMeta}
              </span>
            </div>

            <pre
              className="border bg-[#FAF9F5] p-4 text-[11px] font-mono text-[#141413] overflow-x-auto max-h-72 leading-relaxed"
              style={{ borderColor }}
            >
              {JSON.stringify(
                {
                  clientId: generatedPreview.clientId,
                  previewDraft: generatedPreview.previewDraft,
                  expiresAt: generatedPreview.expiresAt,
                  robotsMeta: generatedPreview.robotsMeta,
                  brand: generatedPreview.config.brand,
                  contact: generatedPreview.config.contact,
                  seededTestLeadSummary: generatedPreview.seededTestLeadSummary,
                },
                null,
                2
              )}
            </pre>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    'Prospect preview JSON',
                    JSON.stringify(generatedPreview.config, null, 2)
                  )
                }
                className="px-3.5 py-2 border bg-white text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] flex items-center gap-1.5 cursor-pointer"
                style={{ borderColor }}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Full ClientConfig JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Phase 7 Weekly Executive Digest & Phase 8 Client Handover Exporter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Weekly Executive Digest (PRD Section 8.2) */}
        <div
          className="lg:col-span-6 border bg-white p-6 md:p-8 space-y-4"
          style={{ borderColor }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#9E3B24] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>Phase 7 · Weekly Executive Digest (PRD Section 8.2)</span>
              </p>
              <h3 className="font-serif text-xl font-semibold text-[#141413] mt-1">
                Scheduled Weekly Principal Report
              </h3>
            </div>
            <select
              aria-label="Select Client for Weekly Digest"
              value={selectedDigestClient}
              onChange={(e) => setSelectedDigestClient(e.target.value)}
              className="border bg-[#FAF9F5] px-3 py-1.5 text-xs font-mono text-[#141413]"
              style={{ borderColor }}
            >
              {clientRows.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.brandName} ({c.clientId})
                </option>
              ))}
            </select>
          </div>

          {activeDigest && (
            <>
              <div
                className="border bg-[#FAF9F5] p-3 text-xs font-mono text-[#141413]"
                style={{ borderColor }}
              >
                Subject: {activeDigest.subjectLine}
              </div>
              <pre
                className="border bg-[#FAF9F5] p-4 text-[11px] font-mono text-[#141413] whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto"
                style={{ borderColor }}
              >
                {activeDigest.plainTextSummary}
              </pre>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      'Weekly Executive Digest',
                      activeDigest.plainTextSummary
                    )
                  }
                  className="px-3.5 py-2 border bg-white text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] flex items-center gap-1.5 cursor-pointer"
                  style={{ borderColor }}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Weekly Digest Email</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Client Handover Bundle & Ownership Transfer (PRD Section 14) */}
        <div
          className="lg:col-span-6 border bg-white p-6 md:p-8 space-y-4"
          style={{ borderColor }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#9E3B24] flex items-center gap-1.5">
                <PackageCheck className="w-3.5 h-3.5" />
                <span>Phase 8 · Client Handover &amp; Export (PRD Section 14)</span>
              </p>
              <h3 className="font-serif text-xl font-semibold text-[#141413] mt-1">
                One-Deployment-Per-Client Ownership Transfer
              </h3>
            </div>
            <select
              aria-label="Select Client for Handover Manifest"
              value={selectedHandoverClient}
              onChange={(e) => setSelectedHandoverClient(e.target.value)}
              className="border bg-[#FAF9F5] px-3 py-1.5 text-xs font-mono text-[#141413]"
              style={{ borderColor }}
            >
              {clientRows.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.brandName} ({c.clientId})
                </option>
              ))}
            </select>
          </div>

          {activeHandover && (
            <>
              <div className="space-y-2">
                {activeHandover.checklist.map((item) => (
                  <div
                    key={item.step}
                    className="border bg-[#FAF9F5] p-3 flex items-start justify-between gap-3 text-xs"
                    style={{ borderColor }}
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#141413]">
                        {item.step}. [{item.category}] {item.task}
                      </p>
                      <p className="font-mono text-[11px] text-[#57554F]">
                        Target: {item.commandOrLocation}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[#166534] font-semibold uppercase shrink-0">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      'Client Handover Manifest JSON',
                      JSON.stringify(activeHandover, null, 2)
                    )
                  }
                  className="px-3.5 py-2 border bg-[#141413] text-white text-xs font-medium hover:opacity-90 flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Export Handover Manifest JSON</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
