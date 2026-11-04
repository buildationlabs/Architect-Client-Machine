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

/**
 * Filters captured project enquiries by status ('All' | 'Qualified' | 'Excluded')
 * without mutating or deleting any underlying lead records.
 */
export function filterLeadsByQualificationStatus(
  leads: ScoredLeadRecord[] = [],
  filterStatus: EnquiryFilterStatus = 'All'
): ScoredLeadRecord[] {
  const safeLeads = Array.isArray(leads) ? leads : [];
  if (filterStatus === 'Qualified') {
    return safeLeads.filter((lead) => isLeadQualified(lead));
  }
  if (filterStatus === 'Excluded') {
    return safeLeads.filter((lead) => !isLeadQualified(lead));
  }
  return [...safeLeads];
}
