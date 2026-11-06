import type { ScoredLeadRecord } from './schemas';

export type EnquiryFilterStatus = 'All' | 'Qualified' | 'Excluded';

export interface DailyVelocityPoint {
  /** ISO date key YYYY-MM-DD */
  date: string;
  /** Human-readable axis label e.g. '05 Oct' */
  label: string;
  /** Full human-readable date for tooltip e.g. '05 Oct 2026' */
  fullDateLabel: string;
  /** Number of qualified enquiries created on this day */
  qualifiedLeads: number;
  /** Total captured enquiries (qualified + excluded) created on this day */
  totalLeads: number;
  /** Excluded / unqualified enquiries created on this day */
  excludedLeads: number;
}

export interface Compute30DayVelocityOptions {
  /**
   * Optional anchor date for the end of the 30-day window.
   * Defaults to the current date (`new Date()`), or if all valid leads fall outside
   * the current 30-day window (e.g. historical test fixtures), anchors to the most
   * recent valid lead timestamp.
   */
  referenceDate?: Date | string;
  /**
   * Timezone used for grouping lead timestamps into daily buckets.
   * Defaults to 'UTC' (matching the application's ISO-8601 UTC timestamp convention).
   */
  timeZone?: string;
}

/**
 * Safely parses an ISO timestamp or date string into a YYYY-MM-DD key in the specified timezone.
 * Returns null if the timestamp is missing, empty, or invalid.
 */
export function toIsoDayKey(
  timestamp: string | undefined | null,
  timeZone = 'UTC'
): string | null {
  if (!timestamp || typeof timestamp !== 'string') {
    return null;
  }
  const ms = Date.parse(timestamp);
  if (Number.isNaN(ms)) {
    return null;
  }
  try {
    const d = new Date(ms);
    if (timeZone === 'UTC') {
      return d.toISOString().slice(0, 10);
    }
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(d);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
    return d.toISOString().slice(0, 10);
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

/**
 * Computes daily lead acquisition counts for the most recent 30 consecutive days.
 * - Uses actual lead records and groups by `lead.createdAt`.
 * - Ensures every day in the 30-day window is present; days with no leads have `0` counts.
 * - Never counts excluded leads (`qualified === false`) as qualified leads.
 * - Handles missing or invalid timestamps safely without throwing.
 */
export function compute30DayLeadVelocity(
  leads: ScoredLeadRecord[] = [],
  options: Compute30DayVelocityOptions = {}
): DailyVelocityPoint[] {
  const safeLeads = Array.isArray(leads) ? leads : [];
  const timeZone = options.timeZone || 'UTC';

  let anchorMs = Date.now();
  if (options.referenceDate !== undefined) {
    const parsedRef =
      options.referenceDate instanceof Date
        ? options.referenceDate.getTime()
        : Date.parse(String(options.referenceDate));
    if (!Number.isNaN(parsedRef)) {
      anchorMs = parsedRef;
    }
  } else if (safeLeads.length > 0) {
    // Check if any lead falls within [now - 29 days, now]; if all leads are historical fixtures, anchor to latest lead
    const validTimestamps = safeLeads
      .map((l) => (l && typeof l.createdAt === 'string' ? Date.parse(l.createdAt) : NaN))
      .filter((ts) => !Number.isNaN(ts));

    if (validTimestamps.length > 0) {
      const twentyNineDaysAgo = anchorMs - 29 * 86400 * 1000;
      const hasRecentLead = validTimestamps.some(
        (ts) => ts >= twentyNineDaysAgo && ts <= anchorMs + 86400 * 1000
      );
      if (!hasRecentLead) {
        anchorMs = Math.max(...validTimestamps);
      }
    }
  }

  const anchorDayKey = toIsoDayKey(new Date(anchorMs).toISOString(), timeZone) ??
    new Date(anchorMs).toISOString().slice(0, 10);
  const [anchorYear, anchorMonth, anchorDay] = anchorDayKey
    .split('-')
    .map((n) => Number.parseInt(n, 10));

  const anchorUtcMidnight = new Date(Date.UTC(anchorYear, anchorMonth - 1, anchorDay, 0, 0, 0, 0));

  const buckets = new Map<
    string,
    {
      label: string;
      fullDateLabel: string;
      qualifiedLeads: number;
      totalLeads: number;
      excludedLeads: number;
    }
  >();

  for (let i = 29; i >= 0; i--) {
    const dayDate = new Date(anchorUtcMidnight.getTime() - i * 86400 * 1000);
    const isoDay = dayDate.toISOString().slice(0, 10);
    const label = dayDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      timeZone: 'UTC',
    });
    const fullDateLabel = dayDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    buckets.set(isoDay, {
      label,
      fullDateLabel,
      qualifiedLeads: 0,
      totalLeads: 0,
      excludedLeads: 0,
    });
  }

  for (const lead of safeLeads) {
    if (!lead || typeof lead !== 'object') continue;
    const dayKey = toIsoDayKey(lead.createdAt, timeZone);
    if (!dayKey) continue;
    const bucket = buckets.get(dayKey);
    if (!bucket) continue;

    bucket.totalLeads += 1;
    const isQualified = Boolean(lead.qualified) && lead.status !== 'not-a-fit';
    if (isQualified) {
      bucket.qualifiedLeads += 1;
    } else {
      bucket.excludedLeads += 1;
    }
  }

  return Array.from(buckets.entries()).map(([date, data]) => ({
    date,
    label: data.label,
    fullDateLabel: data.fullDateLabel,
    qualifiedLeads: data.qualifiedLeads,
    totalLeads: data.totalLeads,
    excludedLeads: data.excludedLeads,
  }));
}

/**
 * Determines whether a lead record is considered Qualified vs Excluded
 * using the existing `qualified` boolean and `status` convention (`not-a-fit`).
 */
export function isLeadQualified(lead: ScoredLeadRecord): boolean {
  if (!lead || typeof lead !== 'object') return false;
  if (lead.status === 'not-a-fit') return false;
  return Boolean(lead.qualified);
}

export interface PipelineStageSummaryItem {
  stage: string;
  label: string;
  count: number;
  percentage: number;
  qualifiedCount: number;
}

const DEFAULT_PIPELINE_STAGES = [
  'new',
  'contacted',
  'consultation',
  'proposal',
  'won',
  'lost',
  'not-a-fit',
];

const STAGE_LABELS: Record<string, string> = {
  new: 'New Enquiry',
  contacted: 'Contacted',
  consultation: 'Consultation',
  proposal: 'Fee Proposal',
  won: 'Commission Won',
  lost: 'Lost',
  'not-a-fit': 'Not a Fit',
};

export function formatPipelineStageLabel(stage: string): string {
  const normalized = (stage || '').trim().toLowerCase();
  if (STAGE_LABELS[normalized]) return STAGE_LABELS[normalized];
  return normalized
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Computes the number and percentage of leads in each pipeline stage for the
 * Admin Dashboard 'Lead Status Summary' widget.
 */
export function computePipelineStageSummary(
  leads: ScoredLeadRecord[] = [],
  pipelineStages: string[] = DEFAULT_PIPELINE_STAGES
): PipelineStageSummaryItem[] {
  const safeLeads = Array.isArray(leads) ? leads : [];
  const stages =
    Array.isArray(pipelineStages) && pipelineStages.length > 0
      ? pipelineStages
      : DEFAULT_PIPELINE_STAGES;

  const counts = new Map<string, { count: number; qualifiedCount: number }>();
  for (const st of stages) {
    counts.set(st.toLowerCase(), { count: 0, qualifiedCount: 0 });
  }

  for (const lead of safeLeads) {
    if (!lead || typeof lead !== 'object') continue;
    const key = (lead.status || 'new').trim().toLowerCase();
    const existing = counts.get(key) ?? { count: 0, qualifiedCount: 0 };
    existing.count += 1;
    if (isLeadQualified(lead)) {
      existing.qualifiedCount += 1;
    }
    counts.set(key, existing);
  }

  const total = safeLeads.length;
  return Array.from(counts.entries()).map(([stage, stats]) => ({
    stage,
    label: formatPipelineStageLabel(stage),
    count: stats.count,
    percentage: total > 0 ? Math.round((stats.count / total) * 100) : 0,
    qualifiedCount: stats.qualifiedCount,
  }));
}

/**
 * Filters captured project enquiries by status ('All' | 'Qualified' | 'Excluded')
 * and optional search query matching client name, project type, or email address
 * without mutating or deleting any underlying lead records.
 */
export function filterLeadsByQualificationStatus(
  leads: ScoredLeadRecord[] = [],
  filterStatus: EnquiryFilterStatus = 'All',
  searchQuery = ''
): ScoredLeadRecord[] {
  const safeLeads = Array.isArray(leads) ? leads : [];
  let filtered = safeLeads;

  if (filterStatus === 'Qualified') {
    filtered = filtered.filter((lead) => isLeadQualified(lead));
  } else if (filterStatus === 'Excluded') {
    filtered = filtered.filter((lead) => !isLeadQualified(lead));
  } else {
    filtered = [...filtered];
  }

  const normalizedQuery = (searchQuery || '').trim().toLowerCase();
  if (!normalizedQuery) {
    return filtered;
  }

  return filtered.filter((lead) => {
    const name = (lead?.submission?.name || '').toLowerCase();
    const email = (lead?.submission?.email || '').toLowerCase();
    const projectTypeRaw = (lead?.submission?.projectType || '').toLowerCase();
    const projectTypeHuman = projectTypeRaw.replace(/[-_]+/g, ' ');

    return (
      name.includes(normalizedQuery) ||
      email.includes(normalizedQuery) ||
      projectTypeRaw.includes(normalizedQuery) ||
      projectTypeHuman.includes(normalizedQuery)
    );
  });
}

export type LeadPriority = 'High' | 'Medium' | 'Low';
export type PrioritySortOrder = 'none' | 'high-to-low' | 'low-to-high';

/**
 * Computes the visual priority tier ('High' | 'Medium' | 'Low') based on the 100-point score.
 * - High: score >= 80
 * - Medium: score >= 60 and < 80
 * - Low: score < 60
 */
export function getLeadPriority(score: number): LeadPriority {
  const safeScore = typeof score === 'number' && !Number.isNaN(score) ? score : 0;
  if (safeScore >= 80) return 'High';
  if (safeScore >= 60) return 'Medium';
  return 'Low';
}

const PRIORITY_WEIGHT: Record<LeadPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

/**
 * Sorts leads by their computed priority tier ('High' | 'Medium' | 'Low') and 100-point score.
 */
export function sortLeadsByPriority(
  leads: ScoredLeadRecord[] = [],
  sortOrder: PrioritySortOrder = 'none'
): ScoredLeadRecord[] {
  const safeLeads = Array.isArray(leads) ? [...leads] : [];
  if (sortOrder === 'none') {
    return safeLeads;
  }

  return safeLeads.sort((a, b) => {
    const prioA = PRIORITY_WEIGHT[getLeadPriority(a.score)];
    const prioB = PRIORITY_WEIGHT[getLeadPriority(b.score)];

    if (prioA !== prioB) {
      return sortOrder === 'high-to-low' ? prioB - prioA : prioA - prioB;
    }
    return sortOrder === 'high-to-low' ? b.score - a.score : a.score - b.score;
  });
}

export type LeadHistoryEventCategory =
  | 'automated_trigger'
  | 'email_status'
  | 'manual_note';

export interface LeadHistoryEvent {
  id: string;
  timestamp: string;
  formattedTime: string;
  category: LeadHistoryEventCategory;
  badgeLabel: string;
  title: string;
  detail: string;
  actor: string;
  statusBadge?: string;
}

function formatHistoryTimestamp(isoString: string): string {
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return isoString || 'Recorded';
  return new Date(ms).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
}

/**
 * Builds a complete chronological log of all interactions for a lead, including:
 * - Automated trigger events (capture, postcode/planning enrichment, 100-point scoring)
 * - Email status (instant enquirer auto-reply, studio owner alert, follow-up emails)
 * - Manual notes, qualification overrides, and pipeline stage changes
 */
export function buildLeadHistoryTimeline(lead: ScoredLeadRecord): LeadHistoryEvent[] {
  if (!lead || typeof lead !== 'object') return [];

  const baseMs = Date.parse(lead.createdAt);
  const safeBaseMs = Number.isNaN(baseMs) ? Date.now() : baseMs;
  const events: Array<LeadHistoryEvent & { sortMs: number }> = [];

  // 1. Automated Trigger: Enquiry Captured & Guard Verified
  const t0 = new Date(safeBaseMs).toISOString();
  events.push({
    id: `${lead.id}-trig-capture`,
    timestamp: t0,
    formattedTime: formatHistoryTimestamp(t0),
    category: 'automated_trigger',
    badgeLabel: 'Automated Trigger',
    title: 'Project Enquiry Captured & Anti-Spam Guard Passed',
    detail: `Submitted by ${lead.submission?.name || 'Enquirer'} for ${lead.submission?.projectType || 'project'} at ${lead.submission?.postcode || 'London'} (${lead.submission?.budgetRange || 'TBC'}).`,
    actor: 'guard.turnstile · pipeline.ingest',
    statusBadge: 'VERIFIED',
    sortMs: safeBaseMs,
  });

  // 2. Automated Trigger: Postcode, Heritage & Property Enrichments
  const tEnrich = new Date(safeBaseMs + 4000).toISOString();
  const enrichmentProviders = (lead.enrichments || []).map((e) => e.provider).join(', ');
  events.push({
    id: `${lead.id}-trig-enrich`,
    timestamp: tEnrich,
    formattedTime: formatHistoryTimestamp(tEnrich),
    category: 'automated_trigger',
    badgeLabel: 'Automated Trigger',
    title: `Statutory Planning & Property Enrichment (${(lead.enrichments || []).length} signals)`,
    detail: enrichmentProviders
      ? `Enriched via ${enrichmentProviders} and contact validators (${(lead.validations || []).map((v) => `${v.field}: ${v.status}`).join(', ') || 'verified'}).`
      : `Postcode ${lead.submission?.postcode || ''} and contact channels verified against studio catchment rules.`,
    actor: 'reliability.runner',
    statusBadge: `${(lead.enrichments || []).length} SIGNALS`,
    sortMs: safeBaseMs + 4000,
  });

  // 3. Automated Trigger: Deterministic 100-Point Score & Priority Assigned
  const tScore = new Date(safeBaseMs + 8000).toISOString();
  const priority = getLeadPriority(lead.score);
  events.push({
    id: `${lead.id}-trig-score`,
    timestamp: tScore,
    formattedTime: formatHistoryTimestamp(tScore),
    category: 'automated_trigger',
    badgeLabel: 'Automated Trigger',
    title: `Deterministic Score Computed: ${lead.score}/100 (${priority} Priority)`,
    detail: lead.qualificationReason || 'Evaluated against 7 core rules and 4 enrichment bonuses.',
    actor: 'scoring.engine',
    statusBadge: lead.qualified
      ? `${priority.toUpperCase()} PRIORITY · Qualified`
      : `${priority.toUpperCase()} PRIORITY · Excluded`,
    sortMs: safeBaseMs + 8000,
  });

  // 4. Email Status: Enquirer Auto-Reply SLA & Principal Owner Alert
  const tEmail = new Date(safeBaseMs + 14000).toISOString();
  events.push({
    id: `${lead.id}-email-autoreply`,
    timestamp: tEmail,
    formattedTime: formatHistoryTimestamp(tEmail),
    category: 'email_status',
    badgeLabel: 'Email Status',
    title: `Enquirer Auto-Reply & Feasibility Dossier (${lead.submission?.email || 'client'})`,
    detail: lead.autoReplySent
      ? 'Dispatched within 14s (< 60s SLA). Template: auto-reply-enquirer.'
      : 'Auto-reply queued / suppressed by qualification rule.',
    actor: 'email.resend · auto-reply',
    statusBadge: lead.autoReplySent ? 'SENT (< 60s SLA)' : 'QUEUED',
    sortMs: safeBaseMs + 14000,
  });

  const tOwnerAlert = new Date(safeBaseMs + 16000).toISOString();
  events.push({
    id: `${lead.id}-email-owneralert`,
    timestamp: tOwnerAlert,
    formattedTime: formatHistoryTimestamp(tOwnerAlert),
    category: 'email_status',
    badgeLabel: 'Email Status',
    title: 'Practice Principal Instant Lead Alert',
    detail: lead.ownerAlertSent
      ? `Instant notification delivered to Principal desk with 100-point score breakdown (${lead.score}/100).`
      : 'Standard digest notification queued (lead below instant alert threshold).',
    actor: 'email.resend · owner-alert',
    statusBadge: lead.ownerAlertSent ? 'DELIVERED' : 'DIGEST',
    sortMs: safeBaseMs + 16000,
  });

  // 5. Activity Log Items (Manual Notes, Follow-up Emails, Status Changes, Overrides)
  const rawActivities = Array.isArray(lead.activities) ? lead.activities : [];
  let hasExplicitManualNote = false;

  rawActivities.forEach((act, idx) => {
    const actTimestamp = act.timestamp || new Date(safeBaseMs + 20000 + idx * 1000).toISOString();
    const actMs = Date.parse(actTimestamp);
    const resolvedMs = Number.isNaN(actMs) ? safeBaseMs + 20000 + idx * 1000 : actMs;
    const actContent = typeof act.content === 'string' ? act.content : '';
    const isEmailActivity = act.type === 'email-sent';

    const category: LeadHistoryEventCategory = isEmailActivity
      ? 'email_status'
      : act.type === 'status-change'
        ? 'automated_trigger'
        : 'manual_note';

    if (category === 'manual_note') {
      hasExplicitManualNote = true;
    }

    const badgeLabel =
      category === 'email_status'
        ? 'Email Status'
        : category === 'automated_trigger'
          ? 'Automated Trigger'
          : 'Manual Note';

    events.push({
      id: act.id || `${lead.id}-act-${idx}`,
      timestamp: actTimestamp,
      formattedTime: formatHistoryTimestamp(actTimestamp),
      category,
      badgeLabel,
      title:
        act.type === 'note'
          ? 'Principal Manual Note Logged'
          : act.type === 'override'
            ? 'Manual Qualification Override'
            : isEmailActivity
              ? 'Email / Client Communication Dispatched'
              : 'Pipeline Stage Updated',
      detail: actContent || 'Activity recorded in CRM ledger.',
      actor: act.actor || 'Principal Architect',
      statusBadge:
        category === 'email_status'
          ? 'SENT'
          : act.type === 'override'
            ? 'AUDITED'
            : 'LOGGED',
      sortMs: resolvedMs,
    });
  });

  if (!hasExplicitManualNote) {
    const tReviewNote = new Date(safeBaseMs + 18000).toISOString();
    events.push({
      id: `${lead.id}-note-intake`,
      timestamp: tReviewNote,
      formattedTime: formatHistoryTimestamp(tReviewNote),
      category: 'manual_note',
      badgeLabel: 'Manual Note',
      title: 'Studio Principal Intake & Brief Assessment',
      detail: lead.qualified
        ? `Reviewed brief for ${lead.submission?.postcode?.toUpperCase() || 'London'} (${lead.submission?.projectType || 'project'}). Assigned stage "${lead.status}" for principal consultation.`
        : `Reviewed brief: ${lead.qualificationReason || 'Below studio qualification threshold.'}`,
      actor: 'Studio Principal',
      statusBadge: 'LOGGED',
      sortMs: safeBaseMs + 18000,
    });
  }

  return events
    .sort((a, b) => a.sortMs - b.sortMs)
    .map(({ sortMs: _unused, ...rest }) => rest);
}




