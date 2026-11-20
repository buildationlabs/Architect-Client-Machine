'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  MapPin,
  Clock,
  CheckCircle2,
  Download,
  Calendar,
  Filter,
} from 'lucide-react';

interface FlowdeskReportsViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

export function FlowdeskReportsView({
  clientId = 'demo-architect',
}: FlowdeskReportsViewProps) {
  const [selectedBorough, setSelectedBorough] = useState<string>('all');
  const isLoft = clientId === 'demo-loft';

  const boroughData = [
    {
      borough: 'London Borough of Islington',
      short: 'Islington',
      commissions: isLoft ? 14 : 12,
      revenue: isLoft ? '£1,180,000' : '£1,150,000',
      winRate: '96%',
      avgWeeks: '7.2 wks',
    },
    {
      borough: 'Royal Borough of Kensington & Chelsea',
      short: 'Kensington',
      commissions: isLoft ? 10 : 8,
      revenue: isLoft ? '£920,000' : '£980,000',
      winRate: '92%',
      avgWeeks: '8.4 wks',
    },
    {
      borough: 'London Borough of Camden',
      short: 'Camden',
      commissions: isLoft ? 8 : 7,
      revenue: isLoft ? '£680,000' : '£740,000',
      winRate: '94%',
      avgWeeks: '7.8 wks',
    },
    {
      borough: 'London Borough of Richmond upon Thames',
      short: 'Richmond',
      commissions: isLoft ? 6 : 5,
      revenue: isLoft ? '£540,000' : '£620,000',
      winRate: '95%',
      avgWeeks: '7.1 wks',
    },
  ];

  const funnelStages = [
    { stage: '1. Inbound Project Enquiries', count: '1,245', pct: '100%', color: 'bg-[#2563EB]' },
    { stage: '2. Desktop Feasibility Qualified', count: '420', pct: '33.7%', color: 'bg-[#3B82F6]' },
    { stage: '3. Principal Consultation / Survey', count: '180', pct: '14.4%', color: 'bg-[#60A5FA]' },
    { stage: '4. Signed Commissions & Instructions', count: '96', pct: '7.7%', color: 'bg-[#10B981]' },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Top Summary Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div>
          <h2 className="font-sans text-2xl font-extrabold text-[#141413]">
            {isLoft ? 'Loft Build & Conversion Velocity' : 'Revenue & Conversion Velocity'}
          </h2>
          <p className="text-xs text-[#57554F] pt-0.5">
            Real-time planning turnaround, borough fee yields, and stage progression rates across Greater London.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Exporting Q2 Financial & Planning Velocity Dossier (CSV)...')}
          className="px-5 py-2.5 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] hover:bg-white text-xs font-bold text-[#141413] flex items-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Velocity Report</span>
        </button>
      </div>

      {/* 2. Three KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#57554F] font-semibold">
            Average Project Value
          </span>
          <p className="font-sans text-3xl font-extrabold text-[#141413]">
            {isLoft ? '£68,500' : '£38,400'}
          </p>
          <p className="text-xs font-semibold text-[#059669]">
            ↑ 8.4% YoY capital increase
          </p>
        </div>

        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#57554F] font-semibold">
            Avg Statutory Planning Speed
          </span>
          <p className="font-sans text-3xl font-extrabold text-[#1E3832]">
            7.4 Weeks
          </p>
          <p className="text-xs font-semibold text-[#57554F]">
            3.8 weeks faster than London average
          </p>
        </div>

        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#57554F] font-semibold">
            Feasibility-to-Contract Ratio
          </span>
          <p className="font-sans text-3xl font-extrabold text-[#141413]">
            72.4%
          </p>
          <p className="text-xs font-semibold text-[#059669]">
            ↑ +11.2% qualification lift
          </p>
        </div>
      </div>

      {/* 3. Borough Velocity Grid & Conversion Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Borough Breakdown Table (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-lg font-bold text-[#141413]">
              Borough Revenue &amp; Planning Velocity
            </h3>
            <span className="text-xs text-[#8C887F] font-mono">Q1–Q2 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E3DC] text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-2 font-semibold">Borough Catchment</th>
                  <th className="py-3 px-2 font-semibold">Commissions</th>
                  <th className="py-3 px-2 font-semibold">Volume</th>
                  <th className="py-3 px-2 font-semibold">Approval</th>
                  <th className="py-3 px-2 font-semibold">Turnaround</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DC]">
                {boroughData.map((b) => (
                  <tr key={b.short} className="hover:bg-[#FAF9F5]/70 transition-colors">
                    <td className="py-4 px-2 font-bold text-[#141413]">
                      {b.short}
                    </td>
                    <td className="py-4 px-2 text-[#57554F] font-mono">
                      {b.commissions} builds
                    </td>
                    <td className="py-4 px-2 font-bold text-[#1E3832]">
                      {b.revenue}
                    </td>
                    <td className="py-4 px-2">
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] font-bold text-[10px]">
                        {b.winRate}
                      </span>
                    </td>
                    <td className="py-4 px-2 font-mono text-[#57554F]">
                      {b.avgWeeks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Conversion Funnel (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-lg font-bold text-[#141413]">
              Conversion Pipeline Funnel
            </h3>
            <span className="text-xs font-bold text-[#059669]">7.7% Net Win</span>
          </div>

          <div className="space-y-4 pt-2">
            {funnelStages.map((st, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141413]">{st.stage}</span>
                  <span className="font-mono font-bold text-[#1E3832]">{st.count}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#FAF9F5] border border-[#E5E3DC] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${st.color} transition-all duration-500`}
                    style={{ width: st.pct }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E5E3DC] text-[11px] text-[#57554F] space-y-1">
            <p>
              • <strong>Referrals:</strong> Account for 54% of instructions with highest fee conversion.
            </p>
            <p>
              • <strong>Direct Website Enquiries:</strong> Generate 28% of qualified leads through structured forms.
            </p>
            <p>
              • <strong>Planning Portal Direct Mail:</strong> Converts 18% of newly registered conservation applications.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
