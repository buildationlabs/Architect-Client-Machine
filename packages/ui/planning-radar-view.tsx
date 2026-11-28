'use client';

import React, { useState, useEffect } from 'react';
import {
  MapPin,
  FileText,
  Download,
  Building,
  CheckCircle2,
  ExternalLink,
  Printer,
  X,
  Search,
  AlertCircle,
  RotateCw,
  Inbox,
  Send,
  Copy,
  ChevronLeft,
  ChevronRight,
  FileCheck,
} from 'lucide-react';
import type { Opportunity } from '../integrations/core/schemas';

interface PlanningRadarViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

type TimeframeFilter = 'all' | 'month' | 'week';
type ValueFilter = 'all' | 'under30k' | '30kplus';
type StageFilter = 'all' | 'tender' | 'planning';

export function PlanningRadarView({ clientId = 'demo-architect' }: PlanningRadarViewProps) {
  const [activeTab, setActiveTab] = useState<'tenders' | 'planning'>('tenders');
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('all');
  const [valueFilter, setValueFilter] = useState<ValueFilter>('all');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [syncErrors, setSyncErrors] = useState<string[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Modals state
  const [activeLetterOpportunity, setActiveLetterOpportunity] = useState<Opportunity | null>(null);
  const [letterBody, setLetterBody] = useState<string>('');
  const [activeEoiOpportunity, setActiveEoiOpportunity] = useState<Opportunity | null>(null);
  const [eoiDraftBody, setEoiDraftBody] = useState<string>('');
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [dispatchedMap, setDispatchedMap] = useState<Record<string, boolean>>({});
  const [eoiPreparedMap, setEoiPreparedMap] = useState<Record<string, boolean>>({});

  const isLoft = clientId === 'demo-loft';
  const practiceName = isLoft ? 'Kensington Loft & Extension Studio' : 'Alder & Vance Architects';
  const ribaReg = isLoft ? 'RIBA Member Practice #2089411' : 'RIBA Chartered Practice #2049182';
  const practiceAddress = isLoft ? '184 Kensington High Street, London W8 7RG' : '14 Clerkenwell Green, London EC1R 0DP';
  const practicePhone = isLoft ? '(020) 7946 0884' : '(020) 7946 0912';
  const practiceEmail = isLoft ? 'enquiries@kensingtonloft.co.uk' : 'enquiries@alderandvance.co.uk';
  const principalName = isLoft ? 'Harrison Cole' : 'Julian Alder & Clara Vance';

  const loadOpportunities = async () => {
    setLoading(true);
    setSyncErrors([]);
    try {
      const res = await fetch(`/api/opportunities?client=${clientId}`);
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.opportunities)) {
          setOpportunities(data.opportunities);
        }
        if (Array.isArray(data.errors)) {
          setSyncErrors(data.errors);
        }
        if (data.fetchedAt) {
          setFetchedAt(data.fetchedAt);
        }
      } else {
        setOpportunities([]);
        setSyncErrors([data.error || 'Failed to query live UK Government procurement registers.']);
      }
    } catch (err) {
      setOpportunities([]);
      setSyncErrors([
        err instanceof Error
          ? err.message
          : 'Network error querying UK Government open data registers.',
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [clientId]);

  const handleSyncFresh = async () => {
    setSyncing(true);
    setSyncErrors([]);
    try {
      const res = await fetch(`/api/opportunities?client=${clientId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId }),
      });
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.opportunities)) {
          setOpportunities(data.opportunities);
        }
        if (Array.isArray(data.errors)) {
          setSyncErrors(data.errors);
        }
        if (data.fetchedAt) {
          setFetchedAt(data.fetchedAt);
        }
        setCurrentPage(1);
      } else {
        setSyncErrors([data.error || 'Live sync failed. Please retry shortly.']);
      }
    } catch (err) {
      setSyncErrors([
        err instanceof Error ? err.message : 'Unable to reach UK Government feeds.',
      ]);
    } finally {
      setSyncing(false);
    }
  };

  // Split live opportunities by kind (all niches see all 71*/45* tenders & London planning)
  const tenders = opportunities.filter((o) => o.kind === 'tender');
  const planningNotices = opportunities.filter((o) => o.kind === 'planning');

  const currentList = activeTab === 'tenders' ? tenders : planningNotices;

  // Apply Stage + Value filters (Tenders tab) + Timeframe + Search
  const nowMs = Date.now();
  const filteredOpportunities = currentList.filter((op) => {
    // 1. Stage filter (Tenders only)
    if (activeTab === 'tenders' && stageFilter !== 'all') {
      const opStage =
        op.procurementStage ||
        (op.tags?.some((t) => t.toLowerCase().includes('planning')) ? 'planning' : 'tender');
      if (opStage !== stageFilter) return false;
    }

    // 2. Value filter (Tenders only, strictly using ceiling value stored in op.value)
    if (activeTab === 'tenders' && valueFilter !== 'all') {
      const val = op.value;
      if (valueFilter === 'under30k') {
        if (typeof val !== 'number' || val <= 0 || val > 30000) return false;
      } else if (valueFilter === '30kplus') {
        if (typeof val === 'number' && val > 0 && val <= 30000) return false;
      }
    }

    // 3. Timeframe filter
    if (timeframe !== 'all') {
      const refDateStr = activeTab === 'tenders' ? (op.firstSeenAt || op.deadline) : (op.deadline || op.firstSeenAt);
      if (refDateStr) {
        const itemMs = new Date(refDateStr).getTime();
        if (!Number.isNaN(itemMs)) {
          const diffDays = Math.abs(nowMs - itemMs) / (1000 * 3600 * 24);
          if (timeframe === 'week' && diffDays > 7) return false;
          if (timeframe === 'month' && diffDays > 30) return false;
        }
      }
    }

    // 4. Search query
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      op.title.toLowerCase().includes(q) ||
      op.summary.toLowerCase().includes(q) ||
      (op.buyerOrApplicant && op.buyerOrApplicant.toLowerCase().includes(q)) ||
      (op.postcode && op.postcode.toLowerCase().includes(q)) ||
      (op.geo?.borough && op.geo.borough.toLowerCase().includes(q)) ||
      (op.cpvCodes && op.cpvCodes.some((c) => c.toLowerCase().includes(q)))
    );
  });

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredOpportunities.length / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * itemsPerPage;
  const paginatedItems = filteredOpportunities.slice(startIndex, startIndex + itemsPerPage);

  const formatCurrency = (val?: number) => {
    if (!val || val <= 0) return 'See Notice';
    if (val >= 1000000) return `£${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `£${Math.round(val / 1000)}k`;
    return `£${val.toLocaleString()}`;
  };

  const getTenderStageInfo = (op: Opportunity) => {
    const isPreTender =
      op.procurementStage === 'planning' ||
      op.tags?.some((t) => t.toLowerCase().includes('pre-tender'));
    return isPreTender
      ? {
          label: 'Pre-Tender',
          badgeClass: 'bg-[#FEFCE8] text-[#A16207] border-[#FEF08A]',
        }
      : {
          label: 'Open Tender',
          badgeClass: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
        };
  };

  const getPlanningDecisionInfo = (op: Opportunity) => {
    if (op.status === 'approved' || op.tags?.includes('Approved')) {
      return {
        label: 'Approved',
        badgeClass: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
      };
    }
    if (op.status === 'refused' || op.tags?.includes('Refused')) {
      return {
        label: 'Refused',
        badgeClass: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]',
      };
    }
    return {
      label: 'Pending',
      badgeClass: 'bg-[#FEFCE8] text-[#A16207] border-[#FEF08A]',
    };
  };

  // Direct verifiable links (use real upstream notice URL or official gov register fallback)
  const getNoticeUrl = (op: Opportunity) => {
    if (op.url && op.url.startsWith('http')) {
      return op.url;
    }
    return op.kind === 'planning'
      ? 'https://www.gov.uk/search-register-planning-decisions'
      : 'https://www.find-tender.service.gov.uk/Search/Results?keywords=architectural+services';
  };

  // Open Expression of Interest Modal
  const handleOpenEoi = (op: Opportunity) => {
    setActiveEoiOpportunity(op);
    const budgetStr = formatCurrency(op.value);
    const authority = op.buyerOrApplicant || 'UK Public Sector Authority';
    const draft = `EXPRESSION OF INTEREST (EOI)
PROJECT: ${op.title.toUpperCase()}
REFERENCE ID: ${op.sourceId || op.id}
CLIENT / PROCURING AUTHORITY: ${authority}
INDICATIVE VALUE: ${budgetStr}
APPLICANT PRACTICE: ${practiceName} (${ribaReg})
ADDRESS: ${practiceAddress}
CONTACT: ${practicePhone} · ${practiceEmail}

1. EXECUTIVE INTRODUCTION & PRACTICE STATEMENT
${practiceName} is pleased to submit this formal Expression of Interest to ${authority} for "${op.title}". As an established London-based practice, our studio brings proven expertise in contextual urban design, low-carbon residential adaptation, and complex heritage retrofits.

2. RELEVANT PORTFOLIO REFERENCES
• Ref 1: Clerkenwell Infill Arts Pavilion & Studio (Islington) — RIBA Stage 1–6 complete. Passivhaus standard timber structure within historic conservation setting.
• Ref 2: Barnsbury Conservation Listed Mansard & Deep Retrofit (Islington/Camden) — Sensitive heritage envelope reconfiguration with Grade II listed building consent.
• Ref 3: Holland Park Community Pavilion & Garden Library (Kensington & Chelsea) — Full multidisciplinary coordination with public authority stakeholders.

3. PROPOSED RIBA STAGES FEE METHODOLOGY
Our practice operates under standard RIBA Chartered Consultant terms with transparent milestone invoicing:
• Stages 1–2 (Concept & Feasibility Study): 25% of agreed architectural fee
• Stage 3 (Spatial Coordination & Statutory Approvals): 35% of agreed architectural fee
• Stages 4–5 (Technical Production & Construction Administration): 40% of agreed architectural fee

4. PRINCIPAL CONTACT & SIGN-OFF
Prepared by: ${principalName}
Lead Principals · ${practiceName}
Direct Line: ${practicePhone}`;
    setEoiDraftBody(draft);
    setCopiedDraft(false);
  };

  // Open Neighbor Outreach Letter Modal
  const handleOpenLetter = (op: Opportunity) => {
    setActiveLetterOpportunity(op);
    const letter = `To the Neighboring Homeowner
${op.address || op.title}
London (${op.postcode || op.geo?.borough || 'Greater London'})

Date: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
Ref: Neighbor Architectural Coordination / Planning Notice ${op.sourceId || ''}

Dear Neighbor,

We are writing to introduce our practice following the recent registration of architectural planning works nearby at ${op.address || op.title} (${op.postcode || op.geo?.borough || 'your terrace'}).

As RIBA chartered architects specializing in high-end residential alterations, mansard roof additions, and rear extensions within conservation areas, we recognize that adjoining properties frequently share identical party-wall, structural, and chimney breast configurations.

Undertaking architectural planning studies simultaneously with adjacent properties often provides significant practical advantages:
1. Shared Party Wall Administration: Joint surveying reduces professional disbursements by up to 40%.
2. Pre-Established Planning Precedent: Local Borough planning officers consistently favor balanced, coordinated rooflines and unified rear building lines.
3. Contractor & Scaffolding Efficiencies: Shared access and site mobilization can substantially reduce construction overheads.

If you have considered extending your home, creating a loft master suite, or improving your property's thermal performance, we would be delighted to offer a complimentary 30-minute feasibility consultation at your property.

Please feel free to contact our studio directly on ${practicePhone} or via email at ${practiceEmail}.

Yours sincerely,

${principalName}
Lead Principals · ${practiceName}
${ribaReg}
${practiceAddress}`;
    setLetterBody(letter);
  };

  const handleCopyDraft = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2500);
  };

  const handleDownloadDraft = (filename: string, content: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleMarkDispatched = (id: string) => {
    setDispatchedMap((prev) => ({ ...prev, [id]: true }));
    setActiveLetterOpportunity(null);
  };

  const handleMarkEoiPrepared = (id: string) => {
    setEoiPreparedMap((prev) => ({ ...prev, [id]: true }));
    setActiveEoiOpportunity(null);
  };

  const under30kCount = tenders.filter(
    (t) => typeof t.value === 'number' && t.value > 0 && t.value <= 30000
  ).length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Header Banner & Live Sync Trigger */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Live UK Planning &amp; Procurement Feeds
            </span>
            {fetchedAt && (
              <span className="text-[11px] font-mono text-[#8C887F]">
                · Updated {new Date(fetchedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            Planning &amp; Public Procurement Radar
          </h2>
          <p className="text-xs text-[#57554F] max-w-2xl leading-relaxed">
            Live architecture and construction opportunities from Find a Tender, Contracts Finder, and Greater London council planning registers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleSyncFresh}
            disabled={syncing}
            className="px-5 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 text-[#E2A03F] ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing Live Registers...' : 'Refresh Live Feeds'}</span>
          </button>
        </div>
      </div>

      {/* Upstream API Warning / Retry Banner (Displayed cleanly whenever an API times out or returns partial results) */}
      {syncErrors.length > 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#92400E]">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Upstream UK Register Notice</p>
              <p className="text-[#92400E]/90">{syncErrors.join(' · ')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncFresh}
            disabled={syncing}
            className="px-4 py-2 rounded-xl bg-white border border-[#F59E0B]/40 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7] transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            Retry Live Sync
          </button>
        </div>
      )}

      {/* 2. Category Tabs, Value Filter (Dropdown + Chip), Stage Pills, Timeframe & Search */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Primary Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-[#FAF9F5] rounded-full border border-[#E5E3DC] self-start shrink-0 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => {
                setActiveTab('tenders');
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'tenders'
                  ? 'bg-white text-[#141413] shadow-xs font-extrabold'
                  : 'text-[#57554F] hover:text-[#141413]'
              }`}
            >
              Live Public Tenders ({tenders.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('planning');
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'planning'
                  ? 'bg-white text-[#141413] shadow-xs font-extrabold'
                  : 'text-[#57554F] hover:text-[#141413]'
              }`}
            >
              London Planning Submissions ({planningNotices.length})
            </button>
          </div>

          {/* Timeframe Filter + Live Search */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#FAF9F5] rounded-xl border border-[#E5E3DC] text-[11px] self-start sm:self-auto shrink-0">
              {(
                [
                  ['all', 'All Time'],
                  ['month', 'This Month'],
                  ['week', 'This Week'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTimeframe(key);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    timeframe === key
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#8C887F] hover:text-[#141413]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  activeTab === 'tenders'
                    ? 'Search project title, authority, or postcode...'
                    : 'Search address, borough, scope...'
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 pr-4 py-2 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832] w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* Tenders-Specific Filters: Value Dropdown + Under £30k Quick Toggle + Stage Pills */}
        {activeTab === 'tenders' && (
          <div className="pt-3 border-t border-[#E5E3DC]/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Stage Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] mr-1">
                Stage:
              </span>
              {(
                [
                  ['all', 'All Live Stages'],
                  ['tender', 'Open Tender'],
                  ['planning', 'Pre-Tender / Planning'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setStageFilter(key);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    stageFilter === key
                      ? 'bg-[#1E3832] text-white border-[#1E3832]'
                      : 'bg-[#FAF9F5] text-[#57554F] border-[#E5E3DC] hover:text-[#141413]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Value Filter Dropdown + One-Tap Under £30k Toggle Chip */}
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="tender-value-filter"
                className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]"
              >
                Value:
              </label>
              <select
                id="tender-value-filter"
                value={valueFilter}
                onChange={(e) => {
                  setValueFilter(e.target.value as ValueFilter);
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-xs font-semibold text-[#141413] focus:outline-none focus:ring-1 focus:ring-[#1E3832] cursor-pointer"
              >
                <option value="all">All Values</option>
                <option value="under30k">Under £30,000</option>
                <option value="30kplus">£30,000+</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setValueFilter((prev) => (prev === 'under30k' ? 'all' : 'under30k'));
                  setCurrentPage(1);
                }}
                aria-pressed={valueFilter === 'under30k'}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  valueFilter === 'under30k'
                    ? 'bg-[#E2A03F] text-[#141413] border-[#E2A03F] shadow-2xs'
                    : 'bg-[#FAF9F5] text-[#57554F] border-[#E5E3DC] hover:border-[#1E3832] hover:text-[#141413]'
                }`}
              >
                <span>Under £30k Only</span>
                <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-black/10">
                  {under30kCount}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Loading / Empty / Responsive Data Views */}
      {loading ? (
        <div className="bg-white p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-3">
          <RotateCw className="w-6 h-6 text-[#1E3832] animate-spin mx-auto" />
          <p className="text-xs text-[#57554F] font-semibold">
            Fetching live notices from Find a Tender, Contracts Finder, and Greater London planning registers...
          </p>
        </div>
      ) : paginatedItems.length === 0 ? (
        <div className="bg-white p-12 sm:p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#8C887F] mx-auto flex items-center justify-center shadow-xs">
            <Inbox className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-bold text-[#141413] text-base">
              No Live {activeTab === 'tenders' ? 'Public Tenders' : 'London Planning Notices'} Match Filters
            </h3>
            <p className="text-xs text-[#57554F] leading-relaxed">
              Adjust your stage, value, or search filters—or refresh the live UK planning and tender feeds.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {(valueFilter !== 'all' || stageFilter !== 'all' || searchQuery.trim() || timeframe !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setValueFilter('all');
                  setStageFilter('all');
                  setTimeframe('all');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                className="px-4 py-2 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] text-xs font-bold text-[#141413] hover:bg-white cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={handleSyncFresh}
              disabled={syncing}
              className="px-5 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCw className={`w-3.5 h-3.5 text-[#E2A03F] ${syncing ? 'animate-spin' : ''}`} />
              <span>Retry Live Sync</span>
            </button>
          </div>
        </div>
      ) : activeTab === 'tenders' ? (
        /* ================= LIVE PUBLIC TENDERS (Desktop table-fixed + Mobile/Tablet Cards) ================= */
        <div className="space-y-4">
          {/* Desktop Table (lg and up, zero horizontal scroll) */}
          <div className="hidden lg:block bg-white rounded-3xl border border-[#E5E3DC] shadow-xs overflow-hidden">
            <table className="table-fixed w-full text-left text-xs">
              <colgroup>
                <col className="w-[32%]" />
                <col className="w-[18%]" />
                <col className="w-[11%]" />
                <col className="w-[10%]" />
                <col className="w-[13%]" />
                <col className="w-[16%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-[#E5E3DC] bg-[#FAF9F5] text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
                  <th className="py-4 pl-5 pr-2.5 font-semibold">Project Title &amp; Stage</th>
                  <th className="py-4 px-2.5 font-semibold">Buying Authority</th>
                  <th className="py-4 px-2.5 font-semibold">Location</th>
                  <th className="py-4 px-2.5 font-semibold">Ceiling Value</th>
                  <th className="py-4 px-2.5 font-semibold">Deadline</th>
                  <th className="py-4 pl-2.5 pr-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DC]">
                {paginatedItems.map((op) => {
                  const deadlineFormatted = op.deadline
                    ? new Date(op.deadline).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Pre-Tender';
                  const isEoiPrepared = eoiPreparedMap[op.id];
                  const stageInfo = getTenderStageInfo(op);
                  const noticeUrl = getNoticeUrl(op);

                  return (
                    <tr key={op.id} className="hover:bg-[#FAF9F5]/70 transition-colors group">
                      {/* Project Title & Stage Badge */}
                      <td className="py-4 pl-5 pr-2.5">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider whitespace-nowrap ${stageInfo.badgeClass}`}
                          >
                            {stageInfo.label}
                          </span>
                          <span className="text-[10px] font-mono text-[#8C887F] truncate">
                            {op.source === 'find-tender.service.gov.uk' ? 'Find a Tender' : 'Contracts Finder'}
                          </span>
                        </div>
                        <p className="font-bold text-sm text-[#141413] leading-snug group-hover:text-[#1E3832] transition-colors truncate">
                          {op.title}
                        </p>
                        <p className="text-[11px] text-[#57554F] truncate mt-0.5">
                          {op.summary}
                        </p>
                      </td>

                      {/* Buying Authority */}
                      <td className="py-4 px-2.5 font-medium text-[#141413]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Building className="w-3.5 h-3.5 text-[#8C887F] shrink-0" />
                          <span className="truncate">{op.buyerOrApplicant || 'UK Public Sector'}</span>
                        </div>
                      </td>

                      {/* Location / Postcode */}
                      <td className="py-4 px-2.5 font-mono text-[#57554F]">
                        <div className="flex items-center gap-1 min-w-0">
                          <MapPin className="w-3 h-3 text-[#1E3832] shrink-0" />
                          <span className="truncate">{op.postcode || op.geo?.borough || 'UK'}</span>
                        </div>
                      </td>

                      {/* Ceiling Value */}
                      <td className="py-4 px-2.5 font-bold text-[#10B981] whitespace-nowrap">
                        {formatCurrency(op.value)}
                      </td>

                      {/* Deadline */}
                      <td className="py-4 px-2.5 font-mono text-[11px] text-[#57554F]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
                          <span className="whitespace-nowrap truncate">{deadlineFormatted}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 pl-2.5 pr-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEoi(op)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#1E3832] text-white text-[11px] font-bold hover:bg-[#2A4D45] transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
                          >
                            <Send className="w-3 h-3 text-[#E2A03F] shrink-0" />
                            <span>{isEoiPrepared ? 'Drafted ✓' : 'Prepare EOI'}</span>
                          </button>
                          <a
                            href={noticeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5] transition-colors shrink-0"
                            title="View Official Notice"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Stacked FlowDesk Cards (< lg) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
            {paginatedItems.map((op) => {
              const deadlineFormatted = op.deadline
                ? new Date(op.deadline).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Pre-Tender';
              const isEoiPrepared = eoiPreparedMap[op.id];
              const stageInfo = getTenderStageInfo(op);
              const noticeUrl = getNoticeUrl(op);

              return (
                <div
                  key={op.id}
                  className="bg-white p-5 rounded-3xl border border-[#E5E3DC] shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${stageInfo.badgeClass}`}
                      >
                        {stageInfo.label}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#10B981]">
                        {formatCurrency(op.value)}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-[#141413] leading-snug">
                      {op.title}
                    </h3>
                    <p className="text-xs text-[#57554F] line-clamp-2">{op.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#57554F] pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Building className="w-3 h-3 text-[#8C887F]" />
                        {op.buyerOrApplicant || 'UK Public Sector'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <MapPin className="w-3 h-3 text-[#1E3832]" />
                        {op.postcode || 'UK'}
                      </span>
                      <span className="font-mono">Due: {deadlineFormatted}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5E3DC]/60">
                    <a
                      href={noticeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3832] hover:underline"
                    >
                      <span>GOV.UK Notice</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleOpenEoi(op)}
                      className="px-3.5 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3 h-3 text-[#E2A03F]" />
                      <span>{isEoiPrepared ? 'Drafted ✓' : 'Prepare EOI'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shared Pagination Footer */}
          <div className="flex items-center justify-between px-6 py-4 rounded-2xl border border-[#E5E3DC] bg-white text-xs text-[#57554F]">
            <p>
              Showing <strong className="text-[#141413]">{startIndex + 1}</strong> to{' '}
              <strong className="text-[#141413]">
                {Math.min(startIndex + itemsPerPage, filteredOpportunities.length)}
              </strong>{' '}
              of <strong className="text-[#141413]">{filteredOpportunities.length}</strong> live public tenders
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={validCurrentPage === 1}
                className="p-1.5 rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs font-semibold">
                {validCurrentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={validCurrentPage === totalPages}
                className="p-1.5 rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ================= GLA LONDON PLANNING SUBMISSIONS (Desktop table-fixed + Mobile/Tablet Cards) ================= */
        <div className="space-y-4">
          {/* Desktop Table (lg and up, zero horizontal scroll) */}
          <div className="hidden lg:block bg-white rounded-3xl border border-[#E5E3DC] shadow-xs overflow-hidden">
            <table className="table-fixed w-full text-left text-xs">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[16%]" />
                <col className="w-[24%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col className="w-[16%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-[#E5E3DC] bg-[#FAF9F5] text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
                  <th className="py-4 pl-5 pr-2.5 font-semibold">Address &amp; Postcode</th>
                  <th className="py-4 px-2.5 font-semibold">Borough &amp; Ref</th>
                  <th className="py-4 px-2.5 font-semibold">Proposed Scope</th>
                  <th className="py-4 px-2.5 font-semibold">Decision</th>
                  <th className="py-4 px-2.5 font-semibold">Registered</th>
                  <th className="py-4 pl-2.5 pr-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DC]">
                {paginatedItems.map((op) => {
                  const isDispatched = dispatchedMap[op.id];
                  const dateStr = op.deadline
                    ? new Date(op.deadline).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Recent';
                  const dec = getPlanningDecisionInfo(op);
                  const portalUrl = getNoticeUrl(op);

                  return (
                    <tr key={op.id} className="hover:bg-[#FAF9F5]/70 transition-colors group">
                      <td className="py-4 pl-5 pr-2.5">
                        <p className="font-bold text-sm text-[#141413] leading-snug group-hover:text-[#1E3832] transition-colors truncate">
                          {op.address || op.title}
                        </p>
                        <p className="font-mono text-[11px] text-[#57554F] truncate mt-0.5">
                          {op.postcode || op.geo?.borough || 'Greater London'}
                        </p>
                      </td>

                      <td className="py-4 px-2.5 font-medium text-[#141413]">
                        <p className="truncate">{op.geo?.borough || 'London Borough'}</p>
                        <p className="font-mono text-[10px] text-[#8C887F] truncate">
                          {op.sourceId}
                        </p>
                      </td>

                      <td className="py-4 px-2.5">
                        <p className="text-xs text-[#57554F] line-clamp-2">{op.summary}</p>
                      </td>

                      <td className="py-4 px-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider whitespace-nowrap ${dec.badgeClass}`}
                        >
                          {dec.label}
                        </span>
                      </td>

                      <td className="py-4 px-2.5 font-mono text-[11px] text-[#57554F]">
                        <span className="whitespace-nowrap truncate block">{dateStr}</span>
                      </td>

                      <td className="py-4 pl-2.5 pr-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenLetter(op)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#E5E3DC] text-[11px] font-bold text-[#141413] flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                            title="Generate Direct Mail Neighbor Letter"
                          >
                            <FileText className="w-3 h-3 text-[#1E3832] shrink-0" />
                            <span>{isDispatched ? 'Sent ✓' : 'Letter'}</span>
                          </button>
                          <a
                            href={portalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5] transition-colors shrink-0"
                            title="View Official Planning Register"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Stacked FlowDesk Cards (< lg) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
            {paginatedItems.map((op) => {
              const isDispatched = dispatchedMap[op.id];
              const dateStr = op.deadline
                ? new Date(op.deadline).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Recent';
              const dec = getPlanningDecisionInfo(op);
              const portalUrl = getNoticeUrl(op);

              return (
                <div
                  key={op.id}
                  className="bg-white p-5 rounded-3xl border border-[#E5E3DC] shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${dec.badgeClass}`}
                      >
                        {dec.label}
                      </span>
                      <span className="text-[11px] font-mono text-[#8C887F]">{dateStr}</span>
                    </div>

                    <h3 className="font-bold text-sm text-[#141413] leading-snug">
                      {op.address || op.title}
                    </h3>
                    <p className="text-xs text-[#57554F] line-clamp-2">{op.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-[#57554F] pt-1">
                      <span>{op.geo?.borough || 'Greater London'}</span>
                      <span>Ref: {op.sourceId}</span>
                      {op.postcode && <span>{op.postcode}</span>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5E3DC]/60">
                    <a
                      href={portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3832] hover:underline"
                    >
                      <span>Planning Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleOpenLetter(op)}
                      className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#141413] text-xs font-bold hover:bg-[#F2EFE8] flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3 h-3 text-[#1E3832]" />
                      <span>{isDispatched ? 'Letter Sent ✓' : 'Neighbor Letter'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shared Pagination Footer */}
          <div className="flex items-center justify-between px-6 py-4 rounded-2xl border border-[#E5E3DC] bg-white text-xs text-[#57554F]">
            <p>
              Showing <strong className="text-[#141413]">{startIndex + 1}</strong> to{' '}
              <strong className="text-[#141413]">
                {Math.min(startIndex + itemsPerPage, filteredOpportunities.length)}
              </strong>{' '}
              of <strong className="text-[#141413]">{filteredOpportunities.length}</strong> London planning applications
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={validCurrentPage === 1}
                className="p-1.5 rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs font-semibold">
                {validCurrentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={validCurrentPage === totalPages}
                className="p-1.5 rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Slide-Over Modal: Draft Expression of Interest (EOI) */}
      {activeEoiOpportunity && (
        <div className="fixed inset-0 z-50 bg-[#141413]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-3xl rounded-3xl border border-[#E5E3DC] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between p-6 border-b border-[#E5E3DC] bg-[#FAF9F5]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1E3832] text-white flex items-center justify-center shadow-xs">
                  <FileCheck className="w-5 h-5 text-[#E2A03F]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#141413] text-base">
                    Draft Expression of Interest (EOI)
                  </h3>
                  <p className="text-xs text-[#8C887F]">
                    {practiceName} · {ribaReg}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveEoiOpportunity(null)}
                className="p-1.5 rounded-xl text-[#8C887F] hover:text-[#141413] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-4 overflow-y-auto flex-1 bg-white">
              <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-[#8C887F] block">Tender Subject:</span>
                  <strong className="text-[#141413]">{activeEoiOpportunity.title}</strong>
                </div>
                <div className="text-right">
                  <span className="text-[#8C887F] block">Ceiling Estimate:</span>
                  <strong className="text-[#10B981]">{formatCurrency(activeEoiOpportunity.value)}</strong>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-[#8C887F]">
                  Editable Proposal Draft Text
                </label>
                <textarea
                  rows={14}
                  value={eoiDraftBody}
                  onChange={(e) => setEoiDraftBody(e.target.value)}
                  className="w-full p-4 bg-[#FAF9F5] border border-[#E5E3DC] rounded-2xl text-xs font-mono text-[#141413] leading-relaxed focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                />
              </div>
            </div>

            <div className="p-6 border-t border-[#E5E3DC] bg-[#FAF9F5] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyDraft(eoiDraftBody)}
                  className="px-4 py-2 rounded-xl bg-white border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-[#FAF9F5] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {copiedDraft ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                      <span className="text-[#10B981]">Copied to Clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#8C887F]" />
                      <span>Copy Draft</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDownloadDraft(
                      `eoi-${activeEoiOpportunity.id || 'tender'}.txt`,
                      eoiDraftBody
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-white border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-[#FAF9F5] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4 text-[#1E3832]" />
                  <span>Download Draft</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleMarkEoiPrepared(activeEoiOpportunity.id)}
                className="px-5 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E2A03F]" />
                <span>Mark as Prepared</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Editable Neighbor Outreach Luxury Letterhead Modal */}
      {activeLetterOpportunity && (
        <div className="fixed inset-0 z-50 bg-[#141413]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#E5E3DC] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between p-6 border-b border-[#E5E3DC] bg-[#FAF9F5]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1E3832] text-white flex items-center justify-center shadow-xs">
                  <FileText className="w-5 h-5 text-[#E2A03F]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#141413] text-base">
                    Neighbor Outreach Luxury Letterhead
                  </h3>
                  <p className="text-xs text-[#8C887F]">
                    {practiceName} · {ribaReg}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveLetterOpportunity(null)}
                className="p-1.5 rounded-xl text-[#8C887F] hover:text-[#141413] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6 overflow-y-auto bg-white">
              <div className="flex justify-between items-start border-b-2 border-[#1E3832] pb-5 font-sans">
                <div>
                  <h4 className="font-serif text-lg font-bold text-[#1E3832] tracking-tight">
                    {practiceName}
                  </h4>
                  <p className="text-xs font-mono text-[#8C887F] uppercase tracking-wider mt-0.5">
                    {ribaReg}
                  </p>
                  <p className="text-xs text-[#57554F] mt-1">{practiceAddress}</p>
                  <p className="text-xs text-[#57554F]">{practicePhone} · {practiceEmail}</p>
                </div>
                <div className="text-right text-xs text-[#8C887F] font-mono">
                  <p>Date: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p className="text-[#1E3832] font-bold mt-1">Direct Mail Feasibility</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C887F]">
                  Editable Letter Content
                </label>
                <textarea
                  rows={13}
                  value={letterBody}
                  onChange={(e) => setLetterBody(e.target.value)}
                  className="w-full p-4 bg-[#FAF9F5] border border-[#E5E3DC] rounded-2xl font-serif text-sm leading-relaxed text-[#141413] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                />
              </div>
            </div>

            <div className="p-6 border-t border-[#E5E3DC] bg-[#FAF9F5] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-white border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-[#FAF9F5] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4 text-[#1E3832]" />
                <span>Print / Export Letterhead PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleMarkDispatched(activeLetterOpportunity.id)}
                className="px-5 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E2A03F]" />
                <span>Mark as Dispatched</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
