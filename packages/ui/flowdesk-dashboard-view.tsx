'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';

interface FlowdeskDashboardViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

export function FlowdeskDashboardView({
  clientId = 'demo-architect',
}: FlowdeskDashboardViewProps) {
  const [timeframe, setTimeframe] = useState<'Daily' | 'Monthly' | 'Yearly'>('Monthly');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(4); // Default to May (index 4)

  const isLoft = clientId === 'demo-loft';

  // 1. Top 4 KPI Metrics
  const kpis = [
    {
      label: isLoft ? 'Total Enquiries' : 'Total Leads',
      value: isLoft ? '1,420' : '1,245',
      change: '↑ 3.2% vs last month',
    },
    {
      label: isLoft ? 'Active Lofts' : 'Active Commissions',
      value: isLoft ? '42' : '96',
      change: '↑ 2.1% vs last month',
    },
    {
      label: isLoft ? 'Contract Value' : 'Revenue Pipeline',
      value: isLoft ? '£2.45M' : '£1.85M',
      change: '↑ 12.6% vs last month',
    },
    {
      label: 'Conversion Rate',
      value: isLoft ? '34%' : '28%',
      change: '↑ 3.4% vs last month',
    },
  ];

  // 2. Monthly Performance Bar Chart Data
  const monthlyData = [
    { month: 'Jan', pipeline: 70, contracted: 45, valPipe: '£72,000', valCont: '£46,000' },
    { month: 'Feb', pipeline: 120, contracted: 80, valPipe: '£124,000', valCont: '£82,000' },
    { month: 'Mar', pipeline: 90, contracted: 60, valPipe: '£95,000', valCont: '£61,000' },
    { month: 'Apr', pipeline: 65, contracted: 40, valPipe: '£68,000', valCont: '£42,000' },
    { month: 'May', pipeline: 100, contracted: 60, valPipe: '£99,684', valCont: '£59,239' },
    { month: 'Jun', pipeline: 115, contracted: 75, valPipe: '£118,000', valCont: '£78,000' },
    { month: 'Jul', pipeline: 85, contracted: 55, valPipe: '£88,000', valCont: '£56,000' },
    { month: 'Aug', pipeline: 85, contracted: 50, valPipe: '£86,000', valCont: '£51,000' },
    { month: 'Sep', pipeline: 110, contracted: 70, valPipe: '£112,000', valCont: '£71,000' },
    { month: 'Oct', pipeline: 130, contracted: 85, valPipe: '£134,000', valCont: '£88,000' },
    { month: 'Nov', pipeline: 55, contracted: 35, valPipe: '£58,000', valCont: '£36,000' },
    { month: 'Dec', pipeline: 110, contracted: 70, valPipe: '£114,000', valCont: '£72,000' },
  ];

  // 3. Recent Commissions Table Data
  const recentCommissions = [
    {
      id: 'com-1',
      activity: isLoft
        ? 'Kensington Mansard Loft Conversion'
        : 'Canonbury Regency Villa Refurbishment',
      client: 'Albert Torres',
      avatar: 'AT',
      date: '29 May, 2026',
      price: isLoft ? '£88,000' : '£125,000',
      status: 'Feasibility Review',
      badgeClass: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]',
    },
    {
      id: 'com-2',
      activity: isLoft
        ? 'Islington Victorian Rear Extension'
        : 'Richmond Green Listed Pavilion',
      client: 'Eleanor Pena',
      avatar: 'EP',
      date: '29 May, 2026',
      price: isLoft ? '£64,500' : '£85,000',
      status: 'Stage 5 On-Site',
      badgeClass: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    },
    {
      id: 'com-3',
      activity: isLoft
        ? 'Highbury Hip-to-Gable Master Suite'
        : 'Highbury Terrace Low-Carbon Retrofit',
      client: 'Jerome Bell',
      avatar: 'JB',
      date: '29 May, 2026',
      price: isLoft ? '£92,000' : '£45,000',
      status: 'Planning Submitted',
      badgeClass: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
    },
    {
      id: 'com-4',
      activity: isLoft
        ? 'Chelsea L-Shaped Dormer Loft'
        : 'Spitalfields Weaver’s House Conservation',
      client: 'Kim & Alex Park',
      avatar: 'KP',
      date: '28 May, 2026',
      price: isLoft ? '£115,000' : '£210,000',
      status: 'Tender Won',
      badgeClass: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
    },
    {
      id: 'com-5',
      activity: isLoft
        ? 'Hampstead Wrap-Around Kitchen Infill'
        : 'Camden Infill Townhouse Planning',
      client: 'Sir Edward Vance',
      avatar: 'EV',
      date: '27 May, 2026',
      price: isLoft ? '£78,000' : '£165,000',
      status: 'Stage 5 On-Site',
      badgeClass: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    },
  ];

  const filteredCommissions = recentCommissions.filter(
    (c) =>
      c.activity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              <p className="text-xs font-semibold text-[#059669] pt-1">
                {kpi.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Middle Row: Performance Overview Bar Chart (65%) & Pipeline Value Donut (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Performance Overview Bar Chart */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-mono uppercase tracking-wider text-[#57554F] font-semibold">
                Performance Overview
              </span>
              <div className="flex items-center gap-3">
                <span className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413]">
                  {isLoft ? '£4,850,000' : '£3,628,760'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-bold">
                  ↑ +8% vs last month
                </span>
              </div>
            </div>

            {/* Timeframe Switcher */}
            <div className="flex items-center rounded-full border border-[#E5E3DC] bg-[#FAF9F5] p-1 text-xs">
              {(['Daily', 'Monthly', 'Yearly'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeframe(t)}
                  className={`px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                    timeframe === t
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#8C887F] hover:text-[#141413]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Bar Chart Canvas Simulation with Hover Tooltip */}
          <div className="relative pt-6">
            {/* Active Tooltip Popover (Floats over hovered month) */}
            {hoveredMonth !== null && (
              <div
                className="absolute -top-1 bg-white p-3 rounded-2xl border border-[#E5E3DC] shadow-lg text-xs space-y-1 pointer-events-none z-10"
                style={{
                  left: `clamp(10%, ${((hoveredMonth + 0.5) / 12) * 100}%, 85%)`,
                  transform: 'translateX(-50%)',
                }}
              >
                <p className="font-bold text-[#141413]">
                  {monthlyData[hoveredMonth].month}, 2026
                </p>
                <div className="flex items-center justify-between gap-4 text-[#57554F]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB]" /> Pipeline
                  </span>
                  <span className="font-bold text-[#141413]">
                    {monthlyData[hoveredMonth].valPipe}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 text-[#57554F]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#BFDBFE]" /> Contracted
                  </span>
                  <span className="font-bold text-[#141413]">
                    {monthlyData[hoveredMonth].valCont}
                  </span>
                </div>
              </div>
            )}

            {/* Bars Canvas */}
            <div className="h-56 flex items-end justify-between gap-2 sm:gap-4 border-b border-[#E5E3DC] pb-2">
              {monthlyData.map((d, idx) => (
                <div
                  key={d.month}
                  onMouseEnter={() => setHoveredMonth(idx)}
                  className="flex-1 flex flex-col items-center gap-1 h-full justify-end group cursor-pointer"
                >
                  {/* Dual Bar: Pipeline & Contracted */}
                  <div className="w-full flex items-end justify-center gap-1 h-full">
                    {/* Dark Bar (Pipeline) */}
                    <div
                      className={`w-2.5 sm:w-3.5 rounded-t-sm transition-all duration-300 ${
                        hoveredMonth === idx ? 'bg-[#1E3832]' : 'bg-[#2563EB]'
                      }`}
                      style={{ height: `${d.pipeline}%` }}
                    />
                    {/* Light Bar (Contracted) */}
                    <div
                      className="w-2.5 sm:w-3.5 rounded-t-sm bg-[#BFDBFE] transition-all duration-300"
                      style={{ height: `${d.contracted}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-mono transition-colors ${
                      hoveredMonth === idx
                        ? 'text-[#141413] font-bold'
                        : 'text-[#8C887F]'
                    }`}
                  >
                    {d.month}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pipeline Value Donut Chart */}
        <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold text-[#141413]">
              Pipeline Value
            </h2>
            <button
              type="button"
              className="text-[#8C887F] hover:text-[#141413] transition-colors p-1"
              aria-label="Options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* SVG Circular Donut Chart */}
          <div className="relative flex items-center justify-center py-2">
            <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle track */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#FAF9F5"
                strokeWidth="14"
              />
              {/* Blue Segment: Stage 5 On-Site (45%) */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#2563EB"
                strokeWidth="14"
                strokeDasharray="107.5 131.4"
                strokeDashoffset="0"
                className="transition-all duration-500"
              />
              {/* Gold/Orange Segment: Planning Submitted (35%) */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#F97316"
                strokeWidth="14"
                strokeDasharray="83.6 155.3"
                strokeDashoffset="-107.5"
                className="transition-all duration-500"
              />
              {/* Purple/Sky Segment: Feasibility Review (20%) */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#A855F7"
                strokeWidth="14"
                strokeDasharray="47.8 191.1"
                strokeDashoffset="-191.1"
                className="transition-all duration-500"
              />
            </svg>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]">
                Total Pipeline Value
              </span>
              <span className="font-sans text-2xl font-black text-[#141413]">
                {isLoft ? '£485.0K' : '£326.5K'}
              </span>
            </div>
          </div>

          {/* Donut Legend */}
          <div className="space-y-2 border-t border-[#E5E3DC] pt-4 text-xs font-medium">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#57554F]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                Stage 5 On-Site
              </span>
              <span className="font-bold text-[#141413]">45%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#57554F]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                Planning Submitted
              </span>
              <span className="font-bold text-[#141413]">35%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#57554F]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7]" />
                Feasibility Review
              </span>
              <span className="font-bold text-[#141413]">20%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Row: Recent Commissions Table */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-sans text-xl font-bold text-[#141413]">
            Recent Commissions
          </h2>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search commission..."
                className="pl-9 pr-4 py-2 text-xs rounded-full border border-[#E5E3DC] bg-[#FAF9F5] focus:bg-white focus:outline-none focus:border-[#1E3832] w-56"
              />
            </div>

            {/* Filter Pill */}
            <button
              type="button"
              className="px-4 py-2 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] hover:bg-white text-xs font-semibold text-[#57554F] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E3DC] text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 w-8">
                  <input type="checkbox" className="rounded border-[#E5E3DC]" />
                </th>
                <th className="py-3 px-3 font-semibold">Activity</th>
                <th className="py-3 px-3 font-semibold">Customer</th>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-3 font-semibold">Price</th>
                <th className="py-3 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E3DC]">
              {filteredCommissions.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#FAF9F5]/70 transition-colors group cursor-pointer"
                >
                  <td className="py-4 px-3">
                    <input type="checkbox" className="rounded border-[#E5E3DC]" />
                  </td>
                  <td className="py-4 px-3 font-bold text-[#141413]">
                    {row.activity}
                  </td>
                  <td className="py-4 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-[#1E3832]/5 text-[#1E3832] font-bold text-[10px] flex items-center justify-center shrink-0 border border-[#E5E3DC]">
                        {row.avatar}
                      </div>
                      <span className="font-semibold text-[#141413]">
                        {row.client}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-3 text-[#57554F] font-medium">
                    {row.date}
                  </td>
                  <td className="py-4 px-3 font-bold text-[#141413]">
                    {row.price}
                  </td>
                  <td className="py-4 px-3">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold border tracking-wide uppercase ${row.badgeClass}`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
