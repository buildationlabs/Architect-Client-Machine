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
  Bookmark,
  Phone,
  Mail,
  Calendar,
  ArrowLeft,
  Compass,
} from 'lucide-react';
import type { Opportunity } from '../integrations/core/schemas';
import {
  classifyPlanningWorkType,
  isArchitectAndDesignScope,
  type PlanningWorkType,
} from '../integrations/core/architectural-filter';
import {
  resolvePracticeProfile,
  type PracticeProfile,
} from '../config/practice-profile';
import { downloadEoiDocx, printEoiPdf } from './eoi-export';

interface PlanningRadarViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
  practiceProfile?: PracticeProfile;
}

type RadarTab = 'tenders' | 'planning' | 'saved';
type TimeframeFilter = 'all' | 'month' | 'week';
type ValueFilter = 'all' | 'under30k' | '30kplus';
type StageFilter = 'all' | 'tender' | 'planning';
type ScopeFilter = 'architect_design' | 'all_building';
type PlanningDecisionFilter = 'all' | 'pending' | 'approved' | 'refused';
type PlanningWorkFilter = 'all' | PlanningWorkType;

const SAVED_STORAGE_KEY = 'acm_radar_saved_v1';

function getAuthorityInitials(name?: string): string {
  const words = (name || 'UK')
    .replace(/^(London Borough of|Royal Borough of|City of)\s+/i, '')
    .split(/[\s&/,-]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0 && !/^(of|the|and|for|upon|ltd|llp)$/i.test(w));
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return 'UK';
}

function formatCompactDate(dateStr?: string): string {
  if (!dateStr) return 'Open';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Open';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function formatDeadlineCountdown(dateStr?: string): string {
  if (!dateStr) return 'Pre-Tender / Early Market Notice';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Pre-Tender / Open';
  const formatted = d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const diffDays = Math.ceil((d.getTime() - Date.now()) / (1000 * 3600 * 24));
  if (diffDays < 0) return `Closed · ${formatted}`;
  if (diffDays === 0) return `Closes today · ${formatted}`;
  if (diffDays === 1) return `1 day left · ${formatted}`;
  return `${diffDays} days left · ${formatted}`;
}

export function PlanningRadarView({
  clientId = 'demo-architect',
  practiceProfile,
}: PlanningRadarViewProps) {
  const [activeTab, setActiveTab] = useState<RadarTab>('tenders');
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('all');
  const [valueFilter, setValueFilter] = useState<ValueFilter>('all');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('architect_design');
  const [boroughFilter, setBoroughFilter] = useState<string>('all');
  const [planningDecisionFilter, setPlanningDecisionFilter] = useState<PlanningDecisionFilter>('all');
  const [planningWorkFilter, setPlanningWorkFilter] = useState<PlanningWorkFilter>('all');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [syncErrors, setSyncErrors] = useState<string[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Dossier & Modals state
  const [activeDossierOpportunity, setActiveDossierOpportunity] = useState<Opportunity | null>(null);
  const [activeLetterOpportunity, setActiveLetterOpportunity] = useState<Opportunity | null>(null);
  const [letterBody, setLetterBody] = useState<string>('');
  const [activeEoiOpportunity, setActiveEoiOpportunity] = useState<Opportunity | null>(null);
  const [eoiDraftBody, setEoiDraftBody] = useState<string>('');
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [dispatchedMap, setDispatchedMap] = useState<Record<string, boolean>>({});
  const [eoiPreparedMap, setEoiPreparedMap] = useState<Record<string, boolean>>({});
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});

  const profile = practiceProfile ?? resolvePracticeProfile(clientId);
  const practiceName = profile.practiceName;
  const ribaReg = profile.ribaReg;
  const practiceAddress = profile.address;
  const practicePhone = profile.phone;
  const practiceEmail = profile.email;
  const principalName = profile.principalName;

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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setSavedMap(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'tenders' || tabParam === 'planning' || tabParam === 'saved') {
      setActiveTab(tabParam);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('acm:radar-tab-change', { detail: activeTab }));
  }, [activeTab]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('acm:radar-sync-state', { detail: syncing }));
  }, [syncing]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onTabSelect = (e: Event) => {
      const tab = (e as CustomEvent<RadarTab>).detail;
      if (tab === 'tenders' || tab === 'planning' || tab === 'saved') {
        setActiveTab(tab);
        setCurrentPage(1);
      }
    };
    const onSyncReq = () => {
      void handleSyncFresh();
    };
    const onSearchSync = (e: Event) => {
      const q = (e as CustomEvent<string>).detail;
      if (typeof q === 'string') {
        setSearchQuery(q);
        setCurrentPage(1);
      }
    };
    window.addEventListener('acm:radar-tab-select', onTabSelect);
    window.addEventListener('acm:radar-sync-request', onSyncReq);
    window.addEventListener('acm:radar-search-sync', onSearchSync);
    return () => {
      window.removeEventListener('acm:radar-tab-select', onTabSelect);
      window.removeEventListener('acm:radar-sync-request', onSyncReq);
      window.removeEventListener('acm:radar-search-sync', onSearchSync);
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('acm:radar-search-state', { detail: searchQuery }));
  }, [searchQuery]);

  const toggleSaved = (id: string) => {
    setSavedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  };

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
  const savedOpportunities = opportunities.filter(
    (o) => Boolean(savedMap[o.id] || eoiPreparedMap[o.id] || dispatchedMap[o.id])
  );

  const currentList =
    activeTab === 'tenders'
      ? tenders
      : activeTab === 'planning'
        ? planningNotices
        : savedOpportunities;

  // Apply Stage + Architecture (71*) + Value filters (Tenders tab) + Timeframe + Search
  const nowMs = Date.now();
  const filteredOpportunities = currentList.filter((op) => {
    // 1. Stage filter (Tenders only)
    if (activeTab === 'tenders' && stageFilter !== 'all') {
      const opStage =
        op.procurementStage ||
        (op.tags?.some((t) => t.toLowerCase().includes('planning')) ? 'planning' : 'tender');
      if (opStage !== stageFilter) return false;
    }

    // 2. Architectural Scope Pill (Tenders only)
    if (activeTab === 'tenders' && scopeFilter === 'architect_design') {
      if (!isArchitectAndDesignScope(op)) return false;
    }

    // 3. Value filter (Tenders only, strictly using ceiling value stored in op.value)
    if (activeTab === 'tenders' && valueFilter !== 'all') {
      const val = op.value;
      if (valueFilter === 'under30k') {
        if (typeof val !== 'number' || val <= 0 || val > 30000) return false;
      } else if (valueFilter === '30kplus') {
        if (typeof val === 'number' && val > 0 && val <= 30000) return false;
      }
    }

    // 3B. Planning-Specific Filters (London Planning Submissions tab)
    if (activeTab === 'planning') {
      if (boroughFilter !== 'all') {
        const b = op.geo?.borough || 'Greater London';
        if (b !== boroughFilter) return false;
      }
      if (planningDecisionFilter !== 'all') {
        if (op.status !== planningDecisionFilter) return false;
      }
      if (planningWorkFilter !== 'all') {
        if (classifyPlanningWorkType(op.summary) !== planningWorkFilter) return false;
      }
    }

    // 4. Timeframe filter
    if (timeframe !== 'all') {
      const refDateStr =
        op.kind === 'tender' ? op.firstSeenAt || op.deadline : op.deadline || op.firstSeenAt;
      if (refDateStr) {
        const itemMs = new Date(refDateStr).getTime();
        if (!Number.isNaN(itemMs)) {
          const diffDays = Math.abs(nowMs - itemMs) / (1000 * 3600 * 24);
          if (timeframe === 'week' && diffDays > 7) return false;
          if (timeframe === 'month' && diffDays > 30) return false;
        }
      }
    }

    // 5. Search query
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      op.title.toLowerCase().includes(q) ||
      op.summary.toLowerCase().includes(q) ||
      (op.sourceId && op.sourceId.toLowerCase().includes(q)) ||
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

  const formatValueRange = (op: Opportunity) => {
    if (op.valueMin && op.value && op.valueMin < op.value) {
      return `${formatCurrency(op.valueMin)} – ${formatCurrency(op.value)}`;
    }
    return formatCurrency(op.value);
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

  const scopedTenders =
    scopeFilter === 'architect_design'
      ? tenders.filter((t) => isArchitectAndDesignScope(t))
      : tenders;
  const under30kCount = scopedTenders.filter(
    (t) => typeof t.value === 'number' && t.value > 0 && t.value <= 30000
  ).length;
  const archDesignCount = tenders.filter((t) => isArchitectAndDesignScope(t)).length;

  // Compute dynamic Borough + Work Type breakdowns for London Planning Submissions
  const boroughCountsMap = new Map<string, number>();
  const planningWorkCounts: Record<PlanningWorkType, number> = {
    extensions: 0,
    loft_roof: 0,
    new_build: 0,
    heritage: 0,
  };
  for (const p of planningNotices) {
    const b = p.geo?.borough || 'Greater London';
    boroughCountsMap.set(b, (boroughCountsMap.get(b) || 0) + 1);
    const wt = classifyPlanningWorkType(p.summary);
    planningWorkCounts[wt] += 1;
  }
  const boroughOptions = Array.from(boroughCountsMap.entries()).sort((a, b) => b[1] - a[1]);

  const buildPageNumbers = (cur: number, total: number): Array<number | 'ellipsis'> => {
    if (total <= 7) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    const pages: Array<number | 'ellipsis'> = [1];
    if (cur > 3) pages.push('ellipsis');
    const start = Math.max(2, cur - 1);
    const end = Math.min(total - 1, cur + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (cur < total - 2) pages.push('ellipsis');
    pages.push(total);
    return pages;
  };

  const renderPaginationFooter = (unitLabel: string) => (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 lg:px-6 py-3.5 lg:py-4 rounded-2xl border border-[#E5E3DC] bg-white text-xs text-[#57554F]">
      <p className="truncate">
        Showing <strong className="text-[#141413]">{startIndex + 1}</strong>–
        <strong className="text-[#141413]">
          {Math.min(startIndex + itemsPerPage, filteredOpportunities.length)}
        </strong>{' '}
        of <strong className="text-[#141413]">{filteredOpportunities.length}</strong> {unitLabel}
      </p>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={validCurrentPage === 1}
          aria-label="Previous page"
          className="p-1.5 rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] hover:bg-white disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Numbered page pills on Desktop */}
        <div className="hidden sm:flex items-center gap-1">
          {buildPageNumbers(validCurrentPage, totalPages).map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-1.5 text-[#8C887F]">
                ...
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => setCurrentPage(entry)}
                className={`min-w-[28px] h-7 px-2 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer ${
                  entry === validCurrentPage
                    ? 'bg-[#1E3832] text-white'
                    : 'bg-[#FAF9F5] text-[#57554F] border border-[#E5E3DC] hover:text-[#141413]'
                }`}
              >
                {entry}
              </button>
            )
          )}
        </div>

        {/* Compact page label on narrow mobile */}
        <span className="sm:hidden font-mono text-xs font-semibold px-1.5">
          {validCurrentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={validCurrentPage === totalPages}
          aria-label="Next page"
          className="p-1.5 rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] hover:bg-white disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const handleDownloadWordEoi = async () => {
    if (!activeEoiOpportunity) return;
    setExportingDocx(true);
    try {
      await downloadEoiDocx(
        `eoi-${activeEoiOpportunity.id || 'tender'}.docx`,
        eoiDraftBody,
        {
          practiceName,
          ribaReg,
          practiceAddress,
          practicePhone,
          practiceEmail,
          principalName,
          projectTitle: activeEoiOpportunity.title,
          authorityName: activeEoiOpportunity.buyerOrApplicant || 'UK Contracting Authority',
          referenceId: activeEoiOpportunity.sourceId || activeEoiOpportunity.id,
        }
      );
    } finally {
      setExportingDocx(false);
    }
  };

  return (
    <div className="space-y-3 lg:space-y-5 min-w-0">
      {/* 1. ALOS-Inspired Flat Executive Page Header (hidden on mobile <1024px where 52px sticky bar shows) */}
      <div className="hidden lg:flex flex-row items-end justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Live UK Planning &amp; Procurement Feeds
            </span>
            {fetchedAt && (
              <span className="text-[11px] font-mono text-[#8C887F]">
                · Synced {new Date(fetchedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          <h2 className="font-sans text-2xl xl:text-[26px] font-extrabold text-[#141413] tracking-tight">
            Planning &amp; Public Procurement Radar
          </h2>
          <p className="text-xs text-[#57554F]">
            Live architectural commissions and Greater London planning applications.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSyncFresh}
            disabled={syncing}
            className="px-4 py-2.5 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#152A25] disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
          >
            <RotateCw className={`w-3.5 h-3.5 text-[#E2A03F] ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing Live Registers...' : 'Refresh Live Feeds'}</span>
          </button>
        </div>
      </div>

      {/* Upstream API Warning / Retry Banner */}
      {syncErrors.length > 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#92400E]">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold">Upstream UK Register Notice</p>
              <p className="text-[#92400E]/90">{syncErrors.join(' · ')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncFresh}
            disabled={syncing}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-[#F59E0B]/40 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7] transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            Retry Live Sync
          </button>
        </div>
      )}

      {/* 2A. Compact Mobile Search + Single Horizontal Scrollable Filter Pill Strip (<1024px) */}
      <div className="lg:hidden space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              activeTab === 'planning'
                ? 'Search address, borough, scope...'
                : 'Search project title, authority, postcode...'
            }
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-[#E5E3DC] rounded-2xl text-xs text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832] shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C887F] hover:text-[#141413]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {activeTab === 'tenders' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setScopeFilter('architect_design');
                  setCurrentPage(1);
                }}
                aria-pressed={scopeFilter === 'architect_design'}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  scopeFilter === 'architect_design'
                    ? 'bg-[#1E3832] text-white border-[#1E3832]'
                    : 'bg-white text-[#57554F] border-[#E5E3DC]'
                }`}
              >
                Architect &amp; Design Only · {archDesignCount}
              </button>
              <button
                type="button"
                onClick={() => {
                  setScopeFilter('all_building');
                  setCurrentPage(1);
                }}
                aria-pressed={scopeFilter === 'all_building'}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  scopeFilter === 'all_building'
                    ? 'bg-[#1E3832] text-white border-[#1E3832]'
                    : 'bg-white text-[#57554F] border-[#E5E3DC]'
                }`}
              >
                All Building &amp; Construction · {tenders.length}
              </button>
              <button
                type="button"
                onClick={() => {
                  setValueFilter((prev) => (prev === 'under30k' ? 'all' : 'under30k'));
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  valueFilter === 'under30k'
                    ? 'bg-[#E2A03F] text-[#141413] border-[#E2A03F]'
                    : 'bg-white text-[#57554F] border-[#E5E3DC]'
                }`}
              >
                Under £30k · {under30kCount}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStageFilter((prev) => (prev === 'tender' ? 'all' : 'tender'));
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  stageFilter === 'tender'
                    ? 'bg-[#1E3832] text-white border-[#1E3832]'
                    : 'bg-white text-[#57554F] border-[#E5E3DC]'
                }`}
              >
                Open Tender
              </button>
              <button
                type="button"
                onClick={() => {
                  setStageFilter((prev) => (prev === 'planning' ? 'all' : 'planning'));
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  stageFilter === 'planning'
                    ? 'bg-[#1E3832] text-white border-[#1E3832]'
                    : 'bg-white text-[#57554F] border-[#E5E3DC]'
                }`}
              >
                Pre-Tender
              </button>
            </>
          )}
          {activeTab === 'planning' && (
            <>
              <select
                value={boroughFilter}
                onChange={(e) => {
                  setBoroughFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by London borough"
                className="px-3 py-1.5 rounded-full text-[11px] font-bold border border-[#E5E3DC] bg-white text-[#141413] shrink-0 cursor-pointer"
              >
                <option value="all">All Boroughs · {planningNotices.length}</option>
                {boroughOptions.map(([bName, count]) => (
                  <option key={bName} value={bName}>
                    {bName} ({count})
                  </option>
                ))}
              </select>
              {(
                [
                  ['extensions', `Extensions · ${planningWorkCounts.extensions}`],
                  ['loft_roof', `Loft & Mansard · ${planningWorkCounts.loft_roof}`],
                  ['new_build', `New Build · ${planningWorkCounts.new_build}`],
                  ['heritage', `Heritage · ${planningWorkCounts.heritage}`],
                ] as const
              ).map(([wKey, wLabel]) => (
                <button
                  key={wKey}
                  type="button"
                  onClick={() => {
                    setPlanningWorkFilter((prev) => (prev === wKey ? 'all' : wKey));
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    planningWorkFilter === wKey
                      ? 'bg-[#1E3832] text-white border-[#1E3832]'
                      : 'bg-white text-[#57554F] border-[#E5E3DC]'
                  }`}
                >
                  {wLabel}
                </button>
              ))}
              {(
                [
                  ['pending', 'Pending'],
                  ['approved', 'Approved'],
                ] as const
              ).map(([dKey, dLabel]) => (
                <button
                  key={dKey}
                  type="button"
                  onClick={() => {
                    setPlanningDecisionFilter((prev) => (prev === dKey ? 'all' : dKey));
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    planningDecisionFilter === dKey
                      ? 'bg-[#E2A03F] text-[#141413] border-[#E2A03F]'
                      : 'bg-white text-[#57554F] border-[#E5E3DC]'
                  }`}
                >
                  {dLabel}
                </button>
              ))}
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setTimeframe((prev) => (prev === 'week' ? 'all' : 'week'));
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              timeframe === 'week'
                ? 'bg-[#1E3832] text-white border-[#1E3832]'
                : 'bg-white text-[#57554F] border-[#E5E3DC]'
            }`}
          >
            This Week
          </button>
          {((activeTab === 'tenders' && (scopeFilter !== 'all_building' || valueFilter !== 'all' || stageFilter !== 'all')) ||
            (activeTab === 'planning' && (boroughFilter !== 'all' || planningWorkFilter !== 'all' || planningDecisionFilter !== 'all')) ||
            timeframe !== 'all' ||
            searchQuery.trim()) && (
            <button
              type="button"
              onClick={() => {
                setScopeFilter('all_building');
                setValueFilter('all');
                setStageFilter('all');
                setBoroughFilter('all');
                setPlanningWorkFilter('all');
                setPlanningDecisionFilter('all');
                setTimeframe('all');
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 2B. Desktop ALOS-Style Filter Card (lg+ — responsive wrap prevents search bar overflow) */}
      <div className="hidden lg:block bg-white p-4 xl:p-5 rounded-2xl border border-[#E5E3DC] shadow-2xs space-y-3.5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary Category Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#FAF9F5] rounded-xl border border-[#E5E3DC] shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('tenders');
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'tenders'
                  ? 'bg-white text-[#141413] shadow-2xs font-extrabold'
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
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'planning'
                  ? 'bg-white text-[#141413] shadow-2xs font-extrabold'
                  : 'text-[#57554F] hover:text-[#141413]'
              }`}
            >
              London Planning Submissions ({planningNotices.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('saved');
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                activeTab === 'saved'
                  ? 'bg-white text-[#141413] shadow-2xs font-extrabold'
                  : 'text-[#57554F] hover:text-[#141413]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-[#E2A03F]" />
              <span>Saved ({savedOpportunities.length})</span>
            </button>
          </div>

          {/* Timeframe Filter + Fluid Search (wraps gracefully inside container without clipping) */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px] justify-end">
            <div className="flex items-center gap-1 p-1 bg-[#FAF9F5] rounded-xl border border-[#E5E3DC] text-[11px] shrink-0">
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
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    timeframe === key
                      ? 'bg-white text-[#141413] shadow-2xs'
                      : 'text-[#8C887F] hover:text-[#141413]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 min-w-[190px] max-w-[280px]">
              <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder={
                  activeTab === 'planning'
                    ? 'Search address, borough, scope...'
                    : 'Search title, authority, postcode...'
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-9 pl-8 pr-7 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] placeholder-[#8C887F] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  aria-label="Clear filter search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C887F] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tenders-Specific Filters: Architectural Scope Pill + Stage Pills + Value Dropdown + Under £30k Chip */}
        {activeTab === 'tenders' && (
          <div className="pt-3 border-t border-[#E5E3DC]/70 flex flex-col gap-3">
            {/* Row 1: Architectural Scope Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] mr-1">
                  Scope:
                </span>
                <div className="inline-flex items-center gap-1 p-1 bg-[#FAF9F5] rounded-full border border-[#E5E3DC]">
                  <button
                    type="button"
                    onClick={() => {
                      setScopeFilter('architect_design');
                      setCurrentPage(1);
                    }}
                    aria-pressed={scopeFilter === 'architect_design'}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      scopeFilter === 'architect_design'
                        ? 'bg-[#1E3832] text-white shadow-2xs'
                        : 'text-[#57554F] hover:text-[#141413]'
                    }`}
                  >
                    <span>Architect &amp; Design Only</span>
                    <span
                      className={`font-mono text-[10px] px-1.5 rounded-full ${
                        scopeFilter === 'architect_design' ? 'bg-white/20 text-white' : 'bg-black/10'
                      }`}
                    >
                      {archDesignCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScopeFilter('all_building');
                      setCurrentPage(1);
                    }}
                    aria-pressed={scopeFilter === 'all_building'}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      scopeFilter === 'all_building'
                        ? 'bg-[#1E3832] text-white shadow-2xs'
                        : 'text-[#57554F] hover:text-[#141413]'
                    }`}
                  >
                    <span>All Building &amp; Construction</span>
                    <span
                      className={`font-mono text-[10px] px-1.5 rounded-full ${
                        scopeFilter === 'all_building' ? 'bg-white/20 text-white' : 'bg-black/10'
                      }`}
                    >
                      {tenders.length}
                    </span>
                  </button>
                </div>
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
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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

            {/* Row 2: Stage Filter Pills */}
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
          </div>
        )}

        {/* Planning-Specific Filters: Work Type + Borough Dropdown + Decision Pills */}
        {activeTab === 'planning' && (
          <div className="pt-3 border-t border-[#E5E3DC]/70 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Architectural Work Type Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] mr-1">
                  Work Type:
                </span>
                {(
                  [
                    ['all', `All Architectural (${planningNotices.length})`],
                    ['extensions', `Extensions & Refurb (${planningWorkCounts.extensions})`],
                    ['loft_roof', `Loft & Mansard (${planningWorkCounts.loft_roof})`],
                    ['new_build', `New Build & C3 (${planningWorkCounts.new_build})`],
                    ['heritage', `Listed & Heritage (${planningWorkCounts.heritage})`],
                  ] as const
                ).map(([wKey, wLabel]) => (
                  <button
                    key={wKey}
                    type="button"
                    onClick={() => {
                      setPlanningWorkFilter(wKey);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      planningWorkFilter === wKey
                        ? 'bg-[#1E3832] text-white border-[#1E3832]'
                        : 'bg-[#FAF9F5] text-[#57554F] border-[#E5E3DC] hover:text-[#141413]'
                    }`}
                  >
                    {wLabel}
                  </button>
                ))}
              </div>

              {/* London Borough Dropdown */}
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="planning-borough-filter"
                  className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]"
                >
                  Borough:
                </label>
                <select
                  id="planning-borough-filter"
                  value={boroughFilter}
                  onChange={(e) => {
                    setBoroughFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-xs font-semibold text-[#141413] focus:outline-none focus:ring-1 focus:ring-[#1E3832] cursor-pointer max-w-[220px]"
                >
                  <option value="all">All London Boroughs ({planningNotices.length})</option>
                  {boroughOptions.map(([bName, count]) => (
                    <option key={bName} value={bName}>
                      {bName} ({count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Planning Decision Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] mr-1">
                Decision:
              </span>
              {(
                [
                  ['all', 'All Decisions'],
                  ['pending', 'Pending Decision'],
                  ['approved', 'Approved'],
                  ['refused', 'Refused'],
                ] as const
              ).map(([dKey, dLabel]) => (
                <button
                  key={dKey}
                  type="button"
                  onClick={() => {
                    setPlanningDecisionFilter(dKey);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    planningDecisionFilter === dKey
                      ? 'bg-[#E2A03F] text-[#141413] border-[#E2A03F]'
                      : 'bg-[#FAF9F5] text-[#57554F] border-[#E5E3DC] hover:text-[#141413]'
                  }`}
                >
                  {dLabel}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Loading / Empty / Responsive Data Views */}
      {loading ? (
        <div className="bg-white p-14 rounded-3xl border border-[#E5E3DC] text-center space-y-3">
          <RotateCw className="w-6 h-6 text-[#1E3832] animate-spin mx-auto" />
          <p className="text-xs text-[#57554F] font-semibold">
            Fetching live notices from Find a Tender, Contracts Finder, and Greater London planning registers...
          </p>
        </div>
      ) : paginatedItems.length === 0 ? (
        <div className="bg-white p-10 sm:p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#8C887F] mx-auto flex items-center justify-center shadow-xs">
            <Inbox className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-bold text-[#141413] text-base">
              {activeTab === 'saved'
                ? 'No Saved Opportunities Yet'
                : `No Live ${activeTab === 'tenders' ? 'Public Tenders' : 'London Planning Notices'} Match Filters`}
            </h3>
            <p className="text-xs text-[#57554F] leading-relaxed">
              {activeTab === 'saved'
                ? 'Tap the bookmark icon on any tender or planning submission to save it here for quick access.'
                : 'Adjust your stage, value, or search filters—or refresh the live UK planning and tender feeds.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {(scopeFilter !== 'all_building' ||
              valueFilter !== 'all' ||
              stageFilter !== 'all' ||
              boroughFilter !== 'all' ||
              planningWorkFilter !== 'all' ||
              planningDecisionFilter !== 'all' ||
              searchQuery.trim() ||
              timeframe !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setScopeFilter('all_building');
                  setValueFilter('all');
                  setStageFilter('all');
                  setBoroughFilter('all');
                  setPlanningWorkFilter('all');
                  setPlanningDecisionFilter('all');
                  setTimeframe('all');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                className="px-4 py-2 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] text-xs font-bold text-[#141413] hover:bg-white cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            {activeTab !== 'saved' && (
              <button
                type="button"
                onClick={handleSyncFresh}
                disabled={syncing}
                className="px-5 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] cursor-pointer inline-flex items-center gap-2"
              >
                <RotateCw className={`w-3.5 h-3.5 text-[#E2A03F] ${syncing ? 'animate-spin' : ''}`} />
                <span>Retry Live Sync</span>
              </button>
            )}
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

                  const isSaved = Boolean(savedMap[op.id]);
                  const isPlanningStage =
                    op.procurementStage === 'planning' ||
                    op.tags?.some((t) => t.toLowerCase().includes('planning'));

                  return (
                    <tr
                      key={op.id}
                      onClick={() => setActiveDossierOpportunity(op)}
                      className="hover:bg-[#FAF9F5]/80 transition-colors group cursor-pointer"
                    >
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
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isPlanningStage ? 'bg-[#D97706]' : 'bg-[#10B981]'}`} />
                          <span className="whitespace-nowrap truncate">{deadlineFormatted}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 pl-2.5 pr-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleSaved(op.id)}
                            className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                              isSaved
                                ? 'text-[#E2A03F] bg-[#FFFBEB]'
                                : 'text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5]'
                            }`}
                            title={isSaved ? 'Remove from Saved' : 'Bookmark opportunity'}
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark opportunity'}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#E2A03F]' : ''}`} />
                          </button>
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

          {/* WhatsApp-Inspired Mobile Inbox Rows (< lg) */}
          <div className="lg:hidden bg-white rounded-2xl border border-[#E5E3DC] divide-y divide-[#E5E3DC] overflow-hidden shadow-2xs">
            {paginatedItems.map((op) => {
              const authority = op.buyerOrApplicant || 'UK Public Sector';
              const initials = getAuthorityInitials(authority);
              const isPlanningStage =
                op.procurementStage === 'planning' ||
                op.tags?.some((t) => t.toLowerCase().includes('planning'));
              const compactDate = op.deadline ? formatCompactDate(op.deadline) : 'Pre-Tender';
              const isPrepared = eoiPreparedMap[op.id];
              const isSaved = savedMap[op.id];

              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setActiveDossierOpportunity(op)}
                  className="w-full text-left px-3.5 py-3 flex items-start gap-3 active:bg-[#FAF9F5] hover:bg-[#FAF9F5]/70 transition-colors cursor-pointer"
                >
                  {/* 2-Letter Authority Avatar + Stage Ring */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-xs font-bold border-2 mt-0.5 ${
                      isPlanningStage
                        ? 'bg-[#FFFBEB] text-[#92400E] border-[#F59E0B]'
                        : 'bg-[#ECFDF5] text-[#065F46] border-[#10B981]'
                    }`}
                  >
                    {initials}
                  </div>

                  {/* Inbox Message Body */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#57554F] truncate">
                        {authority}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] font-bold text-[#10B981] whitespace-nowrap">
                          {formatCurrency(op.value)}
                        </span>
                        <span className="text-[10px] font-mono text-[#8C887F] whitespace-nowrap">
                          {compactDate}
                        </span>
                      </div>
                    </div>

                    <p className="text-[13px] font-bold text-[#141413] leading-snug line-clamp-2 mt-0.5">
                      {op.title}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-[11px] text-[#57554F] truncate">
                        {[
                          op.postcode || op.geo?.borough,
                          isPrepared ? 'EOI Drafted ✓' : op.summary,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        {isSaved && <Bookmark className="w-3 h-3 text-[#E2A03F] fill-[#E2A03F]" />}
                        <ChevronRight className="w-4 h-4 text-[#8C887F]" />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Shared Pagination Footer */}
          {renderPaginationFooter('live public tenders')}
        </div>
      ) : activeTab === 'planning' ? (
        /* ================= GLA LONDON PLANNING SUBMISSIONS (Desktop table-fixed + Mobile WhatsApp Inbox) ================= */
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
                  const isSaved = Boolean(savedMap[op.id]);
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
                    <tr
                      key={op.id}
                      onClick={() => setActiveDossierOpportunity(op)}
                      className="hover:bg-[#FAF9F5]/80 transition-colors group cursor-pointer"
                    >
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

                      <td className="py-4 pl-2.5 pr-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleSaved(op.id)}
                            className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                              isSaved
                                ? 'text-[#E2A03F] bg-[#FFFBEB]'
                                : 'text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5]'
                            }`}
                            title={isSaved ? 'Remove from Saved' : 'Bookmark application'}
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark application'}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#E2A03F]' : ''}`} />
                          </button>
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

          {/* WhatsApp-Inspired Mobile Inbox Rows (< lg) */}
          <div className="lg:hidden bg-white rounded-2xl border border-[#E5E3DC] divide-y divide-[#E5E3DC] overflow-hidden shadow-2xs">
            {paginatedItems.map((op) => {
              const isDispatched = dispatchedMap[op.id];
              const isSaved = savedMap[op.id];
              const borough = op.geo?.borough || 'London Borough';
              const initials = getAuthorityInitials(borough);
              const compactDate = op.deadline ? formatCompactDate(op.deadline) : 'Recent';
              const dec = getPlanningDecisionInfo(op);
              const isApproved = dec.label === 'Approved';

              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setActiveDossierOpportunity(op)}
                  className="w-full text-left px-3.5 py-3 flex items-start gap-3 active:bg-[#FAF9F5] hover:bg-[#FAF9F5]/70 transition-colors cursor-pointer"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-xs font-bold border-2 mt-0.5 ${
                      isApproved
                        ? 'bg-[#ECFDF5] text-[#065F46] border-[#10B981]'
                        : 'bg-[#FFFBEB] text-[#92400E] border-[#F59E0B]'
                    }`}
                  >
                    {initials}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#57554F] truncate">
                        {borough} · {op.postcode || 'London'}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            isApproved ? 'text-[#10B981]' : 'text-[#D97706]'
                          }`}
                        >
                          {dec.label}
                        </span>
                        <span className="text-[10px] font-mono text-[#8C887F] whitespace-nowrap">
                          {compactDate}
                        </span>
                      </div>
                    </div>

                    <p className="text-[13px] font-bold text-[#141413] leading-snug line-clamp-2 mt-0.5">
                      {op.address || op.title}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-[11px] text-[#57554F] truncate">
                        {isDispatched ? 'Letter Sent ✓ · ' : ''}
                        {op.summary}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        {isSaved && <Bookmark className="w-3 h-3 text-[#E2A03F] fill-[#E2A03F]" />}
                        <ChevronRight className="w-4 h-4 text-[#8C887F]" />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Shared Pagination Footer */}
          {renderPaginationFooter('London planning submissions')}
        </div>
      ) : (
        /* ================= SAVED / DRAFTED SHORTLIST (Desktop Table + Mobile WhatsApp Inbox) ================= */
        <div className="space-y-4">
          <div className="hidden lg:block bg-white rounded-3xl border border-[#E5E3DC] shadow-xs overflow-hidden">
            <table className="table-fixed w-full text-left text-xs">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[20%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[22%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-[#E5E3DC] bg-[#FAF9F5] text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
                  <th className="py-4 pl-5 pr-2.5 font-semibold">Saved Opportunity</th>
                  <th className="py-4 px-2.5 font-semibold">Authority / Borough</th>
                  <th className="py-4 px-2.5 font-semibold">Location</th>
                  <th className="py-4 px-2.5 font-semibold">Value / Status</th>
                  <th className="py-4 pl-2.5 pr-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DC]">
                {paginatedItems.map((op) => {
                  const isTender = op.kind === 'tender';
                  const isPrepared = isTender ? eoiPreparedMap[op.id] : dispatchedMap[op.id];
                  const portalUrl = getNoticeUrl(op);
                  return (
                    <tr
                      key={op.id}
                      onClick={() => setActiveDossierOpportunity(op)}
                      className="hover:bg-[#FAF9F5]/80 transition-colors group cursor-pointer"
                    >
                      <td className="py-4 pl-5 pr-2.5">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">
                            {isTender ? 'Public Tender' : 'London Planning'}
                          </span>
                        </div>
                        <p className="font-bold text-sm text-[#141413] truncate group-hover:text-[#1E3832]">
                          {isTender ? op.title : op.address || op.title}
                        </p>
                      </td>
                      <td className="py-4 px-2.5 text-[#57554F] truncate">
                        {op.buyerOrApplicant || op.geo?.borough || 'UK Authority'}
                      </td>
                      <td className="py-4 px-2.5 font-mono text-[#57554F] truncate">
                        {op.postcode || op.geo?.borough || 'UK'}
                      </td>
                      <td className="py-4 px-2.5 font-bold text-[#10B981] whitespace-nowrap">
                        {isTender ? formatCurrency(op.value) : getPlanningDecisionInfo(op).label}
                      </td>
                      <td className="py-4 pl-2.5 pr-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleSaved(op.id)}
                            className="p-1.5 rounded-lg text-[#E2A03F] bg-[#FFFBEB] hover:bg-[#FEF3C7] cursor-pointer"
                            title="Remove Bookmark"
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-[#E2A03F]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => (isTender ? handleOpenEoi(op) : handleOpenLetter(op))}
                            className="px-2.5 py-1.5 rounded-xl bg-[#1E3832] text-white text-[11px] font-bold hover:bg-[#2A4D45] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Send className="w-3 h-3 text-[#E2A03F]" />
                            <span>
                              {isTender
                                ? isPrepared
                                  ? 'Drafted ✓'
                                  : 'Prepare EOI'
                                : isPrepared
                                  ? 'Sent ✓'
                                  : 'Letter'}
                            </span>
                          </button>
                          <a
                            href={portalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-[#8C887F] hover:text-[#141413]"
                            title="Open GOV.UK Notice"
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

          {/* Mobile Saved Inbox */}
          <div className="lg:hidden bg-white rounded-2xl border border-[#E5E3DC] divide-y divide-[#E5E3DC] overflow-hidden shadow-2xs">
            {paginatedItems.map((op) => {
              const isTender = op.kind === 'tender';
              const authority = op.buyerOrApplicant || op.geo?.borough || 'UK Public Sector';
              const initials = getAuthorityInitials(authority);
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setActiveDossierOpportunity(op)}
                  className="w-full text-left px-3.5 py-3 flex items-start gap-3 active:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-xs font-bold border-2 mt-0.5 bg-[#FFFBEB] text-[#92400E] border-[#E2A03F]">
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#57554F] truncate">
                        {authority}
                      </span>
                      <span className="text-[11px] font-bold text-[#10B981] shrink-0">
                        {isTender ? formatCurrency(op.value) : getPlanningDecisionInfo(op).label}
                      </span>
                    </div>
                    <p className="text-[13px] font-bold text-[#141413] leading-snug line-clamp-2 mt-0.5">
                      {isTender ? op.title : op.address || op.title}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-[11px] text-[#57554F] truncate">{op.summary}</p>
                      <ChevronRight className="w-4 h-4 text-[#8C887F] shrink-0" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Dedicated Contract & Planning Dossier Drawer */}
      {activeDossierOpportunity && (() => {
        const op = activeDossierOpportunity;
        const isTender = op.kind === 'tender';
        const noticeUrl = getNoticeUrl(op);
        const isSaved = Boolean(savedMap[op.id]);
        const isPrepared = isTender ? eoiPreparedMap[op.id] : dispatchedMap[op.id];
        const stageInfo = isTender ? getTenderStageInfo(op) : getPlanningDecisionInfo(op);
        const docs: Array<{ title?: string; url: string; documentType?: string; format?: string }> =
          op.tenderDocuments && op.tenderDocuments.length > 0
            ? op.tenderDocuments
            : (op.documents || []).map((url, idx) => ({
                title: `Tender Document ${idx + 1}`,
                url,
              }));

        return (
          <div
            className="fixed inset-0 z-50 bg-[#141413]/55 backdrop-blur-xs flex justify-end animate-in fade-in"
            onClick={() => setActiveDossierOpportunity(null)}
          >
            <div
              className="bg-white w-full sm:max-w-xl h-full flex flex-col border-l border-[#E5E3DC] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Dossier Sticky Top Bar */}
              <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#E5E3DC] bg-[#FAF9F5] shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveDossierOpportunity(null)}
                    className="p-1.5 -ml-1 rounded-xl text-[#57554F] hover:text-[#141413] hover:bg-white transition-colors cursor-pointer"
                    aria-label="Close dossier"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${stageInfo.badgeClass}`}
                      >
                        {stageInfo.label}
                      </span>
                      <span className="text-[10px] font-mono text-[#8C887F] truncate">
                        {op.sourceId || op.id}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSaved(op.id)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]'
                        : 'bg-white border-[#E5E3DC] text-[#57554F] hover:text-[#141413]'
                    }`}
                    title={isSaved ? 'Bookmarked' : 'Save Opportunity'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#E2A03F] text-[#E2A03F]' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDossierOpportunity(null)}
                    className="hidden sm:inline-flex p-2 rounded-xl text-[#8C887F] hover:text-[#141413] hover:bg-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Dossier Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white">
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#1E3832] font-bold">
                    {isTender
                      ? op.source === 'find-tender.service.gov.uk'
                        ? 'Find a Tender Service'
                        : 'GOV.UK Contracts Finder'
                      : `${op.geo?.borough || 'London Borough'} Planning Register`}
                  </p>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#141413] leading-snug">
                    {isTender ? op.title : op.address || op.title}
                  </h3>
                  <p className="text-xs font-medium text-[#57554F] flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#8C887F] shrink-0" />
                    <span>{op.buyerOrApplicant || op.geo?.borough || 'UK Public Sector Authority'}</span>
                  </p>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] block">
                      {isTender ? 'Indicative Value' : 'Planning Status'}
                    </span>
                    <span className="text-sm font-extrabold text-[#10B981] mt-0.5 block">
                      {isTender ? formatValueRange(op) : stageInfo.label}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] block">
                      {isTender ? 'Submission Deadline' : 'Date Validated'}
                    </span>
                    <span className="text-xs font-bold text-[#141413] mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#1E3832] shrink-0" />
                      <span>
                        {isTender
                          ? formatDeadlineCountdown(op.deadline)
                          : op.deadline
                            ? formatCompactDate(op.deadline)
                            : 'Recent'}
                      </span>
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] block">
                      Location / Postcode
                    </span>
                    <span className="text-xs font-mono font-bold text-[#141413] mt-0.5 block">
                      {[op.postcode, op.geo?.borough].filter(Boolean).join(' · ') || 'United Kingdom'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] block">
                      {isTender ? 'CPV Classification' : 'Reference ID'}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#141413] mt-0.5 block truncate">
                      {isTender
                        ? op.cpvCodes && op.cpvCodes.length > 0
                          ? op.cpvCodes.join(', ')
                          : 'CPV 71 / 45'
                        : op.sourceId || op.id}
                    </span>
                  </div>
                </div>

                {/* Uncut Full Scope */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C887F]">
                    Full Scope &amp; Brief Details
                  </h4>
                  <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] text-xs text-[#141413] leading-relaxed whitespace-pre-line">
                    {op.summary || op.title}
                  </div>
                </div>

                {/* How to Apply / Submission Details */}
                {(op.submissionMethod ||
                  op.submissionMethodDetails ||
                  op.procurementMethodDetails ||
                  op.selectionCriteria) && (
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C887F]">
                      How to Apply &amp; Procurement Procedure
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2.5 text-xs text-[#141413]">
                      {op.procurementMethodDetails && (
                        <div>
                          <span className="font-bold text-[#1E3832] block">Procedure</span>
                          <p className="text-[#57554F] mt-0.5">{op.procurementMethodDetails}</p>
                        </div>
                      )}
                      {op.submissionMethod && op.submissionMethod.length > 0 && (
                        <div>
                          <span className="font-bold text-[#1E3832] block">Submission Method</span>
                          <p className="text-[#57554F] mt-0.5">{op.submissionMethod.join(', ')}</p>
                        </div>
                      )}
                      {op.submissionMethodDetails && (
                        <div>
                          <span className="font-bold text-[#1E3832] block">Submission Instructions</span>
                          <p className="text-[#57554F] mt-0.5 whitespace-pre-line break-words">
                            {op.submissionMethodDetails}
                          </p>
                        </div>
                      )}
                      {op.selectionCriteria && (
                        <div>
                          <span className="font-bold text-[#1E3832] block">Selection Criteria</span>
                          <p className="text-[#57554F] mt-0.5 whitespace-pre-line">
                            {op.selectionCriteria}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Buyer Contact Information */}
                {op.contacts && op.contacts.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C887F]">
                      Contracting Authority Contact
                    </h4>
                    <div className="space-y-2">
                      {op.contacts.map((contact, idx) => (
                        <div
                          key={`${contact.email || contact.name || idx}`}
                          className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-1.5 text-xs"
                        >
                          {contact.name && (
                            <p className="font-bold text-[#141413]">
                              {contact.name}
                              {contact.role && (
                                <span className="font-normal text-[#8C887F]"> · {contact.role}</span>
                              )}
                            </p>
                          )}
                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}`}
                              className="flex items-center gap-2 text-[#1E3832] hover:underline break-all"
                            >
                              <Mail className="w-3.5 h-3.5 shrink-0" />
                              <span>{contact.email}</span>
                            </a>
                          )}
                          {contact.phone && (
                            <a
                              href={`tel:${contact.phone}`}
                              className="flex items-center gap-2 text-[#57554F] hover:text-[#141413]"
                            >
                              <Phone className="w-3.5 h-3.5 shrink-0" />
                              <span>{contact.phone}</span>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tender Documents */}
                {docs.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C887F]">
                      Official Documents ({docs.length})
                    </h4>
                    <div className="space-y-2">
                      {docs.map((doc, i) => (
                        <a
                          key={`${doc.url}-${i}`}
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] hover:border-[#1E3832] transition-colors text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#141413] truncate">{doc.title}</p>
                            {doc.documentType && (
                              <p className="text-[10px] font-mono text-[#8C887F] uppercase">
                                {doc.documentType}
                              </p>
                            )}
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-[#1E3832] shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dossier Bottom Actions Footer */}
              <div className="p-4 sm:p-5 border-t border-[#E5E3DC] bg-[#FAF9F5] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const target = op;
                    setActiveDossierOpportunity(null);
                    if (isTender) {
                      handleOpenEoi(target);
                    } else {
                      handleOpenLetter(target);
                    }
                  }}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {isTender ? (
                    <>
                      <Send className="w-3.5 h-3.5 text-[#E2A03F]" />
                      <span>{isPrepared ? 'Edit / Export Prepared EOI' : 'Prepare EOI'}</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5 text-[#E2A03F]" />
                      <span>{isPrepared ? 'Edit Neighbour Letter' : 'Prepare Neighbour Letter'}</span>
                    </>
                  )}
                </button>

                <a
                  href={noticeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl bg-white border border-[#E5E3DC] text-[#141413] text-xs font-bold hover:bg-[#F2EFE8] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Validate Contract on GOV.UK</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#1E3832]" />
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 5. Full-Screen Editable Document Canvas: Expression of Interest (EOI) */}
      {activeEoiOpportunity && (
        <div className="fixed inset-0 z-[60] bg-[#FAF9F5] flex flex-col animate-in fade-in">
          {/* Document Top Toolbar */}
          <div className="bg-white border-b border-[#E5E3DC] px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveEoiOpportunity(null)}
                className="p-2 rounded-xl text-[#57554F] hover:text-[#141413] hover:bg-[#FAF9F5] transition-colors cursor-pointer shrink-0"
                aria-label="Back to radar"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h3 className="font-bold text-[#141413] text-sm sm:text-base truncate">
                  Expression of Interest — {activeEoiOpportunity.title}
                </h3>
                <p className="text-[11px] font-mono text-[#8C887F] truncate">
                  {practiceName} · {ribaReg} · Ref {activeEoiOpportunity.sourceId || activeEoiOpportunity.id}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveEoiOpportunity(null)}
              className="p-2 rounded-xl text-[#8C887F] hover:text-[#141413] hover:bg-[#FAF9F5] transition-colors cursor-pointer shrink-0"
              aria-label="Close document"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* A4 Document Paper Canvas */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-8">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#E5E3DC] shadow-sm p-5 sm:p-10 space-y-6">
              {/* Studio Letterhead Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#1E3832] pb-5">
                <div>
                  <h4 className="font-serif text-xl font-bold text-[#1E3832] tracking-tight">
                    {practiceName}
                  </h4>
                  <p className="text-xs font-mono text-[#8C887F] uppercase tracking-wider mt-0.5">
                    {ribaReg}
                  </p>
                  <p className="text-xs text-[#57554F] mt-1">{practiceAddress}</p>
                  <p className="text-xs text-[#57554F]">{practicePhone} · {practiceEmail}</p>
                </div>
                <div className="sm:text-right text-xs text-[#8C887F] font-mono space-y-0.5 shrink-0">
                  <p>Date: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p className="text-[#1E3832] font-bold">
                    Value: {formatValueRange(activeEoiOpportunity)}
                  </p>
                  <p>{activeEoiOpportunity.buyerOrApplicant || 'UK Contracting Authority'}</p>
                </div>
              </div>

              {/* Editable Structured Body */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
                  <span>Editable Submission Document</span>
                  <span>Edit before exporting to Word or PDF</span>
                </div>
                <textarea
                  rows={20}
                  value={eoiDraftBody}
                  onChange={(e) => setEoiDraftBody(e.target.value)}
                  className="w-full p-4 sm:p-5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs sm:text-[13px] font-serif text-[#141413] leading-relaxed focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E3832] min-h-[420px]"
                />
              </div>
            </div>
          </div>

          {/* Sticky Bottom Export & Finalize Bar */}
          <div className="bg-white border-t border-[#E5E3DC] px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyDraft(eoiDraftBody)}
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {copiedDraft ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#8C887F]" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadWordEoi}
                disabled={exportingDocx}
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-white disabled:opacity-60 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#1E3832]" />
                <span>{exportingDocx ? 'Generating .docx...' : 'Download Word (.docx)'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  printEoiPdf(eoiDraftBody, {
                    practiceName,
                    ribaReg,
                    practiceAddress,
                    practicePhone,
                    practiceEmail,
                    principalName,
                    projectTitle: activeEoiOpportunity.title,
                    authorityName:
                      activeEoiOpportunity.buyerOrApplicant || 'UK Contracting Authority',
                    referenceId: activeEoiOpportunity.sourceId || activeEoiOpportunity.id,
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#1E3832]" />
                <span>Download / Print PDF</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleMarkEoiPrepared(activeEoiOpportunity.id)}
              className="px-5 py-2.5 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-2 cursor-pointer shadow-xs ml-auto"
            >
              <CheckCircle2 className="w-4 h-4 text-[#E2A03F]" />
              <span>Mark as Prepared</span>
            </button>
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
