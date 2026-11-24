'use client';

import React, { useState, useEffect } from 'react';
import {
  MapPin,
  FileText,
  Download,
  Building,
  CheckCircle2,
  Clock,
  ExternalLink,
  Printer,
  X,
  Search,
  Filter,
  ShieldAlert,
  RotateCw,
  Inbox,
  Send,
} from 'lucide-react';
import type { Opportunity } from '../integrations/core/schemas';

interface PlanningRadarViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

export function PlanningRadarView({ clientId = 'demo-architect' }: PlanningRadarViewProps) {
  const [activeTab, setActiveTab] = useState<'tenders' | 'planning'>('tenders');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLetterOpportunity, setActiveLetterOpportunity] = useState<Opportunity | null>(null);
  const [dispatchedMap, setDispatchedMap] = useState<Record<string, boolean>>({});

  const isLoft = clientId === 'demo-loft';
  const practiceName = isLoft ? 'Kensington Loft & Extension Studio' : 'Alder & Vance Architects';
  const principalName = isLoft ? 'Harrison Cole' : 'Julian Alder & Clara Vance';

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/opportunities?client=${clientId}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.opportunities)) {
          setOpportunities(data.opportunities);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [clientId]);

  const handleSyncFresh = async () => {
    setSyncing(true);
    try {
      const res = await fetch(`/api/opportunities?client=${clientId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.opportunities)) {
          setOpportunities(data.opportunities);
        }
      }
    } catch (err) {
      console.error('Failed to trigger sync:', err);
    } finally {
      setSyncing(false);
    }
  };

  // Split opportunities by kind
  const tenders = opportunities.filter((o) => o.kind === 'tender');
  const planningNotices = opportunities.filter((o) => o.kind === 'planning');

  const currentList = activeTab === 'tenders' ? tenders : planningNotices;

  const filteredOpportunities = currentList.filter((op) => {
    const q = searchQuery.toLowerCase();
    return (
      op.title.toLowerCase().includes(q) ||
      op.summary.toLowerCase().includes(q) ||
      (op.buyerOrApplicant && op.buyerOrApplicant.toLowerCase().includes(q)) ||
      (op.postcode && op.postcode.toLowerCase().includes(q))
    );
  });

  const formatCurrency = (val?: number) => {
    if (!val) return 'Tender Budget Upon Application';
    if (val >= 1000000) return `£${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `£${Math.round(val / 1000)}k`;
    return `£${val.toLocaleString()}`;
  };

  const handleMarkDispatched = (id: string) => {
    setDispatchedMap((prev) => ({ ...prev, [id]: true }));
    setActiveLetterOpportunity(null);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Banner & Sync Trigger */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Live Public Procurement & Planning Radar
            </span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            {isLoft ? 'West London & National Tender Radar' : 'Islington, Camden & UK Contracts Radar'}
          </h2>
          <p className="text-xs text-[#57554F] max-w-2xl leading-relaxed">
            Continuously syncing official UK Government Contracts Finder notices and local London borough planning applications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSyncFresh}
            disabled={syncing}
            className="px-4 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 text-[#E2A03F] ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Querying UK Registers...' : 'Fetch Fresh Opportunities'}</span>
          </button>
        </div>
      </div>

      {/* 2. Sub-Tabs & Search Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-3xl border border-[#E5E3DC] shadow-xs">
        {/* Sub-Tabs */}
        <div className="flex items-center gap-2 p-1 bg-[#FAF9F5] rounded-full border border-[#E5E3DC] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('tenders')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'tenders'
                ? 'bg-white text-[#141413] shadow-xs font-extrabold'
                : 'text-[#57554F] hover:text-[#141413]'
            }`}
          >
            Public Tenders & Contracts ({tenders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('planning')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'planning'
                ? 'bg-white text-[#141413] shadow-xs font-extrabold'
                : 'text-[#57554F] hover:text-[#141413]'
            }`}
          >
            Local Planning Submissions ({planningNotices.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              activeTab === 'tenders'
                ? 'Search tender title, buyer, CPV code...'
                : 'Search address, postcode, authority...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 bg-[#FAF9F5] border border-[#E5E3DC] rounded-xl text-xs text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832] w-full sm:w-72"
          />
        </div>
      </div>

      {/* 3. Opportunities Grid or Empty State */}
      {loading ? (
        <div className="bg-white p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-3">
          <RotateCw className="w-6 h-6 text-[#1E3832] animate-spin mx-auto" />
          <p className="text-xs text-[#57554F] font-semibold">
            Querying UK Government Contracts Finder and planning registers...
          </p>
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="bg-white p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#8C887F] mx-auto flex items-center justify-center shadow-xs">
            <Inbox className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-bold text-[#141413] text-base">
              No Active {activeTab === 'tenders' ? 'Public Tenders' : 'Planning Notices'} Synced Yet
            </h3>
            <p className="text-xs text-[#57554F] leading-relaxed">
              Click &quot;Fetch Fresh Opportunities&quot; to pull active UK government procurement notices and borough planning submissions directly into this console.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleSyncFresh}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all cursor-pointer shadow-xs"
            >
              <RotateCw className={`w-3.5 h-3.5 text-[#E2A03F] ${syncing ? 'animate-spin' : ''}`} />
              <span>Fetch Fresh Opportunities</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredOpportunities.map((op) => {
            const isDispatched = dispatchedMap[op.id];
            const deadlineFormatted = op.deadline
              ? new Date(op.deadline).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Open Tender';

            return (
              <div
                key={op.id}
                className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E5E3DC] shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-[#E5E3DC] text-[#57554F]">
                      {op.buyerOrApplicant || 'UK Public Sector'}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#10B981] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded-full">
                      {formatCurrency(op.value)}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-sans text-base sm:text-lg font-bold text-[#141413] leading-snug tracking-tight">
                    {op.title}
                  </h3>

                  {/* Description Excerpt */}
                  <p className="text-xs text-[#57554F] leading-relaxed line-clamp-3">
                    {op.summary}
                  </p>

                  {/* Postcode & Deadline */}
                  <div className="flex items-center justify-between text-xs text-[#8C887F] pt-2 border-t border-[#E5E3DC]/40">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#57554F]">
                      <MapPin className="w-3.5 h-3.5 text-[#1E3832]" />
                      <span>{op.postcode || 'London UK'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-[#E2A03F]" />
                      <span>Deadline: {deadlineFormatted}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E5E3DC]/60">
                  {op.url ? (
                    <a
                      href={op.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3832] hover:underline"
                    >
                      <span>Official Notice</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-[#8C887F]">Verified Notice</span>
                  )}

                  {op.kind === 'planning' ? (
                    <button
                      type="button"
                      onClick={() => setActiveLetterOpportunity(op)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#E5E3DC] text-xs font-semibold text-[#141413] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#1E3832]" />
                      <span>Neighbor Letter</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        window.open(op.url || 'https://www.contractsfinder.service.gov.uk', '_blank');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <span>Prepare Expression</span>
                      <Send className="w-3 h-3 text-[#E2A03F]" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Neighbor Outreach Letter Modal */}
      {activeLetterOpportunity && (
        <div className="fixed inset-0 z-50 bg-[#141413]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#E5E3DC] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#E5E3DC] bg-[#FAF9F5]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#1E3832] text-white flex items-center justify-center shadow-xs">
                  <FileText className="w-4 h-4 text-[#E2A03F]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#141413] text-base">
                    Neighbor Outreach Letterhead
                  </h3>
                  <p className="text-xs text-[#8C887F]">
                    Ready to print and dispatch via direct mail
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveLetterOpportunity(null)}
                className="p-1.5 rounded-xl text-[#8C887F] hover:text-[#141413] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Letterhead Body */}
            <div className="p-8 space-y-6 overflow-y-auto font-serif text-sm leading-relaxed text-[#141413]">
              <div className="flex justify-between items-start border-b border-[#E5E3DC] pb-4 font-sans text-xs">
                <div>
                  <p className="font-bold text-sm text-[#1E3832]">{practiceName}</p>
                  <p className="text-[#8C887F]">RIBA Chartered Practice · London</p>
                  <p className="text-[#8C887F]">enquiries@alderandvance.co.uk</p>
                </div>
                <div className="text-right text-[#8C887F]">
                  <p>Date: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p>Ref: Direct Mail Outreach</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="font-bold font-sans text-xs uppercase tracking-wider text-[#8C887F]">
                  To the Neighboring Homeowner
                </p>
                <p className="font-bold font-sans text-sm">
                  RE: Architectural Works in Your Immediate Terrace ({activeLetterOpportunity.postcode})
                </p>
                <p>
                  We are writing to introduce our practice following the recent registration of architectural planning works at {activeLetterOpportunity.title}.
                </p>
                <p>
                  As chartered architects specializing in high-end residential alterations, roofline mansards, and rear extensions within conservation areas, we recognize that neighboring properties often share identical party-wall, roof, and structural geometry.
                </p>
                <p>
                  Undertaking design or planning studies simultaneously with adjacent properties frequently yields significant cost efficiencies, shared party wall administration savings, and pre-established planning precedent with the local planning department.
                </p>
                <p>
                  If you have ever considered expanding your home, adding a mansard loft conversion, or improving your property&apos;s thermal performance, we would be delighted to offer a complimentary 30-minute feasibility consultation at your property.
                </p>
                <p>
                  Yours sincerely,
                  <br />
                  <strong className="font-sans">{principalName}</strong>
                  <br />
                  <span className="text-xs text-[#8C887F] font-sans">Lead Consultants · {practiceName}</span>
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#E5E3DC] bg-[#FAF9F5] flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl bg-white border border-[#E5E3DC] text-xs font-bold text-[#141413] hover:bg-[#F2EFE8] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4 text-[#1E3832]" />
                <span>Print Letterhead</span>
              </button>

              <button
                type="button"
                onClick={() => handleMarkDispatched(activeLetterOpportunity.id)}
                className="px-5 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E2A03F]" />
                <span>Mark as Dispatched</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
