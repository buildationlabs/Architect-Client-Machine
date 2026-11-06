'use client';

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Filter,
  Search,
  X,
  BarChart3,
  ArrowUpDown,
  History,
  Mail,
  Zap,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
} from 'lucide-react';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import {
  compute30DayLeadVelocity,
  computePipelineStageSummary,
  filterLeadsByQualificationStatus,
  isLeadQualified,
  getLeadPriority,
  sortLeadsByPriority,
  buildLeadHistoryTimeline,
  type EnquiryFilterStatus,
  type PipelineStageSummaryItem,
  type LeadPriority,
  type PrioritySortOrder,
  type LeadHistoryEvent,
  type LeadHistoryEventCategory,
} from '../integrations/core/lead-analytics';
import { DownloadLeadReportButton } from './download-lead-report-button';

export {
  compute30DayLeadVelocity,
  computePipelineStageSummary,
  filterLeadsByQualificationStatus,
  getLeadPriority,
  sortLeadsByPriority,
  buildLeadHistoryTimeline,
  type EnquiryFilterStatus,
  type PipelineStageSummaryItem,
  type LeadPriority,
  type PrioritySortOrder,
  type LeadHistoryEvent,
  type LeadHistoryEventCategory,
};

export interface LeadStatusSummaryWidgetProps {
  leads?: ScoredLeadRecord[];
  pipelineStages?: string[];
  accentColor?: string;
  borderColor?: string;
}

export function LeadStatusSummaryWidget({
  leads = [],
  pipelineStages,
  accentColor = '#9E3B24',
  borderColor = '#E2DDD3',
}: LeadStatusSummaryWidgetProps) {
  const stageSummary = useMemo(
    () => computePipelineStageSummary(leads, pipelineStages),
    [leads, pipelineStages]
  );
  const totalLeads = Array.isArray(leads) ? leads.length : 0;
  const activeStageCount = useMemo(
    () =>
      stageSummary
        .filter((s) => !['lost', 'not-a-fit'].includes(s.stage))
        .reduce((acc, s) => acc + s.count, 0),
    [stageSummary]
  );

  return (
    <div
      className="border rounded-2xl bg-white p-6 md:p-8 space-y-6 shadow-xs"
      style={{ borderColor }}
      data-testid="lead-status-summary-widget"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4" style={{ borderColor }}>
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono text-[#9E3B24] uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Pipeline Stage Distribution</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#141413] text-center sm:text-left">
            Lead Status Summary
          </h2>
          <p className="text-xs text-[#57554F]">
            Visual breakdown of captured enquiries across every RIBA client acquisition stage.
          </p>
        </div>

        <div className="flex items-center justify-center sm:justify-end gap-4 font-mono text-xs tabular-nums shrink-0">
          <div className="px-3.5 py-2 rounded-xl border bg-[#FAF9F5]" style={{ borderColor }}>
            <span className="text-[#57554F]">Active Pipeline: </span>
            <strong className="text-[#141413]">{activeStageCount}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl border bg-[#FAF9F5]" style={{ borderColor }}>
            <span className="text-[#57554F]">Total Leads: </span>
            <strong className="text-[#141413]">{totalLeads}</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
        {stageSummary.map((item) => {
          const isExcludedStage = item.stage === 'not-a-fit' || item.stage === 'lost';
          const barColor =
            item.stage === 'won'
              ? '#166534'
              : isExcludedStage
                ? '#8C887F'
                : item.count > 0
                  ? accentColor
                  : '#D5CFC4';

          return (
            <div
              key={item.stage}
              data-testid={`lead-status-stage-${item.stage}`}
              className="border rounded-xl bg-[#FAF9F5] p-4 flex flex-col justify-between gap-3"
              style={{ borderColor }}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#57554F]">
                    {item.stage}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[#141413]">
                    {item.percentage}%
                  </span>
                </div>
                <p className="font-medium text-xs text-[#141413]">{item.label}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between font-mono tabular-nums">
                  <span
                    className="font-serif text-2xl font-semibold text-[#141413]"
                    data-testid={`lead-status-count-${item.stage}`}
                  >
                    {item.count}
                  </span>
                  <span className="text-[11px] text-[#57554F]">
                    {item.count === 1 ? 'lead' : 'leads'}
                  </span>
                </div>

                {/* Small Progress Bar */}
                <div
                  role="progressbar"
                  aria-label={`${item.label} pipeline stage progress`}
                  aria-valuenow={item.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-2 rounded-full bg-[#E8E4DC] overflow-hidden"
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(item.count > 0 ? 8 : 0, item.percentage)}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface LeadVelocityChartProps {
  leads?: ScoredLeadRecord[];
  accentColor?: string;
  borderColor?: string;
}

export function LeadVelocityChart({
  leads = [],
  accentColor = '#9E3B24',
  borderColor = '#E2DDD3',
}: LeadVelocityChartProps) {
  const velocityData = useMemo(() => compute30DayLeadVelocity(leads), [leads]);
  const thirtyDayTotal = useMemo(
    () => velocityData.reduce((acc, item) => acc + item.totalLeads, 0),
    [velocityData]
  );
  const thirtyDayQualified = useMemo(
    () => velocityData.reduce((acc, item) => acc + item.qualifiedLeads, 0),
    [velocityData]
  );
  const dateRangeLabel = useMemo(() => {
    if (velocityData.length === 0) return 'Last 30 Days';
    return `${velocityData[0].label} – ${velocityData[velocityData.length - 1].label}`;
  }, [velocityData]);

  return (
    <div
      className="p-4 flex flex-col justify-between bg-white h-full"
      style={{ borderColor }}
      data-testid="lead-velocity-chart"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
        <div>
          <p className="text-xs font-semibold text-[#141413]">
            30-Day Daily Lead Acquisition Velocity
          </p>
          <p className="text-[11px] text-[#57554F] tabular-nums">
            {dateRangeLabel} · {thirtyDayQualified} Qualified / {thirtyDayTotal} Captured
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#141413]">
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-0.5"
              style={{ backgroundColor: accentColor }}
            />
            Qualified ({thirtyDayQualified})
          </span>
          <span className="inline-flex items-center gap-1 text-[#57554F]">
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-0.5 bg-[#0F1D3A]"
            />
            All ({thirtyDayTotal})
          </span>
        </div>
      </div>

      <div className="h-28 w-full min-w-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={velocityData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 9, fill: '#57554F' }}
              tickLine={false}
              axisLine={{ stroke: '#E2DDD3' }}
              interval={6}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, 'auto']}
              tick={{ fontSize: 9, fill: '#57554F' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#141413',
                border: 'none',
                borderRadius: '8px',
                color: '#FAF9F5',
                fontSize: '11px',
                padding: '6px 10px',
              }}
              itemStyle={{ color: '#FAF9F5', padding: 0 }}
              labelStyle={{ color: '#D0C9BC', marginBottom: '2px', fontWeight: 600 }}
              labelFormatter={(_label, payload) => {
                const point = payload?.[0]?.payload;
                return point?.fullDateLabel || String(_label);
              }}
            />
            <Line
              type="monotone"
              dataKey="totalLeads"
              name="All Captured Leads"
              stroke="#0F1D3A"
              strokeWidth={1.5}
              strokeDasharray="3 2"
              dot={false}
              activeDot={{ r: 3.5 }}
            />
            <Line
              type="monotone"
              dataKey="qualifiedLeads"
              name="Qualified Enquiries"
              stroke={accentColor}
              strokeWidth={2.25}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export interface CapturedEnquiriesSectionProps {
  leads?: ScoredLeadRecord[];
  clientId?: string;
  accentColor?: string;
  borderColor?: string;
  qualificationThreshold?: number;
}

const PRIORITY_STYLES: Record<
  LeadPriority,
  {
    bg: string;
    border: string;
    text: string;
    dot: string;
    rangeLabel: string;
  }
> = {
  High: {
    bg: '#ECFDF3',
    border: '#A7F3D0',
    text: '#166534',
    dot: '#16A34A',
    rangeLabel: '80–100 pts',
  },
  Medium: {
    bg: '#FFF7ED',
    border: '#FED7AA',
    text: '#9A3412',
    dot: '#EA580C',
    rangeLabel: '60–79 pts',
  },
  Low: {
    bg: '#F4F2EC',
    border: '#D5CFC4',
    text: '#57554F',
    dot: '#8C887F',
    rangeLabel: '< 60 pts',
  },
};

export function CapturedEnquiriesSection({
  leads = [],
  clientId = 'demo-architect',
  accentColor = '#9E3B24',
  borderColor = '#E2DDD3',
  qualificationThreshold = 60,
}: CapturedEnquiriesSectionProps) {
  const [statusFilter, setStatusFilter] = useState<EnquiryFilterStatus>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [prioritySort, setPrioritySort] = useState<PrioritySortOrder>('none');
  const [leadOverrides, setLeadOverrides] = useState<
    Record<string, ScoredLeadRecord>
  >({});
  const [quickActionFeedback, setQuickActionFeedback] = useState<string | null>(
    null
  );
  const [busyLeadId, setBusyLeadId] = useState<string | null>(null);
  const [selectedHistoryLeadId, setSelectedHistoryLeadId] = useState<string | null>(
    null
  );
  const [historyCategoryFilter, setHistoryCategoryFilter] = useState<
    'all' | LeadHistoryEventCategory
  >('all');
  const [newManualNoteText, setNewManualNoteText] = useState<string>('');
  const [isSavingNote, setIsSavingNote] = useState<boolean>(false);

  const safeLeads = useMemo(() => {
    const base = Array.isArray(leads) ? leads : [];
    return base.map((item) => leadOverrides[item.id] ?? item);
  }, [leads, leadOverrides]);

  const filteredLeads = useMemo(() => {
    const statusAndSearchFiltered = filterLeadsByQualificationStatus(
      safeLeads,
      statusFilter,
      searchQuery
    );
    return sortLeadsByPriority(statusAndSearchFiltered, prioritySort);
  }, [safeLeads, statusFilter, searchQuery, prioritySort]);

  const qualifiedCount = useMemo(
    () => safeLeads.filter((l) => isLeadQualified(l)).length,
    [safeLeads]
  );
  const excludedCount = safeLeads.length - qualifiedCount;

  const priorityCounts = useMemo(() => {
    const counts: Record<LeadPriority, number> = { High: 0, Medium: 0, Low: 0 };
    for (const l of safeLeads) {
      counts[getLeadPriority(l.score)] += 1;
    }
    return counts;
  }, [safeLeads]);

  const activeHistoryLead = useMemo(() => {
    if (!selectedHistoryLeadId) return null;
    return safeLeads.find((l) => l.id === selectedHistoryLeadId) ?? null;
  }, [safeLeads, selectedHistoryLeadId]);

  const activeLeadTimeline = useMemo(() => {
    if (!activeHistoryLead) return [];
    const allEvents = buildLeadHistoryTimeline(activeHistoryLead);
    if (historyCategoryFilter === 'all') return allEvents;
    return allEvents.filter((evt) => evt.category === historyCategoryFilter);
  }, [activeHistoryLead, historyCategoryFilter]);

  function cyclePrioritySort() {
    setPrioritySort((prev) =>
      prev === 'none'
        ? 'high-to-low'
        : prev === 'high-to-low'
          ? 'low-to-high'
          : 'none'
    );
  }

  async function handleQuickAction(lead: ScoredLeadRecord, action: string) {
    if (!action) return;
    setBusyLeadId(lead.id);
    setQuickActionFeedback(null);

    const clientName = lead.submission?.name || lead.id;
    const clientEmail = lead.submission?.email || 'client';

    let nextStage: string | undefined;
    let sendFollowUpEmail = false;
    let noteText = '';
    let feedbackMessage = '';

    switch (action) {
      case 'mark-contacted':
        nextStage = 'contacted';
        noteText = `Quick Action: Marked ${clientName} as Contacted.`;
        feedbackMessage = `Marked "${clientName}" as Contacted (stage updated to contacted).`;
        break;
      case 'send-followup-email':
        sendFollowUpEmail = true;
        if (lead.status === 'new') {
          nextStage = 'contacted';
        }
        noteText = `Quick Action: Dispatched follow-up email to ${clientEmail}.`;
        feedbackMessage = `Follow-up email dispatched to ${clientName} (${clientEmail}).`;
        break;
      case 'book-consultation':
        nextStage = 'consultation';
        noteText = `Quick Action: Moved ${clientName} to Consultation Booked.`;
        feedbackMessage = `Updated "${clientName}" to Consultation stage.`;
        break;
      case 'send-proposal':
        nextStage = 'proposal';
        noteText = `Quick Action: Moved ${clientName} to RIBA Fee Proposal stage.`;
        feedbackMessage = `Updated "${clientName}" to Proposal stage.`;
        break;
      case 'mark-won':
        nextStage = 'won';
        noteText = `Quick Action: Marked ${clientName} commission as Won.`;
        feedbackMessage = `Marked "${clientName}" commission as Won.`;
        break;
      case 'archive-not-a-fit':
        nextStage = 'not-a-fit';
        noteText = `Quick Action: Archived ${clientName} as Not a Fit.`;
        feedbackMessage = `Archived "${clientName}" (Not a Fit).`;
        break;
      default:
        setBusyLeadId(null);
        return;
    }

    const nowIso = new Date().toISOString();
    const existingActivities = Array.isArray(lead.activities)
      ? lead.activities
      : [];
    const appendedActivity: ScoredLeadRecord['activities'][number] = {
      id: `act-local-${nowIso}`,
      type: sendFollowUpEmail ? 'email-sent' : 'status-change',
      actor: 'Principal Quick Action',
      content: noteText,
      timestamp: nowIso,
    };

    // Optimistic local state update including history log activity
    setLeadOverrides((prev) => ({
      ...prev,
      [lead.id]: {
        ...lead,
        status: nextStage ?? lead.status,
        updatedAt: nowIso,
        activities: [...existingActivities, appendedActivity],
      },
    }));

    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          status: nextStage,
          note: noteText,
          sendFollowUpEmail,
          actor: 'Principal Quick Action',
        }),
      });
      const data = await res.json();
      if (data.ok && data.lead) {
        const updated = data.lead as ScoredLeadRecord;
        setLeadOverrides((prev) => ({
          ...prev,
          [lead.id]: updated,
        }));
      }
      setQuickActionFeedback(feedbackMessage);
    } catch {
      setQuickActionFeedback(feedbackMessage);
    } finally {
      setBusyLeadId(null);
    }
  }

  async function handleAddManualHistoryNote(e: React.FormEvent) {
    e.preventDefault();
    if (!activeHistoryLead) return;
    const trimmed = newManualNoteText.trim();
    if (!trimmed) return;

    setIsSavingNote(true);
    const nowIso = new Date().toISOString();
    const existingActivities = Array.isArray(activeHistoryLead.activities)
      ? activeHistoryLead.activities
      : [];
    const optimisticActivity: ScoredLeadRecord['activities'][number] = {
      id: `note-manual-${nowIso}`,
      type: 'note',
      actor: 'Studio Principal',
      content: trimmed,
      timestamp: nowIso,
    };

    setLeadOverrides((prev) => ({
      ...prev,
      [activeHistoryLead.id]: {
        ...activeHistoryLead,
        updatedAt: nowIso,
        activities: [...existingActivities, optimisticActivity],
      },
    }));
    setNewManualNoteText('');

    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: activeHistoryLead.id,
          note: trimmed,
          actor: 'Studio Principal',
        }),
      });
      const data = await res.json();
      if (data.ok && data.lead) {
        setLeadOverrides((prev) => ({
          ...prev,
          [activeHistoryLead.id]: data.lead as ScoredLeadRecord,
        }));
      }
    } catch {
      // Optimistic note remains in local state
    } finally {
      setIsSavingNote(false);
    }
  }

  return (
    <div className="space-y-5" data-testid="captured-enquiries-section">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 text-center lg:text-left">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413] text-center lg:text-left">
            Captured Project Enquiries &amp; Qualification Breakdown
          </h2>
          <p className="text-xs text-[#57554F]">
            Transparent 100-point lead scoring breakdown across Budget Fit (25), Service Area (20), Project Scope (15), Timeline (15), Planning Status (10), Phone Verification (10), and Brief Detail (5).
          </p>
          {/* Visual Priority Legend */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-[11px] font-mono">
            <span className="text-[#57554F] uppercase tracking-wider text-[10px]">
              Priority Tiers:
            </span>
            {(['High', 'Medium', 'Low'] as const).map((tier) => {
              const style = PRIORITY_STYLES[tier];
              return (
                <span
                  key={tier}
                  data-testid={`priority-summary-pill-${tier.toLowerCase()}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-medium"
                  style={{
                    backgroundColor: style.bg,
                    borderColor: style.border,
                    color: style.text,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: style.dot }}
                  />
                  <span>
                    {tier} ({style.rangeLabel}): {priorityCounts[tier]}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
          {/* Search Bar: filter leads by client name, project type, or email address */}
          <div
            className="flex items-center gap-2 bg-white border rounded-full px-3.5 py-2 text-xs shadow-2xs min-w-[240px] sm:min-w-[270px]"
            style={{ borderColor }}
          >
            <Search className="w-3.5 h-3.5 text-[#9E3B24] shrink-0" />
            <input
              id="enquiry-search-input"
              data-testid="enquiry-search-input"
              type="search"
              aria-label="Search enquiries by name, project type, or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, project type, or email..."
              className="bg-transparent text-xs text-[#141413] placeholder:text-[#8C887F] focus:outline-none w-full"
            />
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                aria-label="Clear enquiry search"
                onClick={() => setSearchQuery('')}
                className="text-[#57554F] hover:text-[#141413] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-2 bg-white border rounded-full px-3.5 py-2 text-xs shadow-2xs"
            style={{ borderColor }}
          >
            <Filter className="w-3.5 h-3.5 text-[#9E3B24]" />
            <label htmlFor="enquiry-status-filter" className="font-medium text-[#57554F]">
              Status:
            </label>
            <select
              id="enquiry-status-filter"
              aria-label="Filter enquiries by qualification status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as EnquiryFilterStatus)}
              className="bg-transparent font-semibold text-[#141413] focus:outline-none cursor-pointer pr-1"
            >
              <option value="All">All ({safeLeads.length})</option>
              <option value="Qualified">Qualified ({qualifiedCount})</option>
              <option value="Excluded">Excluded ({excludedCount})</option>
            </select>
          </div>

          {/* Priority Sort Selector */}
          <div
            className="flex items-center gap-2 bg-white border rounded-full px-3.5 py-2 text-xs shadow-2xs"
            style={{ borderColor }}
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#9E3B24]" />
            <label htmlFor="priority-sort-select" className="font-medium text-[#57554F]">
              Priority:
            </label>
            <select
              id="priority-sort-select"
              data-testid="priority-sort-select"
              aria-label="Sort enquiries by priority"
              value={prioritySort}
              onChange={(e) =>
                setPrioritySort(e.target.value as PrioritySortOrder)
              }
              className="bg-transparent font-semibold text-[#141413] focus:outline-none cursor-pointer pr-1"
            >
              <option value="none">Default Order</option>
              <option value="high-to-low">High → Low (100–0)</option>
              <option value="low-to-high">Low → High (0–100)</option>
            </select>
          </div>

          <DownloadLeadReportButton
            leads={filteredLeads}
            clientId={clientId}
            accentColor={accentColor}
          />
        </div>
      </div>

      {quickActionFeedback && (
        <div
          data-testid="quick-action-feedback"
          className="px-4 py-3 rounded-xl border bg-[#FAF9F5] text-xs font-medium text-[#141413] flex items-center justify-between gap-3"
          style={{ borderColor }}
        >
          <span>{quickActionFeedback}</span>
          <button
            type="button"
            onClick={() => setQuickActionFeedback(null)}
            className="font-mono text-[11px] text-[#57554F] hover:text-[#141413]"
          >
            Dismiss
          </button>
        </div>
      )}

      <div
        className="border rounded-2xl bg-white overflow-x-auto shadow-xs"
        style={{ borderColor }}
      >
        <table
          className="w-full text-left border-collapse text-xs"
          data-testid="captured-enquiries-table"
        >
          <thead>
            <tr
              className="border-b bg-[#FAF9F5] text-[#57554F]"
              style={{ borderColor }}
            >
              <th className="py-3.5 px-4 font-semibold">Client &amp; Contact</th>
              <th className="py-3.5 px-4 font-semibold">Project &amp; Postcode</th>
              <th className="py-3.5 px-4 font-semibold">Budget &amp; Horizon</th>
              <th className="py-3.5 px-4 font-semibold tabular-nums">
                <button
                  type="button"
                  data-testid="priority-sort-header"
                  onClick={cyclePrioritySort}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#141413] hover:text-[#9E3B24] cursor-pointer transition-colors"
                  title="Click to sort leads by 100-point priority"
                >
                  <span>Score &amp; Priority</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#9E3B24]" />
                </button>
              </th>
              <th className="py-3.5 px-4 font-semibold">100-Point Score Breakdown</th>
              <th className="py-3.5 px-4 font-semibold">Qualification Status</th>
              <th className="py-3.5 px-4 font-semibold">Pipeline Stage</th>
              <th className="py-3.5 px-4 font-semibold text-right">
                Actions &amp; History
              </th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor }}>
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 px-4 text-center text-xs text-[#57554F]">
                  No project enquiries match the current filter ({statusFilter}
                  {searchQuery.trim() ? ` · "${searchQuery.trim()}"` : ''}).
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const qualified = isLeadQualified(lead);
                const priority = getLeadPriority(lead.score);
                const priorityStyle = PRIORITY_STYLES[priority];
                const isHistoryOpen = selectedHistoryLeadId === lead.id;

                return (
                  <tr
                    key={lead.id}
                    data-testid={`enquiry-row-${lead.id}`}
                    data-qualification={qualified ? 'Qualified' : 'Excluded'}
                    data-priority={priority}
                    className={`hover:bg-[#FAF9F5] transition-colors ${
                      isHistoryOpen ? 'bg-[#FAF9F5]' : ''
                    }`}
                  >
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
                    <td className="py-4 px-4 align-top font-mono tabular-nums space-y-1.5">
                      <div className="flex items-baseline gap-1.5">
                        <p className="font-semibold text-base text-[#141413]">
                          {lead.score}/100
                        </p>
                      </div>
                      <div>
                        <span
                          data-testid={`lead-priority-${lead.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold"
                          style={{
                            backgroundColor: priorityStyle.bg,
                            borderColor: priorityStyle.border,
                            color: priorityStyle.text,
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: priorityStyle.dot }}
                          />
                          <span>{priority} Priority</span>
                        </span>
                      </div>
                      <p className="text-[10px] text-[#57554F]">
                        Threshold: {qualificationThreshold}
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
                        {qualified ? 'Qualified (Counts toward 10)' : 'Excluded / Unqualified'}
                      </p>
                      <p className="text-[#57554F]">{lead.qualificationReason}</p>
                    </td>
                    <td
                      className="py-4 px-4 align-top font-mono text-[#141413]"
                      data-testid={`enquiry-stage-${lead.id}`}
                    >
                      <span className="inline-block px-2.5 py-1 rounded-full bg-[#FAF9F5] border text-[11px]" style={{ borderColor }}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 align-top text-right">
                      <div className="flex flex-col items-end gap-2">
                        <button
                          type="button"
                          data-testid={`lead-history-btn-${lead.id}`}
                          aria-label={`View Lead History for ${lead.submission.name}`}
                          onClick={() => {
                            setSelectedHistoryLeadId(lead.id);
                            setHistoryCategoryFilter('all');
                          }}
                          className="inline-flex items-center gap-1.5 border rounded-lg bg-[#141413] text-[#FAF9F5] hover:bg-[#2B2A28] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                        >
                          <History className="w-3.5 h-3.5 text-[#D97757]" />
                          <span>Lead History</span>
                        </button>

                        <select
                          aria-label={`Quick actions for ${lead.submission.name}`}
                          data-testid={`quick-actions-${lead.id}`}
                          disabled={busyLeadId === lead.id}
                          value=""
                          onChange={(e) => {
                            const selected = e.target.value;
                            void handleQuickAction(lead, selected);
                          }}
                          className="border rounded-lg bg-[#FAF9F5] hover:bg-[#F2EFE9] px-2.5 py-1.5 text-xs font-medium text-[#141413] cursor-pointer focus:outline-none transition-colors"
                          style={{ borderColor }}
                        >
                          <option value="" disabled>
                            Quick Actions...
                          </option>
                          <option value="mark-contacted">Mark as Contacted</option>
                          <option value="send-followup-email">Send Follow-up Email</option>
                          <option value="book-consultation">Book Consultation</option>
                          <option value="send-proposal">Move to Proposal</option>
                          <option value="mark-won">Mark Commission Won</option>
                          <option value="archive-not-a-fit">Archive (Not a Fit)</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Lead History Chronological Side-Panel */}
      {activeHistoryLead && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-black/40 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedHistoryLeadId(null);
            }
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Lead History"
            data-testid="lead-history-side-panel"
            className="w-full max-w-xl bg-[#FAF9F5] h-full shadow-2xl border-l flex flex-col justify-between overflow-hidden"
            style={{ borderColor }}
          >
            {/* Side-Panel Header */}
            <div
              className="p-6 bg-white border-b space-y-4 shrink-0"
              style={{ borderColor }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#9E3B24]">
                    <History className="w-3.5 h-3.5" />
                    <span>Chronological Interaction Log</span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                    {activeHistoryLead.submission.name}
                  </h3>
                  <p className="text-xs font-mono text-[#57554F]">
                    {activeHistoryLead.submission.email} ·{' '}
                    {activeHistoryLead.submission.postcode.toUpperCase()} ·{' '}
                    {activeHistoryLead.submission.projectType}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="close-lead-history-btn"
                  aria-label="Close Lead History panel"
                  onClick={() => setSelectedHistoryLeadId(null)}
                  className="p-2 rounded-full border bg-[#FAF9F5] hover:bg-[#E8E4DC] text-[#141413] cursor-pointer transition-colors"
                  style={{ borderColor }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Lead Snapshot Metadata Bar */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                {(() => {
                  const priority = getLeadPriority(activeHistoryLead.score);
                  const pStyle = PRIORITY_STYLES[priority];
                  return (
                    <span
                      data-testid="history-panel-priority-badge"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-semibold"
                      style={{
                        backgroundColor: pStyle.bg,
                        borderColor: pStyle.border,
                        color: pStyle.text,
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: pStyle.dot }}
                      />
                      <span>
                        {priority} Priority ({activeHistoryLead.score}/100)
                      </span>
                    </span>
                  );
                })()}
                <span
                  className="px-2.5 py-1 rounded-full border bg-[#FAF9F5] text-[#141413]"
                  style={{ borderColor }}
                >
                  Stage: {activeHistoryLead.status}
                </span>
                <span
                  className="px-2.5 py-1 rounded-full border bg-[#FAF9F5] text-[#57554F]"
                  style={{ borderColor }}
                >
                  {activeHistoryLead.submission.budgetRange}
                </span>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {(
                  [
                    { id: 'all', label: 'All Events' },
                    { id: 'automated_trigger', label: 'Automated Triggers' },
                    { id: 'email_status', label: 'Email Status' },
                    { id: 'manual_note', label: 'Manual Notes' },
                  ] as const
                ).map((tab) => {
                  const active = historyCategoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`history-filter-${tab.id}`}
                      onClick={() => setHistoryCategoryFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#141413] text-[#FAF9F5] border-[#141413]'
                          : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413]'
                      }`}
                      style={active ? undefined : { borderColor }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chronological Event Stream */}
            <div
              className="flex-1 overflow-y-auto p-6 space-y-4"
              data-testid="lead-history-timeline"
            >
              {activeLeadTimeline.length === 0 ? (
                <div
                  className="p-6 rounded-xl border bg-white text-center text-xs text-[#57554F]"
                  style={{ borderColor }}
                >
                  No events recorded for this category filter.
                </div>
              ) : (
                <ol className="relative border-l border-[#D5CFC4] ml-3 space-y-5">
                  {activeLeadTimeline.map((event) => {
                    const isEmail = event.category === 'email_status';
                    const isTrigger = event.category === 'automated_trigger';

                    const categoryBadge = isEmail
                      ? {
                          label: 'Email Status',
                          bg: '#EFF6FF',
                          border: '#BFDBFE',
                          text: '#1D4ED8',
                          Icon: Mail,
                        }
                      : isTrigger
                        ? {
                            label: 'Automated Trigger',
                            bg: '#FEF3C7',
                            border: '#FDE68A',
                            text: '#92400E',
                            Icon: Zap,
                          }
                        : {
                            label: 'Manual Note',
                            bg: '#ECFDF3',
                            border: '#A7F3D0',
                            text: '#166534',
                            Icon: FileText,
                          };

                    const CategoryIcon = categoryBadge.Icon;
                    const formattedTime = (() => {
                      const d = new Date(event.timestamp);
                      if (Number.isNaN(d.getTime())) return event.timestamp;
                      return d.toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      });
                    })();

                    return (
                      <li
                        key={event.id}
                        data-testid={`lead-history-event-${event.category}`}
                        className="ml-5"
                      >
                        <span
                          className="absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full border bg-white"
                          style={{ borderColor: categoryBadge.border }}
                        >
                          <CategoryIcon
                            className="w-3 h-3"
                            style={{ color: categoryBadge.text }}
                          />
                        </span>

                        <div
                          className="p-4 rounded-xl border bg-white space-y-2 shadow-2xs"
                          style={{ borderColor }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border"
                              style={{
                                backgroundColor: categoryBadge.bg,
                                borderColor: categoryBadge.border,
                                color: categoryBadge.text,
                              }}
                            >
                              {categoryBadge.label}
                            </span>

                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#57554F] tabular-nums">
                              <Clock className="w-3 h-3" />
                              {formattedTime}
                            </span>
                          </div>

                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-xs text-[#141413]">
                              {event.title}
                            </h4>
                            {event.statusBadge && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#FAF9F5] border text-[#141413] shrink-0" style={{ borderColor }}>
                                {event.statusBadge.includes('Excluded') ? (
                                  <AlertCircle className="w-3 h-3 text-[#9E3B24]" />
                                ) : (
                                  <CheckCircle2 className="w-3 h-3 text-[#166534]" />
                                )}
                                {event.statusBadge}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-[#57554F] leading-relaxed">
                            {event.detail}
                          </p>

                          <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-[#8C887F]">
                            <span>Actor: {event.actor}</span>
                            <span>ID: {event.id}</span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {/* Footer: Add Manual Note to Chronological History */}
            <form
              onSubmit={handleAddManualHistoryNote}
              data-testid="lead-history-add-note-form"
              className="p-5 bg-white border-t space-y-3 shrink-0"
              style={{ borderColor }}
            >
              <label
                htmlFor="lead-history-note-input"
                className="block text-xs font-semibold text-[#141413]"
              >
                Log Manual Note or Client Interaction
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="lead-history-note-input"
                  data-testid="lead-history-note-input"
                  type="text"
                  value={newManualNoteText}
                  onChange={(e) => setNewManualNoteText(e.target.value)}
                  placeholder="Record call outcome, planning note, or fee discussion..."
                  className="flex-1 border rounded-xl px-3.5 py-2 text-xs text-[#141413] bg-[#FAF9F5] placeholder:text-[#8C887F] focus:outline-none"
                  style={{ borderColor }}
                />
                <button
                  type="submit"
                  data-testid="lead-history-note-submit"
                  disabled={isSavingNote || !newManualNoteText.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141413] text-[#FAF9F5] text-xs font-medium hover:bg-[#2B2A28] disabled:opacity-50 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSavingNote ? 'Saving...' : 'Add Note'}</span>
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}


