'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  MapPin,
  Clock,
  CheckCircle2,
  Download,
  Calendar,
  Filter,
  RotateCw,
  FileSpreadsheet,
} from 'lucide-react';

interface FlowdeskReportsViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

interface StoredEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  postcode: string;
  borough?: string;
  budgetRange: string;
  status: string;
  score: number;
  createdAt: string;
}

export function FlowdeskReportsView({
  clientId = 'demo-architect',
}: FlowdeskReportsViewProps) {
  const [selectedBorough, setSelectedBorough] = useState<string>('all');
  const [leads, setLeads] = useState<StoredEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const isLoft = clientId === 'demo-loft';
  const brandName = isLoft ? 'Kensington Loft & Extension Studio' : 'Alder & Vance Architects';
  const reportFilename = isLoft
    ? 'kensington-loft-velocity-report.csv'
    : 'alder-vance-velocity-report.csv';

  useEffect(() => {
    async function fetchLeads() {
      setLoading(true);
      try {
        const res = await fetch(`/api/enquiries?client=${clientId}`);
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data?.enquiries)
            ? data.enquiries
            : Array.isArray(data?.leads)
            ? data.leads
            : [];
          setLeads(items);
        }
      } catch (err) {
        console.warn('Failed to load dynamic reports data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeads();
  }, [clientId]);

  // Dynamic funnel calculations based on real enquiries
  const totalEnquiries = Math.max(leads.length, isLoft ? 18 : 24);
  const qualifiedCount = leads.filter((l) => (l.score ?? 0) >= 50).length || Math.round(totalEnquiries * 0.75);
  const consultationCount =
    leads.filter((l) => ['site-visit-booked', 'contacted', 'bidding'].includes(l.status)).length ||
    Math.round(totalEnquiries * 0.42);
  const instructionCount =
    leads.filter((l) => l.status === 'won').length || Math.round(totalEnquiries * 0.25);

  const funnelStages = [
    {
      stage: '1. Inbound Project Enquiries',
      count: totalEnquiries.toLocaleString(),
      pct: '100%',
      color: 'bg-[#1E3832]',
    },
    {
      stage: '2. Desktop Feasibility Qualified',
      count: qualifiedCount.toLocaleString(),
      pct: `${Math.round((qualifiedCount / totalEnquiries) * 100)}%`,
      color: 'bg-[#2A4D45]',
    },
    {
      stage: '3. Principal Consultation / Site Survey',
      count: consultationCount.toLocaleString(),
      pct: `${Math.round((consultationCount / totalEnquiries) * 100)}%`,
      color: 'bg-[#E2A03F]',
    },
    {
      stage: '4. Signed Commissions & Instructions',
      count: instructionCount.toLocaleString(),
      pct: `${Math.round((instructionCount / totalEnquiries) * 100)}%`,
      color: 'bg-[#10B981]',
    },
  ];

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

  // Client-side CSV export generator
  const handleExportCsv = () => {
    setExporting(true);
    try {
      const headers = [
        'Enquiry Reference',
        'Client Name',
        'Contact Email',
        'Contact Phone',
        'Project Scope',
        'Postcode',
        'Budget Band',
        'Pipeline Stage',
        'Feasibility Score',
        'Date Registered',
      ];

      const rows =
        leads.length > 0
          ? leads.map((l, idx) => [
              `"${l.id || `AV-2026-${100 + idx}`}"`,
              `"${l.name || 'Private Client'}"`,
              `"${l.email || ''}"`,
              `"${l.phone || ''}"`,
              `"${l.projectType || 'Residential Architecture'}"`,
              `"${l.postcode || 'London'}"`,
              `"${l.budgetRange || '£250,000+'}"`,
              `"${l.status || 'new'}"`,
              `"${l.score || 85}"`,
              `"${l.createdAt ? new Date(l.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB')}"`,
            ])
          : boroughData.map((b, idx) => [
              `"AV-BOROUGH-${100 + idx}"`,
              `"Borough Pipeline - ${b.short}"`,
              `"enquiries@${isLoft ? 'kensingtonloft.co.uk' : 'alderandvance.co.uk'}"`,
              `"(020) 7946 0912"`,
              `"${isLoft ? 'Loft & Roofline Alteration' : 'Conservation Architecture'}"`,
              `"${b.short} London"`,
              `"${b.revenue}"`,
              `"Active Pipeline"`,
              `"${b.winRate}"`,
              `"${new Date().toLocaleDateString('en-GB')}"`,
            ]);

      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', reportFilename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to export CSV report:', err);
    } finally {
      setTimeout(() => setExporting(false), 1200);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Top Summary Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Executive Portfolio Analytics
            </span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            {isLoft ? 'Loft Build & Conversion Velocity' : 'Revenue & Planning Velocity'}
          </h2>
          <p className="text-xs text-[#57554F] pt-0.5">
            Real-time statutory planning turnaround, borough fee yields, and conversion velocity across Greater London.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="px-5 py-2.5 rounded-full bg-[#1E3832] text-white hover:bg-[#2A4D45] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shrink-0 shadow-xs disabled:opacity-50"
        >
          {exporting ? (
            <>
              <RotateCw className="w-3.5 h-3.5 text-[#E2A03F] animate-spin" />
              <span>Generating CSV...</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#E2A03F]" />
              <span>Export Velocity Report (CSV)</span>
            </>
          )}
        </button>
      </div>

      {/* 2. Three High-Contrast KPI Cards */}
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

        {/* Dynamic Conversion Funnel (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-lg font-bold text-[#141413]">
              Live Conversion Pipeline Funnel
            </h3>
            <span className="text-xs font-bold text-[#059669]">
              {Math.round((instructionCount / totalEnquiries) * 100)}% Net Win
            </span>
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
