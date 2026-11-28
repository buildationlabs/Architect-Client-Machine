'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Filter,
  Download,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCw,
  FileSpreadsheet,
} from 'lucide-react';

interface FlowdeskAuditViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

type AuditFilter = 'all' | 'feasibility' | 'tenders' | 'leads' | 'security';

interface AuditEvent {
  id: string;
  timestamp: string;
  action: string;
  category: 'feasibility' | 'tenders' | 'leads' | 'security';
  target: string;
  actor: string;
  status: string;
  severity: 'info' | 'verified' | 'warning';
}

export function FlowdeskAuditView({
  clientId = 'demo-architect',
}: FlowdeskAuditViewProps) {
  const isLoft = clientId === 'demo-loft';
  const staffName = isLoft ? 'Harrison Cole' : 'Julian Alder';

  const [activeFilter, setActiveFilter] = useState<AuditFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [exporting, setExporting] = useState(false);

  const auditEvents: AuditEvent[] = [
    {
      id: 'EVT-9041',
      timestamp: 'Today, 10:42 AM',
      action: 'Domestic EPC & Floor Area Ingestion',
      category: 'feasibility',
      target: '29 Lonsdale Square, Islington N1 1EW',
      actor: staffName,
      status: 'Band D (185 m²) Verified',
      severity: 'verified',
    },
    {
      id: 'EVT-9040',
      timestamp: 'Today, 09:15 AM',
      action: 'Public Tenders Contracts Finder Sync',
      category: 'tenders',
      target: 'find-tender.service.gov.uk (Official Register)',
      actor: 'Automated Tender Sync',
      status: '10 Fresh Notices Synchronized',
      severity: 'info',
    },
    {
      id: 'EVT-9039',
      timestamp: 'Today, 08:30 AM',
      action: 'Inbound Project Feasibility Qualified',
      category: 'leads',
      target: 'Julian & Claire Vance (Barnsbury Mansard)',
      actor: 'Enquiry Qualification Review',
      status: 'Score: 92/100 · High Intent',
      severity: 'verified',
    },
    {
      id: 'EVT-9038',
      timestamp: 'Yesterday, 16:55 PM',
      action: 'Draft Expression of Interest (EOI) Prepared',
      category: 'tenders',
      target: 'CF-2026-88412 (Finsbury Town Hall Annex)',
      actor: staffName,
      status: 'RIBA Stage 1–6 Outline Generated',
      severity: 'info',
    },
    {
      id: 'EVT-9037',
      timestamp: 'Yesterday, 14:20 PM',
      action: 'Companies House Entity Match Verification',
      category: 'feasibility',
      target: 'Company #08819201 (Oakridge Residential)',
      actor: 'Companies House Verification',
      status: 'Active Status Confirmed',
      severity: 'verified',
    },
    {
      id: 'EVT-9036',
      timestamp: 'Yesterday, 11:10 AM',
      action: 'Neighbor Outreach Letterhead Generated',
      category: 'leads',
      target: '18 Downshire Hill, Hampstead NW3 1NT',
      actor: staffName,
      status: 'Direct Mail Letterhead Prepared',
      severity: 'info',
    },
    {
      id: 'EVT-9035',
      timestamp: '23 Nov, 17:05 PM',
      action: 'Financial & Planning Velocity CSV Export',
      category: 'security',
      target: isLoft ? 'kensington-loft-velocity-report.csv' : 'alder-vance-velocity-report.csv',
      actor: staffName,
      status: 'Compliance Export Downloaded',
      severity: 'verified',
    },
    {
      id: 'EVT-9034',
      timestamp: '23 Nov, 09:00 AM',
      action: 'Conservation Area Spatial Boundary Query',
      category: 'feasibility',
      target: 'Barnsbury Conservation Area (Islington)',
      actor: 'Planning Constraints Register',
      status: 'Article 4 Direction Confirmed',
      severity: 'info',
    },
  ];

  const filteredEvents = auditEvents.filter((evt) => {
    if (activeFilter !== 'all' && evt.category !== activeFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      evt.action.toLowerCase().includes(q) ||
      evt.target.toLowerCase().includes(q) ||
      evt.actor.toLowerCase().includes(q) ||
      evt.id.toLowerCase().includes(q)
    );
  });

  const handleExportAuditCsv = () => {
    setExporting(true);
    try {
      const headers = ['Event ID', 'Timestamp', 'Category', 'Action', 'Target Entity', 'Actor', 'Status'];
      const rows = auditEvents.map((e) => [
        `"${e.id}"`,
        `"${e.timestamp}"`,
        `"${e.category}"`,
        `"${e.action}"`,
        `"${e.target}"`,
        `"${e.actor}"`,
        `"${e.status}"`,
      ]);

      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `system-audit-log-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setTimeout(() => setExporting(false), 1000);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Security, Compliance &amp; Traceability
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            System Audit &amp; Operational Log
          </h2>
          <p className="text-xs text-[#57554F] max-w-2xl leading-relaxed">
            Immutable, timestamped audit log of official UK property searches, public tender synchronizations, client enquiries, and executive exports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportAuditCsv}
          disabled={exporting}
          className="px-5 py-2.5 rounded-full bg-[#1E3832] text-white hover:bg-[#2A4D45] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shrink-0 shadow-xs disabled:opacity-50"
        >
          {exporting ? (
            <>
              <RotateCw className="w-3.5 h-3.5 text-[#E2A03F] animate-spin" />
              <span>Exporting Audit Log...</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#E2A03F]" />
              <span>Export Audit Log (CSV)</span>
            </>
          )}
        </button>
      </div>

      {/* 2. Four High-Contrast KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] shadow-xs space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
            Logged Events
          </span>
          <p className="font-sans text-2xl font-extrabold text-[#141413]">142</p>
          <p className="text-[11px] text-[#57554F]">Last 30 days traceable</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] shadow-xs space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
            Statutory Data Checks
          </span>
          <p className="font-sans text-2xl font-extrabold text-[#1E3832]">58</p>
          <p className="text-[11px] text-[#57554F]">EPC, Borough &amp; Companies House</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] shadow-xs space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
            Lead Ingestions
          </span>
          <p className="font-sans text-2xl font-extrabold text-[#141413]">74</p>
          <p className="text-[11px] text-[#059669]">100% consent verified</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E3DC] shadow-xs space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
            System Integrity
          </span>
          <p className="font-sans text-2xl font-extrabold text-[#10B981]">100%</p>
          <p className="text-[11px] text-[#57554F]">Zero security exceptions</p>
        </div>
      </div>

      {/* 3. Filter Bar & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="flex items-center gap-1.5 p-1 bg-[#FAF9F5] rounded-xl border border-[#E5E3DC] text-[11px] overflow-x-auto">
          {(
            [
              ['all', 'All Events'],
              ['feasibility', 'Property Feasibility'],
              ['tenders', 'Tenders & Procurement'],
              ['leads', 'Client Inquiries'],
              ['security', 'Security & Exports'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFilter(key)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === key
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#8C887F] hover:text-[#141413]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search action, target address, actor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832] w-full sm:w-64"
          />
        </div>
      </div>

      {/* 4. Chronological Events Table */}
      <div className="bg-white rounded-3xl border border-[#E5E3DC] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E3DC] bg-[#FAF9F5] text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
                <th className="py-4 px-6 font-semibold">Timestamp</th>
                <th className="py-4 px-4 font-semibold">Action / Event</th>
                <th className="py-4 px-4 font-semibold">Target Entity / Address</th>
                <th className="py-4 px-4 font-semibold">System Actor</th>
                <th className="py-4 px-6 font-semibold text-right">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E3DC]">
              {filteredEvents.map((evt) => (
                <tr key={evt.id} className="hover:bg-[#FAF9F5]/70 transition-colors">
                  <td className="py-4 px-6 font-mono text-[11px] text-[#57554F] whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#8C887F]" />
                      <span>{evt.timestamp}</span>
                    </div>
                  </td>

                  <td className="py-4 px-4 font-bold text-[#141413]">
                    {evt.action}
                  </td>

                  <td className="py-4 px-4 font-mono text-[11px] text-[#57554F] max-w-xs truncate">
                    {evt.target}
                  </td>

                  <td className="py-4 px-4 text-[#141413] font-medium whitespace-nowrap">
                    {evt.actor}
                  </td>

                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{evt.status}</span>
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
