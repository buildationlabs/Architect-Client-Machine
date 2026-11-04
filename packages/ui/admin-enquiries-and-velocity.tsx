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
import { Filter } from 'lucide-react';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import {
  compute30DayLeadVelocity,
  filterLeadsByQualificationStatus,
  isLeadQualified,
  type EnquiryFilterStatus,
} from '../integrations/core/lead-analytics';
import { DownloadLeadReportButton } from './download-lead-report-button';

export { compute30DayLeadVelocity, filterLeadsByQualificationStatus, type EnquiryFilterStatus };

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

export function CapturedEnquiriesSection({
  leads = [],
  clientId = 'demo-architect',
  accentColor = '#9E3B24',
  borderColor = '#E2DDD3',
  qualificationThreshold = 60,
}: CapturedEnquiriesSectionProps) {
  const [statusFilter, setStatusFilter] = useState<EnquiryFilterStatus>('All');
  const safeLeads = useMemo(() => (Array.isArray(leads) ? leads : []), [leads]);

  const filteredLeads = useMemo(
    () => filterLeadsByQualificationStatus(safeLeads, statusFilter),
    [safeLeads, statusFilter]
  );

  const qualifiedCount = useMemo(
    () => safeLeads.filter((l) => isLeadQualified(l)).length,
    [safeLeads]
  );
  const excludedCount = safeLeads.length - qualifiedCount;

  return (
    <div className="space-y-5" data-testid="captured-enquiries-section">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1 text-center lg:text-left">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#141413] text-center lg:text-left">
            Captured Project Enquiries &amp; Qualification Breakdown
          </h2>
          <p className="text-xs text-[#57554F]">
            Transparent 100-point lead scoring breakdown across Budget Fit (25), Service Area (20), Project Scope (15), Timeline (15), Planning Status (10), Phone Verification (10), and Brief Detail (5).
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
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

          <DownloadLeadReportButton
            leads={filteredLeads}
            clientId={clientId}
            accentColor={accentColor}
          />
        </div>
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
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center text-xs text-[#57554F]">
                  No project enquiries match the selected filter ({statusFilter}).
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const qualified = isLeadQualified(lead);
                return (
                  <tr
                    key={lead.id}
                    data-testid={`enquiry-row-${lead.id}`}
                    data-qualification={qualified ? 'Qualified' : 'Excluded'}
                    className="hover:bg-[#FAF9F5] transition-colors"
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
                    <td className="py-4 px-4 align-top font-mono tabular-nums">
                      <p className="font-semibold text-base text-[#141413]">{lead.score}/100</p>
                      <p className="text-[11px] text-[#57554F]">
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
                    <td className="py-4 px-4 align-top font-mono text-[#141413]">
                      {lead.status}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
