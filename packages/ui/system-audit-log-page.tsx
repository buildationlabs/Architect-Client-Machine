'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import type { CmsMetadataEnvelope } from '../cms/content-model';
import {
  buildSystemAuditLog,
  filterSystemAuditEntries,
  formatSystemAuditAsCsv,
  buildAuditCsvFilename,
  computeAuditDateWindowPreset,
  computeSystemAuditDailyTimeline,
  buildSecurityDigestSummary,
  isSystemAuditAnomaly,
  loadClientSystemAuditEvents,
  recordClientSystemAuditEvent,
  SYSTEM_AUDIT_EVENT_NAME,
  type ArchitecturalProject,
  type SystemAuditCategory,
  type SystemAuditSeverity,
  type SystemAuditEntry,
} from '../integrations/core/system-audit';
import {
  ShieldAlert,
  FileEdit,
  GitCommitHorizontal,
  Search,
  Download,
  CheckCircle2,
  AlertTriangle,
  X,
  Lock,
  History,
  Calendar,
  Flame,
  FileSpreadsheet,
  BarChart3,
} from 'lucide-react';

export interface SystemAuditLogPageProps {
  leads: ScoredLeadRecord[];
  projects: ArchitecturalProject[];
  cmsEnvelope: CmsMetadataEnvelope;
  signedInEmail?: string;
}

const SEVERITY_BADGE_STYLES: Record<
  SystemAuditSeverity,
  { bg: string; border: string; text: string; dot: string; label: string }
> = {
  critical: {
    bg: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    dot: '#DC2626',
    label: 'Critical',
  },
  warning: {
    bg: '#FFFBEB',
    border: '#FDE68A',
    text: '#B45309',
    dot: '#D97706',
    label: 'Warning',
  },
  info: {
    bg: '#ECFDF5',
    border: '#A7F3D0',
    text: '#047857',
    dot: '#10B981',
    label: 'Verified',
  },
};

const CATEGORY_BADGE_STYLES: Record<
  SystemAuditCategory,
  { bg: string; border: string; text: string }
> = {
  lead_status: {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    text: '#1D4ED8',
  },
  cms_content: {
    bg: '#F5F3FF',
    border: '#DDD6FE',
    text: '#6D28D9',
  },
  security_auth: {
    bg: '#FEF2F2',
    border: '#FECACA',
    text: '#B91C1C',
  },
};

export function SystemAuditLogPage({
  leads,
  projects,
  cmsEnvelope,
  signedInEmail = 'buildationlabs@gmail.com',
}: SystemAuditLogPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | SystemAuditCategory
  >('all');
  const [severityFilter, setSeverityFilter] = useState<
    'all' | SystemAuditSeverity
  >('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [datePreset, setDatePreset] = useState<
    'all' | '24h' | '7d' | '30d' | 'custom'
  >('all');
  const [highlightAnomaly, setHighlightAnomaly] = useState<boolean>(false);
  const [isDigestOpen, setIsDigestOpen] = useState<boolean>(false);
  const [customEntries, setCustomEntries] = useState<SystemAuditEntry[]>([]);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  useEffect(() => {
    const syncCustomAuditEvents = () => {
      setCustomEntries(loadClientSystemAuditEvents());
    };
    syncCustomAuditEvents();
    window.addEventListener(SYSTEM_AUDIT_EVENT_NAME, syncCustomAuditEvents);
    window.addEventListener('storage', syncCustomAuditEvents);
    return () => {
      window.removeEventListener(
        SYSTEM_AUDIT_EVENT_NAME,
        syncCustomAuditEvents
      );
      window.removeEventListener('storage', syncCustomAuditEvents);
    };
  }, []);

  const allEntries = useMemo(
    () =>
      buildSystemAuditLog({
        leads,
        projects,
        cmsEnvelope,
        customEntries,
      }),
    [leads, projects, cmsEnvelope, customEntries]
  );

  const filteredEntries = useMemo(
    () =>
      filterSystemAuditEntries(allEntries, {
        category: categoryFilter,
        severity: severityFilter,
        searchQuery,
        startDate,
        endDate,
        highlightAnomaliesOnly: highlightAnomaly,
      }),
    [
      allEntries,
      categoryFilter,
      severityFilter,
      searchQuery,
      startDate,
      endDate,
      highlightAnomaly,
    ]
  );

  const dailyTimeline = useMemo(
    () => computeSystemAuditDailyTimeline(filteredEntries),
    [filteredEntries]
  );

  const peakActivityDay = useMemo(() => {
    if (dailyTimeline.length === 0) return null;
    return dailyTimeline.reduce(
      (max, curr) => (curr.total > max.total ? curr : max),
      dailyTimeline[0]
    );
  }, [dailyTimeline]);

  const securityDigest = useMemo(
    () =>
      buildSecurityDigestSummary(allEntries, {
        startDate,
        endDate,
      }),
    [allEntries, startDate, endDate]
  );

  function handleSelectDatePreset(preset: 'all' | '24h' | '7d' | '30d') {
    const latestTimestamp = allEntries[0]?.timestamp || new Date().toISOString();
    const windowRange = computeAuditDateWindowPreset(preset, latestTimestamp);
    setDatePreset(preset);
    setStartDate(windowRange.startDate);
    setEndDate(windowRange.endDate);
  }

  function handleClearDateRange() {
    setDatePreset('all');
    setStartDate('');
    setEndDate('');
  }

  const hasDateFilter = Boolean(startDate || endDate);

  const counts = useMemo(() => {
    const leadStatus = allEntries.filter(
      (e) => e.category === 'lead_status'
    ).length;
    const cmsContent = allEntries.filter(
      (e) => e.category === 'cms_content'
    ).length;
    const securityAuth = allEntries.filter(
      (e) => e.category === 'security_auth'
    ).length;
    const blockedCount = allEntries.filter(
      (e) => e.outcome === 'BLOCKED'
    ).length;
    const anomalyCount = allEntries.filter((e) =>
      isSystemAuditAnomaly(e)
    ).length;
    return {
      total: allEntries.length,
      leadStatus,
      cmsContent,
      securityAuth,
      blockedCount,
      anomalyCount,
    };
  }, [allEntries]);

  function handleRecordTestEvent(type: SystemAuditCategory) {
    if (type === 'security_auth') {
      const created = recordClientSystemAuditEvent({
        category: 'security_auth',
        severity: 'critical',
        action: 'FAILED_LOGIN_ATTEMPT',
        title: 'Failed Admin Login Attempt — Invalid Password Blocked',
        description:
          'Rejected unauthorized sign-in attempt for "intruder.probe@unknown-host.net" on /admin/login. Session token denied and security alert logged.',
        actor: 'intruder.probe@unknown-host.net',
        targetResource: 'auth:/admin/login',
        outcome: 'BLOCKED',
      });
      setActionBanner(`Recorded security trail event: ${created.title}`);
    } else if (type === 'cms_content') {
      const targetProj = projects[0];
      const created = recordClientSystemAuditEvent({
        category: 'cms_content',
        severity: 'info',
        action: 'CMS_CONTENT_UPDATED',
        title: `CMS Content & Hero Plate Updated — ${targetProj?.title || 'Canonbury Courtyard House'}`,
        description: `Updated architectural plate and project metadata for "${targetProj?.title || 'Canonbury Courtyard House'}" in ${cmsEnvelope.provider} (${cmsEnvelope.spaceOrProjectId}).`,
        actor: signedInEmail,
        targetResource: `cms:project/${targetProj?.slug || 'canonbury-courtyard-house'}`,
        outcome: 'SUCCESS',
      });
      setActionBanner(`Recorded CMS audit event: ${created.title}`);
    } else {
      const targetLead = leads[0];
      const created = recordClientSystemAuditEvent({
        category: 'lead_status',
        severity: 'info',
        action: 'LEAD_STAGE_UPDATED',
        title: `Lead Status Updated to "CONSULTATION" — ${targetLead?.submission?.name || 'Lady Victoria Ashworth'}`,
        description: `Principal updated pipeline stage for ${targetLead?.submission?.name || 'Lady Victoria Ashworth'} (${targetLead?.submission?.postcode || 'N1 0RD'}) and synced to Cloud Firestore.`,
        actor: signedInEmail,
        targetResource: `lead:${targetLead?.id || 'lead-ashworth'}`,
        outcome: 'AUDITED',
      });
      setActionBanner(`Recorded lead status audit event: ${created.title}`);
    }
  }

  function handleExportCsv() {
    const csv = formatSystemAuditAsCsv(filteredEntries);
    const filename = buildAuditCsvFilename({
      category: categoryFilter,
      severity: severityFilter,
      startDate,
      endDate,
      highlightAnomaliesOnly: highlightAnomaly,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setActionBanner(
      `Downloaded ${filteredEntries.length} filtered audit record(s) to ${filename}.`
    );
  }

  return (
    <div className="space-y-8" data-testid="system-audit-log-page">
      {/* Page Header */}
      <div className="border-b border-[#E5E0D5] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
            SECURITY &amp; COMPLIANCE TRAIL • IMMUTABLE SYSTEM AUDIT LOG
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2418] text-left">
            System Audit Log
          </h1>
          <p className="text-xs sm:text-sm text-[#57554F]">
            Comprehensive security trail recording lead status updates, portfolio content changes, and failed login attempts across the operations console.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="open-security-digest-btn"
            onClick={() => setIsDigestOpen(true)}
            className="px-4 py-2 rounded-full border border-[#C59B27]/50 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs font-semibold text-[#0B2418] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#B45309]" />
            <span>Security Digest</span>
          </button>

          <button
            type="button"
            data-testid="audit-record-failed-login-btn"
            onClick={() => handleRecordTestEvent('security_auth')}
            className="px-3.5 py-2 rounded-full border border-red-200 bg-red-50/80 hover:bg-red-100 text-xs font-semibold text-red-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-700" />
            <span>Log Test Failed Login</span>
          </button>

          <button
            type="button"
            data-testid="audit-record-cms-change-btn"
            onClick={() => handleRecordTestEvent('cms_content')}
            className="px-3.5 py-2 rounded-full border border-[#E2DDD3] bg-white hover:bg-[#F2EFE9] text-xs font-semibold text-[#141413] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileEdit className="w-3.5 h-3.5 text-[#6D28D9]" />
            <span>Log CMS Change</span>
          </button>

          <button
            type="button"
            data-testid="audit-record-lead-update-btn"
            onClick={() => handleRecordTestEvent('lead_status')}
            className="px-3.5 py-2 rounded-full border border-[#E2DDD3] bg-white hover:bg-[#F2EFE9] text-xs font-semibold text-[#141413] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitCommitHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Log Lead Status Update</span>
          </button>

          <button
            type="button"
            data-testid="audit-export-csv-btn"
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-full bg-[#0B2418] hover:bg-[#123826] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Filtered CSV ({filteredEntries.length})</span>
          </button>
        </div>
      </div>

      {actionBanner && (
        <div
          data-testid="system-audit-banner"
          className="px-4 py-3 rounded-xl border border-[#0B3B24]/20 bg-[#ECFDF5] text-xs font-medium text-[#065F46] flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
            <span>{actionBanner}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-[11px] font-mono underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Recharts Daily Audit Frequency Bar Chart */}
      <div
        data-testid="system-audit-bar-chart-card"
        className="bg-white rounded-2xl border border-[#E6E2D8] p-6 shadow-2xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0B3B24]" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                ACTIVITY SPIKE MONITOR • EVENTS BY DATE
              </span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0B2418] text-left">
              Audit Event Frequency by Date
            </h2>
            <p className="text-xs text-[#57554F]">
              Stacked daily breakdown of Failed Logins &amp; Auth, CMS Content Changes, and Lead Status Updates across the current view ({dailyTimeline.length} active date{dailyTimeline.length === 1 ? '' : 's'}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {peakActivityDay && (
              <span
                data-testid="audit-chart-peak-badge"
                className="px-3 py-1.5 rounded-full bg-[#FAF9F5] border border-[#E2DDD3] text-[11px] font-mono text-[#141413]"
              >
                Peak Spike: <strong>{peakActivityDay.label}</strong> ({peakActivityDay.total} events · {peakActivityDay.anomalies} anomalies)
              </span>
            )}
          </div>
        </div>

        <div
          data-testid="system-audit-recharts-barchart"
          className="w-full h-64 min-h-[256px]"
        >
          {dailyTimeline.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-[#737068]">
              No audit events in the selected filter window to chart.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={245}>
              <BarChart
                data={dailyTimeline}
                margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EFECE6"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#57554F' }}
                  axisLine={{ stroke: '#E2DDD3' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#57554F' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2DDD3',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                />
                <Bar
                  dataKey="securityAuth"
                  name="Failed Logins & Auth"
                  stackId="audit"
                  fill="#DC2626"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="cmsContent"
                  name="CMS Content Changes"
                  stackId="audit"
                  fill="#7C3AED"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="leadStatus"
                  name="Lead Status Updates"
                  stackId="audit"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#0B2418] transition-colors space-y-2 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
              Total Audit Events
            </span>
            <History className="w-4 h-4 text-[#0B3B24]" />
          </div>
          <p
            data-testid="audit-kpi-total"
            className="font-serif text-3xl font-bold text-[#0B2418] tabular-nums"
          >
            {counts.total}
          </p>
          <p className="text-xs text-[#737068]">
            Chronological security &amp; operational records
          </p>
        </button>

        <button
          type="button"
          onClick={() => setCategoryFilter('lead_status')}
          className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#1D4ED8] transition-colors space-y-2 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
              Lead Status Updates
            </span>
            <GitCommitHorizontal className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p
            data-testid="audit-kpi-lead-status"
            className="font-serif text-3xl font-bold text-[#0B2418] tabular-nums"
          >
            {counts.leadStatus}
          </p>
          <p className="text-xs text-[#737068]">
            Stage transitions, notes &amp; overrides
          </p>
        </button>

        <button
          type="button"
          onClick={() => setCategoryFilter('cms_content')}
          className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#6D28D9] transition-colors space-y-2 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
              CMS Content Changes
            </span>
            <FileEdit className="w-4 h-4 text-[#6D28D9]" />
          </div>
          <p
            data-testid="audit-kpi-cms-content"
            className="font-serif text-3xl font-bold text-[#0B2418] tabular-nums"
          >
            {counts.cmsContent}
          </p>
          <p className="text-xs text-[#737068]">
            Portfolio updates, images &amp; studio copy
          </p>
        </button>

        <button
          type="button"
          onClick={() => setCategoryFilter('security_auth')}
          className="text-left bg-white rounded-2xl border border-[#E6E2D8] p-5 shadow-2xs hover:border-[#B91C1C] transition-colors space-y-2 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57554F]">
              Failed Logins &amp; Auth
            </span>
            <Lock className="w-4 h-4 text-[#B91C1C]" />
          </div>
          <p
            data-testid="audit-kpi-security-auth"
            className="font-serif text-3xl font-bold text-[#0B2418] tabular-nums"
          >
            {counts.securityAuth}
          </p>
          <p className="text-xs text-[#737068]">
            {counts.blockedCount} unauthorized attempts blocked
          </p>
        </button>
      </div>

      {/* Filter Bar & Search */}
      <div className="bg-white rounded-2xl border border-[#E6E2D8] shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-[#EFECE6] flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#FCFBF8]">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Audit Events', count: counts.total },
                {
                  id: 'lead_status',
                  label: 'Lead Status Updates',
                  count: counts.leadStatus,
                },
                {
                  id: 'cms_content',
                  label: 'CMS Content Changes',
                  count: counts.cmsContent,
                },
                {
                  id: 'security_auth',
                  label: 'Failed Logins & Auth',
                  count: counts.securityAuth,
                },
              ] as const
            ).map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`audit-filter-category-${tab.id}`}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0B3B24] text-white'
                      : 'text-[#57554F] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-black/[0.06] text-[#57554F]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Highlight Anomaly Toggle, Severity Select, Search & CSV Download */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={highlightAnomaly}
              data-testid="highlight-anomaly-toggle"
              onClick={() => setHighlightAnomaly((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                highlightAnomaly
                  ? 'border-red-600 bg-red-600 text-white shadow-2xs'
                  : 'border-[#E2DDD3] bg-white text-[#141413] hover:bg-[#FAF9F5]'
              }`}
            >
              <Flame
                className={`w-3.5 h-3.5 ${
                  highlightAnomaly ? 'text-white' : 'text-red-600'
                }`}
              />
              <span>Highlight Anomaly</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono tabular-nums ${
                  highlightAnomaly
                    ? 'bg-white/20 text-white'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {counts.anomalyCount}
              </span>
            </button>

            <select
              aria-label="Filter system audit log by severity"
              data-testid="audit-severity-select"
              value={severityFilter}
              onChange={(e) =>
                setSeverityFilter(
                  e.target.value as 'all' | SystemAuditSeverity
                )
              }
              className="rounded-xl border border-[#E2DDD3] bg-white px-3 py-2 text-xs font-medium text-[#141413] cursor-pointer"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical (Failed Logins)</option>
              <option value="warning">Warning (Overrides &amp; Blocks)</option>
              <option value="info">Verified (Standard Actions)</option>
            </select>

            <div className="flex items-center gap-2 rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2 text-xs min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-[#737068] shrink-0" />
              <input
                type="search"
                data-testid="system-audit-search-input"
                aria-label="Search system audit log by actor, action, or resource"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search action, actor, resource..."
                className="bg-transparent text-xs text-[#141413] placeholder:text-[#8C887F] focus:outline-none w-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear audit search"
                  className="text-[#737068] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="download-filtered-audit-csv-btn"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-xl border border-[#0B3B24] bg-[#0B3B24] hover:bg-[#123826] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV ({filteredEntries.length})</span>
            </button>
          </div>
        </div>

        {/* Temporal Window / Date-Range Filter Bar */}
        <div
          data-testid="system-audit-date-range-bar"
          className="px-5 py-3.5 border-b border-[#EFECE6] bg-[#FAF9F5] flex flex-col xl:flex-row xl:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold text-[#0B2418]">
              <Calendar className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>Temporal Window</span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-[#57554F]">
                <span className="font-medium">From</span>
                <input
                  type="date"
                  data-testid="system-audit-start-date"
                  aria-label="Audit log start date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setDatePreset('custom');
                  }}
                  className="rounded-lg border border-[#E2DDD3] bg-white px-2.5 py-1.5 text-xs font-mono text-[#141413] focus:outline-none focus:border-[#0B3B24]"
                />
              </label>

              <span className="text-xs text-[#8C887F]">—</span>

              <label className="inline-flex items-center gap-1.5 text-xs text-[#57554F]">
                <span className="font-medium">To</span>
                <input
                  type="date"
                  data-testid="system-audit-end-date"
                  aria-label="Audit log end date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setDatePreset('custom');
                  }}
                  className="rounded-lg border border-[#E2DDD3] bg-white px-2.5 py-1.5 text-xs font-mono text-[#141413] focus:outline-none focus:border-[#0B3B24]"
                />
              </label>
            </div>

            {hasDateFilter && (
              <div className="inline-flex items-center gap-2">
                <span
                  data-testid="audit-active-date-window"
                  className="px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-mono font-semibold text-[#047857]"
                >
                  {startDate || 'Earliest'} → {endDate || 'Latest'} ({filteredEntries.length})
                </span>
                <button
                  type="button"
                  data-testid="system-audit-clear-dates"
                  onClick={handleClearDateRange}
                  className="px-2.5 py-1 rounded-lg border border-[#E2DDD3] bg-white hover:bg-[#F2EFE9] text-[11px] font-semibold text-[#57554F] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Clear Dates</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Temporal Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-[#737068] mr-1">
              Quick Range:
            </span>
            {(
              [
                { id: 'all', label: 'All Dates' },
                { id: '24h', label: 'Last 24h' },
                { id: '7d', label: 'Last 7 Days' },
                { id: '30d', label: 'Last 30 Days' },
              ] as const
            ).map((preset) => {
              const active = datePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`audit-date-preset-${preset.id}`}
                  onClick={() => handleSelectDatePreset(preset.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B2418] text-white'
                      : 'bg-white border border-[#E2DDD3] text-[#57554F] hover:bg-[#F2EFE9]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Anomaly Mode Banner */}
        {highlightAnomaly && (
          <div
            data-testid="anomaly-mode-active-banner"
            className="px-5 py-2.5 border-b border-red-200 bg-red-50/80 flex flex-wrap items-center justify-between gap-2 text-xs text-red-900"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <Flame className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span>
                <strong>Highlight Anomaly Active:</strong> Filtering and flagging{' '}
                {filteredEntries.length} event(s) with <code>critical</code> or{' '}
                <code>warning</code> severity.
              </span>
            </span>
            <button
              type="button"
              onClick={() => setHighlightAnomaly(false)}
              className="text-[11px] font-mono font-semibold underline cursor-pointer text-red-800"
            >
              Show All Events
            </button>
          </div>
        )}

        {/* Audit Log Table */}
        <div className="overflow-x-auto">
          <table
            data-testid="system-audit-table"
            className="w-full text-left border-collapse text-xs"
          >
            <thead>
              <tr className="border-b border-[#EFECE6] bg-[#FAF9F5] text-[#57554F]">
                <th className="py-3.5 px-5 font-semibold whitespace-nowrap">
                  Timestamp (UTC)
                </th>
                <th className="py-3.5 px-5 font-semibold whitespace-nowrap">
                  Category
                </th>
                <th className="py-3.5 px-5 font-semibold whitespace-nowrap">
                  Severity &amp; Outcome
                </th>
                <th className="py-3.5 px-5 font-semibold">
                  Critical Action &amp; Audit Trail Detail
                </th>
                <th className="py-3.5 px-5 font-semibold whitespace-nowrap">
                  Actor
                </th>
                <th className="py-3.5 px-5 font-semibold whitespace-nowrap text-right">
                  Target Resource
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 px-6 text-center text-xs text-[#57554F]"
                  >
                    No system audit records match the active filter criteria.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const sevStyle = SEVERITY_BADGE_STYLES[entry.severity];
                  const catStyle = CATEGORY_BADGE_STYLES[entry.category];
                  const isAnomaly = isSystemAuditAnomaly(entry);
                  const anomalyHighlightClass =
                    highlightAnomaly && isAnomaly
                      ? entry.severity === 'critical'
                        ? 'border-l-4 border-l-red-600 bg-red-50/35 hover:bg-red-50/60'
                        : 'border-l-4 border-l-amber-500 bg-amber-50/35 hover:bg-amber-50/60'
                      : 'hover:bg-[#FAF9F5]';

                  return (
                    <tr
                      key={entry.id}
                      data-testid="system-audit-row"
                      data-audit-category={entry.category}
                      data-audit-severity={entry.severity}
                      data-anomaly-flagged={
                        highlightAnomaly && isAnomaly ? 'true' : 'false'
                      }
                      className={`transition-colors ${anomalyHighlightClass}`}
                    >
                      <td className="py-4 px-5 align-top font-mono text-[11px] text-[#57554F] tabular-nums whitespace-nowrap">
                        {entry.formattedTime}
                      </td>

                      <td className="py-4 px-5 align-top whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold"
                          style={{
                            backgroundColor: catStyle.bg,
                            borderColor: catStyle.border,
                            color: catStyle.text,
                          }}
                        >
                          {entry.categoryLabel}
                        </span>
                      </td>

                      <td className="py-4 px-5 align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 flex-wrap">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold"
                            style={{
                              backgroundColor: sevStyle.bg,
                              borderColor: sevStyle.border,
                              color: sevStyle.text,
                            }}
                          >
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: sevStyle.dot }}
                            />
                            <span>{sevStyle.label}</span>
                          </span>
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#57554F]">
                            · {entry.outcome}
                          </span>
                          {isAnomaly && (
                            <span
                              data-testid="anomaly-flag-badge"
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                                highlightAnomaly
                                  ? 'bg-red-700 text-white'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              ANOMALY
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-5 align-top space-y-1 max-w-xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#F2EFE9] text-[#141413]">
                            {entry.action}
                          </span>
                          <p className="font-semibold text-[#141413] text-xs">
                            {entry.title}
                          </p>
                        </div>
                        <p className="text-[#57554F] text-xs leading-relaxed">
                          {entry.description}
                        </p>
                      </td>

                      <td className="py-4 px-5 align-top font-mono text-[11px] text-[#141413] whitespace-nowrap">
                        {entry.actor}
                      </td>

                      <td className="py-4 px-5 align-top font-mono text-[11px] text-[#57554F] text-right whitespace-nowrap">
                        {entry.targetResource}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-3.5 border-t border-[#EFECE6] bg-[#FAF9F5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57554F]">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>
              All failed login attempts on <code>/admin/login</code>, CMS revisions, and lead status updates are automatically appended to this security trail.
            </span>
          </span>
          <span className="font-mono text-[11px] tabular-nums">
            Showing {filteredEntries.length} of {allEntries.length} events
          </span>
        </div>
      </div>

      {/* Security Digest Modal */}
      {isDigestOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="security-digest-modal-title"
          data-testid="security-digest-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl border border-[#E2DDD3] shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#EFECE6] pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#C59B27] font-semibold">
                    SECURITY DIGEST • TEMPORAL FREQUENCY SUMMARY
                  </span>
                  <span
                    data-testid="digest-risk-posture-badge"
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      securityDigest.riskPosture === 'ELEVATED'
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : securityDigest.riskPosture === 'MODERATE'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    POSTURE: {securityDigest.riskPosture}
                  </span>
                </div>
                <h2
                  id="security-digest-modal-title"
                  className="font-serif text-2xl sm:text-3xl font-bold text-[#0B2418] text-left"
                >
                  Security &amp; CMS Activity Digest
                </h2>
                <p
                  data-testid="digest-window-label"
                  className="text-xs font-mono text-[#57554F]"
                >
                  Selected Window: {securityDigest.windowLabel} ({securityDigest.spanDays}{' '}
                  day span · {securityDigest.totalEventsInWindow} total events)
                </p>
              </div>

              <button
                type="button"
                data-testid="close-security-digest-btn"
                aria-label="Close Security Digest modal"
                onClick={() => setIsDigestOpen(false)}
                className="p-2 rounded-full border border-[#E2DDD3] hover:bg-[#F2EFE9] text-[#57554F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Digest Frequency Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-red-200 bg-red-50/40 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-red-900">
                    Failed Login Attempts
                  </span>
                  <ShieldAlert className="w-4 h-4 text-red-700" />
                </div>
                <p
                  data-testid="digest-failed-login-count"
                  className="font-serif text-3xl font-bold text-red-950 tabular-nums"
                >
                  {securityDigest.failedLoginCount}
                </p>
                <p
                  data-testid="digest-failed-login-frequency"
                  className="text-[11px] font-mono text-red-800"
                >
                  {securityDigest.failedLoginFrequencyPerDay} attempts / day ·{' '}
                  {securityDigest.blockedAuthCount} total blocked
                </p>
              </div>

              <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-900">
                    CMS Content Changes
                  </span>
                  <FileEdit className="w-4 h-4 text-purple-700" />
                </div>
                <p
                  data-testid="digest-cms-change-count"
                  className="font-serif text-3xl font-bold text-purple-950 tabular-nums"
                >
                  {securityDigest.cmsChangeCount}
                </p>
                <p
                  data-testid="digest-cms-change-frequency"
                  className="text-[11px] font-mono text-purple-800"
                >
                  {securityDigest.cmsChangeFrequencyPerDay} changes / day in Website Studio
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-900">
                    Flagged Anomalies
                  </span>
                  <Flame className="w-4 h-4 text-amber-700" />
                </div>
                <p
                  data-testid="digest-anomaly-count"
                  className="font-serif text-3xl font-bold text-amber-950 tabular-nums"
                >
                  {securityDigest.anomalyCount}
                </p>
                <p className="text-[11px] font-mono text-amber-800">
                  {securityDigest.criticalCount} critical · {securityDigest.warningCount}{' '}
                  warning
                </p>
              </div>
            </div>

            {/* Detailed Breakdown Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Failed Login & Blocked Actors */}
              <div className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-4 space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#0B2418]">
                  Failed Login &amp; Blocked Actors ({securityDigest.failedLoginActors.length})
                </h3>
                {securityDigest.failedLoginActors.length === 0 ? (
                  <p className="text-xs text-[#737068]">
                    No failed login attempts recorded in this date range.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {securityDigest.failedLoginActors.map((item) => (
                      <div
                        key={item.actor}
                        className="rounded-lg border border-[#E2DDD3] bg-white p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-mono font-semibold text-[#141413] truncate">
                            {item.actor}
                          </p>
                          <p className="text-[11px] text-[#737068]">
                            {item.lastAction} · {item.lastSeen}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 font-mono text-[11px] font-bold shrink-0">
                          {item.count}x blocked
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CMS Content Revisions */}
              <div className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-4 space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#0B2418]">
                  CMS Content Changes ({securityDigest.cmsModifiedResources.length})
                </h3>
                {securityDigest.cmsModifiedResources.length === 0 ? (
                  <p className="text-xs text-[#737068]">
                    No CMS content changes recorded in this date range.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {securityDigest.cmsModifiedResources.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-[#E2DDD3] bg-white p-3 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                            {item.action}
                          </span>
                          <span className="font-mono text-[11px] text-[#737068]">
                            {item.formattedTime}
                          </span>
                        </div>
                        <p className="font-semibold text-[#141413] truncate">
                          {item.title}
                        </p>
                        <p className="font-mono text-[11px] text-[#57554F] truncate">
                          {item.resource} · by {item.actor}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] pt-4">
              <button
                type="button"
                data-testid="digest-activate-anomaly-filter-btn"
                onClick={() => {
                  setHighlightAnomaly(true);
                  setIsDigestOpen(false);
                }}
                className="px-4 py-2 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-red-600" />
                <span>Highlight Anomalies in Table ({securityDigest.anomalyCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDigestOpen(false)}
                className="px-5 py-2 rounded-full bg-[#0B2418] hover:bg-[#123826] text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
