'use client';

import React, { useState } from 'react';
import {
  Send,
  FileText,
  CheckCircle2,
  Bookmark,
  Filter,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type { Opportunity } from '../integrations/core/schemas';
import type { ClientConfig, ClientContent } from '../config/schema';
import { persistOpportunityToFirestore } from '../../lib/firebase';

export type ProjectRecord = ClientContent['projects'][number];

export interface OpportunityOutreachPanelProps {
  clientId: 'demo-architect' | 'demo-loft';
  config: ClientConfig;
  projects: ProjectRecord[];
  initialOpportunities: Opportunity[];
  initialQuota: {
    sentToday: number;
    dailyCap: number;
    remainingToday: number;
  };
  borderColor: string;
  accentColor: string;
}

const OPP_STATUSES: Array<{ value: Opportunity['status']; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'saved', label: 'Saved' },
  { value: 'contacted', label: 'Contacted (1-to-1)' },
  { value: 'bidding', label: 'Bidding' },
  { value: 'won', label: 'Won' },
  { value: 'passed', label: 'Passed' },
];

export function buildPersonalOutreachDraft(
  opp: Opportunity,
  config: ClientConfig,
  projects: ProjectRecord[]
): string {
  const relevantProject =
    projects.find(
      (p) =>
        opp.postcode &&
        p.location.toLowerCase().includes(opp.postcode.slice(0, 3).toLowerCase())
    ) ?? projects[0];

  const caseStudyRef = relevantProject
    ? `"${relevantProject.title}" (${relevantProject.location}, ${relevantProject.budgetBand})`
    : `our recent ${config.contact.serviceAreas[0]} residential commissions`;

  if (opp.kind === 'planning') {
    return `Dear ${opp.buyerOrApplicant || 'Property Owner'},

We noticed the recent planning activity at ${opp.address || opp.postcode || 'your property'} (${opp.title}) and wanted to send a brief, personal note from our studio in ${config.contact.address.locality}.

${
  opp.hasArchitectAgent === false
    ? 'As no architect of record is listed on the planning register, we would be glad to share how we navigate local conservation & technical discharge conditions.'
    : 'Should you require RIBA Stage 4 technical design, tender pack preparation, or contract administration support following your application, our practice specialises in this transition.'
}

We recently completed ${caseStudyRef} under similar borough planning parameters. Would a 15-minute principal feasibility call next week be helpful?

Warm regards,
Principal Director
${config.brand.name} (${config.brand.registrationBadge})
${config.contact.phone} · ${config.contact.email}`;
  }

  return `Dear ${opp.buyerOrApplicant || 'Procurement Lead'},

Regarding Tender Notice: ${opp.title} (${opp.sourceId || opp.source})

${config.brand.name} (${config.brand.registrationBadge}) would like to register our formal interest and request any supplementary briefing pack for ${opp.title} (${opp.postcode || 'London'}).

Our studio holds full PII cover and a proven track record delivering comparable commissions, including ${caseStudyRef}. We have prepared an initial Stage 1–4 methodology and resource schedule aligned with your ${opp.deadline ? `deadline of ${opp.deadline}` : 'programme'}.

Warm regards,
Principal Director
${config.brand.name}
${config.contact.phone} · ${config.contact.email}`;
}

export function buildBidOutlineDraft(
  opp: Opportunity,
  config: ClientConfig,
  projects: ProjectRecord[]
): string {
  const topProjects = projects.slice(0, 2);
  const projectBullets = topProjects
    .map(
      (p, i) =>
        `${i + 1}. ${p.title} (${p.location}) — ${p.summary} [Budget Band: ${p.budgetBand}, Completed: ${p.year}]`
    )
    .join('\n');

  return `# RIBA / Tender Bid Outline: ${opp.title}
- **Opportunity ID**: ${opp.id} (${opp.source} · ${opp.postcode || 'London'})
- **Client / Authority**: ${opp.buyerOrApplicant || 'Confirmed on Portal'}
- **Estimated Contract / Build Value**: ${opp.value ? `£${opp.value.toLocaleString()}` : 'TBC at Feasibility'}
- **Practice**: ${config.brand.name} (${config.brand.registrationBadge})

## 1. Executive Summary & Local Context Fit
- Direct response to "${opp.summary}"
- Studio base in ${config.contact.address.locality} (${config.contact.address.postcode}) enables rapid site inspections across ${opp.postcode || config.contact.servicePostcodes[0]}.
- Match Score: ${opp.matchScore ?? 85}/100 against ${config.brand.name} sector & postcode criteria.

## 2. Relevant Practice Case Studies
${projectBullets}

## 3. Proposed Delivery Methodology
- **Phase A (Feasibility & Pre-App / Stage 1–2)**: Measured survey verification, heritage/planning constraint audit, and cost-plan alignment.
- **Phase B (Statutory Planning & Technical Design / Stage 3–4)**: Full local authority submission, NBS Chorus specification, and structural coordination.
- **Phase C (Procurement & Site Inspection / Stage 5–6)**: Competitive tender scoring and JCT contract administration.

## 4. Fee Proposal & Resource Allocation
- Lead Principal + Dedicated Project Architect assigned from Day 1.
- Fixed-stage fee schedule tied to RIBA Plan of Work milestones.`;
}

export function OpportunityOutreachPanel({
  clientId,
  config,
  projects,
  initialOpportunities,
  initialQuota,
  borderColor,
  accentColor,
}: OpportunityOutreachPanelProps) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [quota, setQuota] = useState(initialQuota);
  const [kindFilter, setKindFilter] = useState<'all' | 'tender' | 'planning'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeOppId, setActiveOppId] = useState<string | null>(
    initialOpportunities[0]?.id ?? null
  );
  const [activeMode, setActiveMode] = useState<'outreach' | 'bid'>('outreach');
  const [draftsByOpp, setDraftsByOpp] = useState<
    Record<string, { outreachDraft: string; bidOutline: string }>
  >(() =>
    Object.fromEntries(
      initialOpportunities.map((opp) => [
        opp.id,
        {
          outreachDraft: buildPersonalOutreachDraft(opp, config, projects),
          bidOutline: buildBidOutlineDraft(opp, config, projects),
        },
      ])
    )
  );
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const filteredOpportunities = opportunities.filter((opp) => {
    if (kindFilter !== 'all' && opp.kind !== kindFilter) return false;
    if (statusFilter !== 'all' && opp.status !== statusFilter) return false;
    return true;
  });

  const handleStatusChange = async (opp: Opportunity, newStatus: Opportunity['status']) => {
    setSubmittingId(opp.id);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/opportunities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oppId: opp.id,
          status: newStatus,
        }),
      });
      const data = await res.json();
      if (data.opportunity) {
        setOpportunities((prev) =>
          prev.map((item) => (item.id === opp.id ? data.opportunity : item))
        );
        if (data.quota) setQuota(data.quota);
        await persistOpportunityToFirestore(
          data.opportunity,
          clientId,
          draftsByOpp[opp.id]
        );
        setFeedbackBanner({
          type: 'success',
          text: `Opportunity "${opp.title}" status updated to "${newStatus.toUpperCase()}" and synced to Cloud Firestore.`,
        });
      }
    } finally {
      setSubmittingId(null);
    }
  };

  const handleSendPersonalOutreach = async (opp: Opportunity) => {
    const currentDraft =
      draftsByOpp[opp.id]?.outreachDraft ??
      buildPersonalOutreachDraft(opp, config, projects);

    setSubmittingId(opp.id);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/opportunities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oppId: opp.id,
          status: 'contacted',
          outreachDraft: currentDraft,
          sendOneToOneOutreach: true,
        }),
      });
      const data = await res.json();

      if (res.status === 429 || data.quotaExceeded) {
        if (data.quota) setQuota(data.quota);
        setFeedbackBanner({
          type: 'warning',
          text:
            data.error ||
            'Daily 1-to-1 outreach cap (20/day per PRD Section 20.3) reached. Draft saved without dispatching.',
        });
        return;
      }

      if (data.opportunity) {
        setOpportunities((prev) =>
          prev.map((item) => (item.id === opp.id ? data.opportunity : item))
        );
        if (data.quota) setQuota(data.quota);
        await persistOpportunityToFirestore(data.opportunity, clientId, {
          outreachDraft: currentDraft,
          bidOutline: draftsByOpp[opp.id]?.bidOutline,
        });
        setFeedbackBanner({
          type: 'success',
          text: `1-to-1 Personal Outreach logged for "${opp.title}" (${data.quota.sentToday}/${data.quota.dailyCap} daily cap used) & synced to Cloud Firestore.`,
        });
      }
    } finally {
      setSubmittingId(null);
    }
  };

  const handleSaveBidOutline = async (opp: Opportunity) => {
    const currentBid =
      draftsByOpp[opp.id]?.bidOutline ?? buildBidOutlineDraft(opp, config, projects);

    setSubmittingId(opp.id);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/opportunities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oppId: opp.id,
          status: 'bidding',
          bidOutline: currentBid,
        }),
      });
      const data = await res.json();
      if (data.opportunity) {
        setOpportunities((prev) =>
          prev.map((item) => (item.id === opp.id ? data.opportunity : item))
        );
        await persistOpportunityToFirestore(data.opportunity, clientId, {
          outreachDraft: draftsByOpp[opp.id]?.outreachDraft,
          bidOutline: currentBid,
        });
        setFeedbackBanner({
          type: 'success',
          text: `RIBA / Tender Bid Outline saved for "${opp.title}" (Stage: BIDDING) & synced to Cloud Firestore.`,
        });
      }
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Daily 1-to-1 Outreach Guardrail (PRD Section 20.3) */}
      <div
        className="border bg-white p-6 md:p-8 space-y-6"
        style={{ borderColor }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#9E3B24]">
              Phase 6c–6e · Proactive Opportunity Engine (PRD Sections 18–21)
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              UK Public Tenders, Planning Intelligence &amp; 1-to-1 Bid Helper
            </h2>
            <p className="text-xs text-[#57554F] max-w-2xl">
              Normalised Opportunity v1.0.0 records from Find a Tender, Contracts Finder, and UK Borough Planning Portals. Includes 1-to-1 personal outreach drafting and case-study-grounded Bid Outlines.
            </p>
          </div>

          {/* 20/Day Cap Meter */}
          <div
            className="border bg-[#FAF9F5] px-4 py-3 space-y-1 shrink-0"
            style={{ borderColor }}
          >
            <div className="flex items-center justify-between gap-4 text-xs font-mono">
              <span className="text-[#57554F]">1-to-1 Outreach Guardrail (PRD §20.3):</span>
              <span className="font-semibold text-[#141413] tabular-nums">
                {quota.sentToday} / {quota.dailyCap} Sent Today
              </span>
            </div>
            <p className="text-[11px] text-[#57554F]">
              No bulk cold email. Human-reviewed 1-to-1 messages only ({quota.remainingToday} remaining today).
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          className="pt-4 border-t flex flex-wrap items-center justify-between gap-4"
          style={{ borderColor }}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-[#57554F] font-medium mr-1">
              <Filter className="w-3.5 h-3.5" />
              Source Kind:
            </span>
            {(['all', 'tender', 'planning'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`px-3 py-1.5 border text-xs font-medium transition-colors cursor-pointer ${
                  kindFilter === kind
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413]'
                }`}
                style={kindFilter !== kind ? { borderColor } : undefined}
              >
                {kind === 'all'
                  ? `All (${opportunities.length})`
                  : kind === 'tender'
                  ? `Public Tenders (${opportunities.filter((o) => o.kind === 'tender').length})`
                  : `Planning Feed (${opportunities.filter((o) => o.kind === 'planning').length})`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="opp-status-filter" className="text-[#57554F] font-medium">
              Workflow Stage:
            </label>
            <select
              id="opp-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border bg-[#FAF9F5] px-3 py-1.5 text-xs text-[#141413]"
              style={{ borderColor }}
            >
              <option value="all">All Stages</option>
              {OPP_STATUSES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {feedbackBanner && (
          <div
            className={`p-3.5 border text-xs flex items-center justify-between gap-3 ${
              feedbackBanner.type === 'warning'
                ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]'
                : 'bg-[#F0FDF4] border-[#166534] text-[#166534]'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackBanner.type === 'warning' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{feedbackBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="underline font-mono text-[11px] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Opportunities Cards + Active Outreach/Bid Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Opportunity Cards */}
          <div className="lg:col-span-6 space-y-4">
            {filteredOpportunities.map((opp) => {
              const isSelected = activeOppId === opp.id;
              return (
                <div
                  key={opp.id}
                  className={`border p-5 space-y-3 transition-colors ${
                    isSelected ? 'bg-[#FAF9F5]' : 'bg-white'
                  }`}
                  style={{
                    borderColor: isSelected ? '#141413' : borderColor,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="text-[#57554F]">
                      {opp.kind.toUpperCase()} · {opp.source} · {opp.postcode}
                    </span>
                    <span className="font-semibold text-[#9E3B24]">
                      Match Score: {opp.matchScore ?? 80}/100
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-semibold text-[#141413]">
                      {opp.title}
                    </h3>
                    <p className="text-xs text-[#57554F] leading-relaxed">
                      {opp.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57554F] font-mono">
                    <span>Buyer/Applicant: {opp.buyerOrApplicant || 'Unlisted'}</span>
                    <span>
                      {opp.kind === 'planning'
                        ? `Agent: ${
                            opp.hasArchitectAgent
                              ? opp.agent
                              : 'Unrepresented Applicant (High Fit)'
                          }`
                        : `Value: £${(opp.value ?? 0).toLocaleString()}`}
                    </span>
                  </div>

                  <div
                    className="pt-3 border-t flex flex-wrap items-center justify-between gap-3"
                    style={{ borderColor }}
                  >
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`status-${opp.id}`}
                        className="text-[11px] font-mono text-[#57554F]"
                      >
                        Stage:
                      </label>
                      <select
                        id={`status-${opp.id}`}
                        value={opp.status}
                        disabled={submittingId === opp.id}
                        onChange={(e) =>
                          handleStatusChange(
                            opp,
                            e.target.value as Opportunity['status']
                          )
                        }
                        className="border bg-white px-2.5 py-1 text-xs font-mono text-[#141413]"
                        style={{ borderColor }}
                      >
                        {OPP_STATUSES.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveOppId(opp.id);
                          setActiveMode('outreach');
                        }}
                        className={`px-3 py-1.5 text-xs font-medium border flex items-center gap-1.5 cursor-pointer ${
                          isSelected && activeMode === 'outreach'
                            ? 'bg-[#141413] text-white border-[#141413]'
                            : 'bg-white text-[#141413] hover:bg-[#F2EFE9]'
                        }`}
                        style={
                          !(isSelected && activeMode === 'outreach')
                            ? { borderColor }
                            : undefined
                        }
                      >
                        <Send className="w-3 h-3" />
                        <span>Draft 1-to-1 Outreach</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveOppId(opp.id);
                          setActiveMode('bid');
                        }}
                        className={`px-3 py-1.5 text-xs font-medium border flex items-center gap-1.5 cursor-pointer ${
                          isSelected && activeMode === 'bid'
                            ? 'bg-[#141413] text-white border-[#141413]'
                            : 'bg-white text-[#141413] hover:bg-[#F2EFE9]'
                        }`}
                        style={
                          !(isSelected && activeMode === 'bid')
                            ? { borderColor }
                            : undefined
                        }
                      >
                        <FileText className="w-3 h-3" />
                        <span>Bid Outline</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Active 1-to-1 Outreach Composer or Bid Outline Generator */}
          <div className="lg:col-span-6">
            {(() => {
              const selectedOpp =
                opportunities.find((o) => o.id === activeOppId) ??
                opportunities[0];
              if (!selectedOpp) {
                return (
                  <div
                    className="border bg-[#FAF9F5] p-6 text-xs text-[#57554F]"
                    style={{ borderColor }}
                  >
                    Select an opportunity on the left to prepare a 1-to-1 personal introduction or RIBA Bid Outline.
                  </div>
                );
              }

              const currentOutreach =
                draftsByOpp[selectedOpp.id]?.outreachDraft ??
                buildPersonalOutreachDraft(selectedOpp, config, projects);
              const currentBid =
                draftsByOpp[selectedOpp.id]?.bidOutline ??
                buildBidOutlineDraft(selectedOpp, config, projects);

              return (
                <div
                  className="border bg-[#FAF9F5] p-6 space-y-4 sticky top-24"
                  style={{ borderColor }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor }}>
                    <div>
                      <p className="text-[11px] font-mono text-[#9E3B24]">
                        Active Opportunity Workspace · {selectedOpp.id}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#141413]">
                        {selectedOpp.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setActiveMode('outreach')}
                        className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                          activeMode === 'outreach'
                            ? 'bg-[#141413] text-white'
                            : 'bg-white text-[#57554F] border'
                        }`}
                        style={activeMode !== 'outreach' ? { borderColor } : undefined}
                      >
                        1-to-1 Outreach
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveMode('bid')}
                        className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                          activeMode === 'bid'
                            ? 'bg-[#141413] text-white'
                            : 'bg-white text-[#57554F] border'
                        }`}
                        style={activeMode !== 'bid' ? { borderColor } : undefined}
                      >
                        RIBA Bid Outline
                      </button>
                    </div>
                  </div>

                  {activeMode === 'outreach' ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#57554F]">
                        <span>
                          Personal 1-to-1 Letter / Email Draft (Grounded in {config.brand.name} Case Studies)
                        </span>
                        <span className="font-mono">
                          Stage: <strong className="text-[#141413]">{selectedOpp.status}</strong>
                        </span>
                      </div>
                      <textarea
                        aria-label="1-to-1 Personal Outreach Message Draft"
                        rows={12}
                        value={currentOutreach}
                        onChange={(e) =>
                          setDraftsByOpp((prev) => ({
                            ...prev,
                            [selectedOpp.id]: {
                              outreachDraft: e.target.value,
                              bidOutline: currentBid,
                            },
                          }))
                        }
                        className="w-full border bg-white p-3.5 text-xs font-mono text-[#141413] leading-relaxed focus:outline-none"
                        style={{ borderColor }}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(selectedOpp, 'saved')}
                          disabled={submittingId === selectedOpp.id}
                          className="px-3.5 py-2 border bg-white text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] flex items-center gap-1.5 cursor-pointer"
                          style={{ borderColor }}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>Save to Watchlist</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSendPersonalOutreach(selectedOpp)}
                          disabled={
                            submittingId === selectedOpp.id ||
                            quota.remainingToday <= 0
                          }
                          className="px-4 py-2 text-xs font-medium text-white flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          style={{ backgroundColor: accentColor }}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            Approve &amp; Log 1-to-1 Outreach ({quota.remainingToday} left today)
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#57554F]">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#9E3B24]" />
                          Structured RIBA / Tender Bid Outline &amp; Case Study Match
                        </span>
                        <span className="font-mono">
                          Est. Value:{' '}
                          <strong className="text-[#141413]">
                            {selectedOpp.value
                              ? `£${selectedOpp.value.toLocaleString()}`
                              : 'Feasibility Stage'}
                          </strong>
                        </span>
                      </div>
                      <textarea
                        aria-label="RIBA and Tender Bid Outline Draft"
                        rows={12}
                        value={currentBid}
                        onChange={(e) =>
                          setDraftsByOpp((prev) => ({
                            ...prev,
                            [selectedOpp.id]: {
                              outreachDraft: currentOutreach,
                              bidOutline: e.target.value,
                            },
                          }))
                        }
                        className="w-full border bg-white p-3.5 text-xs font-mono text-[#141413] leading-relaxed focus:outline-none"
                        style={{ borderColor }}
                      />
                      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSaveBidOutline(selectedOpp)}
                          disabled={submittingId === selectedOpp.id}
                          className="px-4 py-2 text-xs font-medium bg-[#141413] text-white flex items-center gap-2 cursor-pointer hover:opacity-90"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Save Bid Outline &amp; Mark as Bidding</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
