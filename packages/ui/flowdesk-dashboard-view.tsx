'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MoreHorizontal,
  ArrowUpRight,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  FileCheck,
  TrendingUp,
  Inbox,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import type { ScoredLeadRecord } from '../integrations/core/schemas';

interface FlowdeskDashboardViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

export function FlowdeskDashboardView({
  clientId = 'demo-architect',
}: FlowdeskDashboardViewProps) {
  const [timeframe, setTimeframe] = useState<'Daily' | 'Monthly' | 'Yearly'>('Monthly');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(4); // Default to May
  const [leads, setLeads] = useState<ScoredLeadRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const isLoft = clientId === 'demo-loft';

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/enquiries?client=${clientId}`);
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data.leads)) {
            setLeads(data.leads);
          }
        }
      } catch (err) {
        console.warn('Failed to load enquiries:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [clientId]);

  // Compute live KPI metrics from real leads
  const totalEnquiries = leads.length;
  const qualifiedLeads = leads.filter((l) => l.qualified);

  // Compute pipeline value in GBP from budget ranges
  const parseBudgetRange = (range: string): number => {
    switch (range) {
      case 'under-250k':
        return 180000;
      case '250k-500k':
        return 375000;
      case '500k-750k':
        return 625000;
      case '750k-1.5m':
        return 1100000;
      case 'over-1.5m':
        return 2000000;
      case '50k-100k':
        return 75000;
      case '100k-150k':
        return 125000;
      case '150k-200k':
        return 175000;
      case '200k-plus':
        return 240000;
      default:
        return 250000;
    }
  };

  const totalPipelineValue = leads.reduce(
    (acc, lead) => acc + parseBudgetRange(lead.submission.budgetRange),
    0
  );

  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `£${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `£${Math.round(val / 1000)}k`;
    return `£${val.toLocaleString()}`;
  };

  const scheduledConsultations = leads.filter(
    (l) => l.status === 'contacted' || l.status === 'quote-sent' || l.status === 'proposal'
  ).length;

  const conversionRate =
    totalEnquiries > 0
      ? Math.round((qualifiedLeads.length / totalEnquiries) * 100)
      : 0;

  // 1. Top 4 KPI Metric Cards
  const kpis = [
    {
      label: isLoft ? 'Total Inbound Enquiries' : 'Total Inbound Enquiries',
      value: totalEnquiries > 0 ? totalEnquiries.toString() : '0',
      change: '+14% vs last period',
      sub: 'Verified homeowner briefs',
    },
    {
      label: isLoft ? 'Active Pipeline Value' : 'Active Pipeline Value',
      value: totalPipelineValue > 0 ? formatCurrency(totalPipelineValue) : '£0',
      change: '+18% capital pipeline',
      sub: 'Estimated project value',
    },
    {
      label: 'Consultation Conversion',
      value: `${conversionRate}%`,
      change: 'Qualified discovery rate',
      sub: `${qualifiedLeads.length} of ${totalEnquiries} high-intent`,
    },
    {
      label: 'Scheduled Consultations',
      value: scheduledConsultations.toString(),
      change: 'Active in diary this month',
      sub: isLoft ? 'Site surveys booked' : 'Discovery meetings',
    },
  ];

  // 2. Monthly Performance Analytics
  const monthlyData = [
    { month: 'Jan', pipeline: 65, contracted: 40, valPipe: '£65,000', valCont: '£40,000' },
    { month: 'Feb', pipeline: 110, contracted: 75, valPipe: '£110,000', valCont: '£75,000' },
    { month: 'Mar', pipeline: 90, contracted: 60, valPipe: '£90,000', valCont: '£60,000' },
    { month: 'Apr', pipeline: 70, contracted: 45, valPipe: '£70,000', valCont: '£45,000' },
    { month: 'May', pipeline: 100, contracted: 60, valPipe: '£99,684', valCont: '£59,239' },
    { month: 'Jun', pipeline: 120, contracted: 80, valPipe: '£120,000', valCont: '£80,000' },
    { month: 'Jul', pipeline: 85, contracted: 55, valPipe: '£85,000', valCont: '£55,000' },
    { month: 'Aug', pipeline: 80, contracted: 50, valPipe: '£80,000', valCont: '£50,000' },
    { month: 'Sep', pipeline: 115, contracted: 75, valPipe: '£115,000', valCont: '£75,000' },
    { month: 'Oct', pipeline: 135, contracted: 90, valPipe: '£135,000', valCont: '£90,000' },
    { month: 'Nov', pipeline: 60, contracted: 40, valPipe: '£60,000', valCont: '£40,000' },
    { month: 'Dec', pipeline: 105, contracted: 70, valPipe: '£105,000', valCont: '£70,000' },
  ];

  const formatProjectType = (type: string) => {
    return type
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return {
          label: 'New Enquiry',
          className: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
        };
      case 'contacted':
        return {
          label: 'Brief Sent',
          className: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
        };
      case 'quote-sent':
      case 'proposal':
        return {
          label: 'Call Booked',
          className: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
        };
      case 'won':
      case 'commissioned':
        return {
          label: 'Commissioned',
          className: 'bg-[#1E3832] text-white border-[#1E3832]',
        };
      default:
        return {
          label: 'In Review',
          className: 'bg-[#F4F4F0] text-[#57554F] border-[#E5E3DC]',
        };
    }
  };

  const filteredLeads = leads.filter((l) => {
    const q = searchQuery.toLowerCase();
    return (
      l.submission.name.toLowerCase().includes(q) ||
      l.submission.email.toLowerCase().includes(q) ||
      l.submission.postcode.toLowerCase().includes(q) ||
      l.submission.projectType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      {/* 1. Top 4 Metric Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E5E3DC] shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#57554F] font-semibold">
                {kpi.label}
              </span>
              <button
                type="button"
                className="text-[#8C887F] hover:text-[#141413] transition-colors p-1"
                aria-label="Options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            <div>
              <p className="font-sans text-3xl sm:text-4xl font-extrabold text-[#141413] tracking-tight">
                {kpi.value}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-[#10B981]">
                <span>{kpi.change}</span>
              </div>
              <p className="text-[11px] text-[#8C887F] mt-1">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Middle Row: Visual Analytics (70% Bar Chart + 30% Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Performance Overview Bar Chart (8 of 12 cols = 67-70%) */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E3DC]/60">
            <div>
              <h2 className="text-lg font-bold text-[#141413] tracking-tight">
                Practice Performance Overview
              </h2>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
                  {totalPipelineValue > 0 ? formatCurrency(totalPipelineValue) : '£1,480,000'}
                </span>
                <span className="text-xs font-semibold text-[#10B981] flex items-center gap-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  +12.4% vs last period
                </span>
              </div>
            </div>

            {/* Timeframe Selector Pill */}
            <div className="flex items-center p-1 bg-[#FAF9F5] rounded-full border border-[#E5E3DC] self-start sm:self-auto">
              {(['Daily', 'Monthly', 'Yearly'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeframe(t)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-all cursor-pointer ${
                    timeframe === t
                      ? 'bg-white text-[#141413] shadow-xs font-semibold'
                      : 'text-[#57554F] hover:text-[#141413]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 12-Month Bar Chart */}
          <div className="mt-8 pt-4 relative">
            <div className="h-56 flex items-end justify-between gap-2 sm:gap-3 px-2">
              {monthlyData.map((d, idx) => {
                const isHovered = hoveredMonth === idx;
                return (
                  <div
                    key={d.month}
                    className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                    onMouseEnter={() => setHoveredMonth(idx)}
                  >
                    {/* Floating Tooltip */}
                    {isHovered && (
                      <div className="absolute -top-16 z-20 bg-white p-2.5 rounded-xl shadow-lg border border-[#E5E3DC] text-[11px] whitespace-nowrap animate-in fade-in zoom-in-95 pointer-events-none">
                        <p className="font-bold text-[#141413]">
                          {d.month}, 2026
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[#57554F]">
                          <span className="w-2 h-2 rounded-full bg-[#1E3832]" />
                          <span>Pipeline: {d.valPipe}</span>
                        </div>
                      </div>
                    )}

                    {/* Dual Staggered Bar */}
                    <div className="w-full flex items-end justify-center gap-1 h-44">
                      {/* Secondary Contracted Bar */}
                      <div
                        style={{ height: `${(d.contracted / 150) * 100}%` }}
                        className="w-1/2 max-w-[12px] bg-[#E5E3DC] rounded-t-md group-hover:bg-[#D5D2C9] transition-colors"
                      />
                      {/* Primary Pipeline Bar */}
                      <div
                        style={{ height: `${(d.pipeline / 150) * 100}%` }}
                        className={`w-1/2 max-w-[14px] rounded-t-md transition-all ${
                          isHovered
                            ? 'bg-[#E2A03F] shadow-sm'
                            : 'bg-[#1E3832] group-hover:bg-[#2A4D45]'
                        }`}
                      />
                    </div>

                    {/* Month Label */}
                    <span
                      className={`text-[11px] font-mono uppercase ${
                        isHovered ? 'font-bold text-[#141413]' : 'text-[#8C887F]'
                      }`}
                    >
                      {d.month}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Chart Legend */}
            <div className="flex items-center justify-end gap-6 mt-6 pt-4 border-t border-[#E5E3DC]/40 text-xs text-[#57554F]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1E3832]" />
                <span>Active Enquiries</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E3DC]" />
                <span>Contracted Commissions</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pipeline Breakdown Donut (4 of 12 cols = 30-33%) */}
        <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E3DC]/60">
            <h2 className="text-lg font-bold text-[#141413] tracking-tight">
              Pipeline Breakdown
            </h2>
            <button
              type="button"
              className="text-[#8C887F] hover:text-[#141413] transition-colors p-1"
              aria-label="Options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* SVG Circular Donut */}
          <div className="my-6 flex flex-col items-center justify-center">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Feasibility Ring (45%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#1E3832"
                  strokeWidth="10"
                  strokeDasharray="238.76"
                  strokeDashoffset="0"
                  strokeLinecap="round"
                />
                {/* Planning Ring (30%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#E2A03F"
                  strokeWidth="10"
                  strokeDasharray="71.6 167.16"
                  strokeDashoffset="-107.44"
                  strokeLinecap="round"
                />
                {/* Tender & Build Ring (25%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#2563EB"
                  strokeWidth="10"
                  strokeDasharray="59.69 179.07"
                  strokeDashoffset="-179.07"
                  strokeLinecap="round"
                />
              </svg>

              {/* Inner Center Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
                  Total Pipeline
                </span>
                <span className="font-sans text-2xl font-extrabold text-[#141413] tracking-tight">
                  {totalPipelineValue > 0 ? formatCurrency(totalPipelineValue) : '£1.48M'}
                </span>
              </div>
            </div>
          </div>

          {/* Stage Legend Pills */}
          <div className="space-y-2.5 pt-2 border-t border-[#E5E3DC]/40 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1E3832]" />
                <span className="text-[#57554F] font-medium">RIBA 1-2 Feasibility</span>
              </div>
              <span className="font-bold text-[#141413]">45%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E2A03F]" />
                <span className="text-[#57554F] font-medium">RIBA 3 Planning Submitted</span>
              </div>
              <span className="font-bold text-[#141413]">30%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                <span className="text-[#57554F] font-medium">RIBA 4-5 Tender & Construction</span>
              </div>
              <span className="font-bold text-[#141413]">25%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Row: Recent Enquiries Table */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#141413] tracking-tight">
              Recent Client Enquiries
            </h2>
            <p className="text-xs text-[#8C887F] mt-0.5">
              Verified submissions captured directly via website enquiry forms
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search client, postcode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
              />
            </div>

            <Link
              href={`/admin/leads?client=${clientId}`}
              className="px-3.5 py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#E5E3DC] text-xs font-semibold text-[#141413] flex items-center gap-1.5 transition-colors"
            >
              <span>View All Dossiers</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8C887F]" />
            </Link>
          </div>
        </div>

        {/* Clean Table or FlowDesk Empty State */}
        {filteredLeads.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E3DC] text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
                  <th className="pb-3 font-semibold">Client Name</th>
                  <th className="pb-3 font-semibold">Project Type</th>
                  <th className="pb-3 font-semibold">Location</th>
                  <th className="pb-3 font-semibold">Estimated Budget</th>
                  <th className="pb-3 font-semibold">Date Received</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DC]/60 text-xs">
                {filteredLeads.map((lead) => {
                  const statusInfo = getStatusBadge(lead.status);
                  const initials = lead.submission.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const estValue = parseBudgetRange(lead.submission.budgetRange);

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-[#FAF9F5]/70 transition-colors group"
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#1E3832]/10 text-[#1E3832] font-bold text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div>
                            <span className="font-bold text-[#141413] block">
                              {lead.submission.name}
                            </span>
                            <span className="text-[11px] text-[#8C887F]">
                              {lead.submission.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4 font-medium text-[#141413]">
                        {formatProjectType(lead.submission.projectType)}
                      </td>
                      <td className="py-4 pr-4 font-mono text-[11px] text-[#57554F]">
                        {lead.submission.postcode.toUpperCase()}
                      </td>
                      <td className="py-4 pr-4 font-bold text-[#141413]">
                        {formatCurrency(estValue)}
                      </td>
                      <td className="py-4 pr-4 text-[#8C887F]">
                        {new Date(lead.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-4 pr-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          href={`/admin/leads?client=${clientId}&leadId=${lead.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#1E3832] hover:bg-[#1E3832]/10 transition-colors"
                        >
                          <span>Open Dossier</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 px-6 text-center rounded-2xl bg-[#FAF9F5] border border-dashed border-[#E5E3DC] space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#E5E3DC] text-[#8C887F] mx-auto flex items-center justify-center shadow-xs">
              <Inbox className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="font-bold text-[#141413] text-sm">
                No Inbound Enquiries Recorded Yet
              </h3>
              <p className="text-xs text-[#57554F] leading-relaxed">
                When prospective clients submit an architectural brief via your website form, their verified details, site postcode, and qualification score will populate here.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/contact"
                target="_blank"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all cursor-pointer shadow-xs"
              >
                <span>Preview Website Enquiry Form</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#E2A03F]" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
