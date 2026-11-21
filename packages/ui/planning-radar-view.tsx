'use client';

import React, { useState } from 'react';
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
  Sparkles,
} from 'lucide-react';

interface PlanningRadarViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

interface PlanningOpportunity {
  id: string;
  address: string;
  postcode: string;
  borough: string;
  distance: string;
  proposedWork: string;
  councilRef: string;
  submissionDate: string;
  status: 'Pending Planning' | 'Planning Approved' | 'Pre-Application';
  statusClass: string;
  estimatedValue: string;
  floorArea: string;
  conservationStatus: string;
  unrepresented: boolean;
  notes: string;
}

export function PlanningRadarView({ clientId = 'demo-architect' }: PlanningRadarViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Mansards' | 'Extensions' | 'Conservation'>('All');
  const [activeLetterOpportunity, setActiveLetterOpportunity] = useState<PlanningOpportunity | null>(null);
  const [dispatchedMap, setDispatchedMap] = useState<Record<string, boolean>>({});

  const isLoft = clientId === 'demo-loft';
  const practiceName = isLoft ? 'Kensington Loft & Extension Studio' : 'Alder & Vance Architects';
  const principalName = isLoft ? 'Harrison Cole' : 'Julian Alder & Clara Vance';

  const opportunities: PlanningOpportunity[] = [
    {
      id: 'opp-1',
      address: '18 Downshire Hill, Hampstead',
      postcode: 'NW3 1NR',
      borough: 'London Borough of Camden',
      distance: '1.2 miles away',
      proposedWork: 'Rear mansard roof extension, rear dormer window & ground floor garden pavilion',
      councilRef: 'CAM/2026/0491',
      submissionDate: 'Submitted 3 days ago',
      status: 'Pending Planning',
      statusClass: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
      estimatedValue: '£2,450,000 (HM Land Registry)',
      floorArea: '240 sqm · Solid Brick Victorian (EPC Data)',
      conservationStatus: 'Hampstead Conservation Area (Historic England)',
      unrepresented: true,
      notes: 'No architect attached on portal documents. High-intent homeowner self-submission.',
    },
    {
      id: 'opp-2',
      address: '42 Highbury Grove, Highbury',
      postcode: 'N5 2AH',
      borough: 'London Borough of Islington',
      distance: '0.8 miles away',
      proposedWork: 'Single-storey wrap-around kitchen extension with structural rooflights & internal remodeling',
      councilRef: 'ISL/2026/1182',
      submissionDate: 'Approved yesterday',
      status: 'Planning Approved',
      statusClass: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
      estimatedValue: '£1,650,000 (HM Land Registry)',
      floorArea: '185 sqm · Late Victorian Villa (EPC Data)',
      conservationStatus: 'Highbury New Park Conservation Area',
      unrepresented: false,
      notes: 'Planning granted first time without committee referral. Ready for contractor tender & technical build.',
    },
    {
      id: 'opp-3',
      address: '29 Lonsdale Square, Barnsbury',
      postcode: 'N1 1EW',
      borough: 'London Borough of Islington',
      distance: '1.4 miles away',
      proposedWork: 'Basement lightwell enlargement, sunken limestone courtyard & listed building consent',
      councilRef: 'ISL/2026/0923',
      submissionDate: 'Pre-App consultation',
      status: 'Pre-Application',
      statusClass: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
      estimatedValue: '£2,850,000 (HM Land Registry)',
      floorArea: '285 sqm · Grade II Listed Regency (EPC Data)',
      conservationStatus: 'Barnsbury Conservation Area · Article 4 Direction',
      unrepresented: true,
      notes: 'Article 4 constraints active. Requires specialist heritage statement & conservation negotiation.',
    },
    {
      id: 'opp-4',
      address: '14 Kensington Square, Kensington',
      postcode: 'W8 5HH',
      borough: 'Royal Borough of Kensington & Chelsea',
      distance: '2.1 miles away',
      proposedWork: 'French mansard roof conversion with bespoke lead dormers & master bedroom ensuite',
      councilRef: 'RBKC/2026/0312',
      submissionDate: 'Submitted 5 days ago',
      status: 'Pending Planning',
      statusClass: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
      estimatedValue: '£3,200,000 (HM Land Registry)',
      floorArea: '310 sqm · Georgian Townhouse (EPC Data)',
      conservationStatus: 'Kensington Square Conservation Area',
      unrepresented: true,
      notes: 'High equity property. Permitted development removed; full planning and party wall required.',
    },
  ];

  const filtered = opportunities.filter((op) => {
    if (selectedFilter === 'Mansards') return op.proposedWork.toLowerCase().includes('mansard');
    if (selectedFilter === 'Extensions') return op.proposedWork.toLowerCase().includes('extension');
    if (selectedFilter === 'Conservation') return op.conservationStatus.length > 0;
    return true;
  });

  const handleMarkDispatched = (id: string) => {
    setDispatchedMap((prev) => ({ ...prev, [id]: true }));
    setActiveLetterOpportunity(null);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* 1. Header & Summary Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Live Local Planning Radar
            </span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            {isLoft ? 'Kensington & West London Radar' : 'Islington & Camden Planning Radar'}
          </h2>
          <p className="text-xs sm:text-sm text-[#57554F] max-w-2xl leading-relaxed">
            Every week, our background engine tracks public planning portal filings within 3 miles of your studio.
            We enrich each address with Land Registry valuations and conservation status so you can reach high-equity homeowners first.
          </p>
        </div>

        {/* Stats Pill */}
        <div className="flex items-center gap-4 bg-[#FAF9F5] p-4 rounded-2xl border border-[#E5E3DC] shrink-0">
          <div>
            <p className="text-[10px] font-mono uppercase text-[#8C887F]">New This Week</p>
            <p className="font-sans text-2xl font-black text-[#1E3832]">14 Sites</p>
          </div>
          <div className="w-px h-8 bg-[#E5E3DC]" />
          <div>
            <p className="text-[10px] font-mono uppercase text-[#8C887F]">Unrepresented</p>
            <p className="font-sans text-2xl font-black text-[#D97706]">68%</p>
          </div>
        </div>
      </div>

      {/* 2. Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(['All', 'Mansards', 'Extensions', 'Conservation'] as const).map((tab) => {
            const active = selectedFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-white shadow-xs'
                    : 'bg-white border border-[#E5E3DC] text-[#57554F] hover:bg-[#FAF9F5]'
                }`}
              >
                {tab === 'All' ? 'All Applications (14)' : tab}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#8C887F] font-mono">
          Radar Radius: <strong>3.0 miles</strong> around London studio
        </p>
      </div>

      {/* 3. Opportunities List */}
      <div className="space-y-6">
        {filtered.map((op) => {
          const isDispatched = dispatchedMap[op.id];
          return (
            <article
              key={op.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E3DC] shadow-xs hover:shadow-md transition-shadow space-y-6"
            >
              {/* Header row: Address, Borough, Ref, Status */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E5E3DC] pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#8C887F] font-mono">
                    <MapPin className="w-3.5 h-3.5 text-[#E2A03F]" />
                    <span>{op.borough}</span>
                    <span>·</span>
                    <span>{op.distance}</span>
                    <span>·</span>
                    <span>Ref: {op.councilRef}</span>
                  </div>
                  <h3 className="font-sans text-xl sm:text-2xl font-extrabold text-[#141413]">
                    {op.address} <span className="text-[#8C887F] font-normal text-base">{op.postcode}</span>
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-[#1E3832] pt-1">
                    Proposed: {op.proposedWork}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wider ${op.statusClass}`}>
                    {op.status}
                  </span>
                  <span className="text-[11px] font-mono text-[#8C887F]">
                    {op.submissionDate}
                  </span>
                </div>
              </div>

              {/* Automatic Background Intelligence Box */}
              <div className="bg-[#FAF9F5] p-5 rounded-2xl border border-[#E5E3DC] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#1E3832] flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#E2A03F]" />
                    Automatic Background Intelligence (Done for you)
                  </span>
                  {op.unrepresented && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-[10px] font-bold">
                      Direct Homeowner Submission
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-[#8C887F] block">Property Value:</span>
                    <strong className="text-[#141413]">{op.estimatedValue}</strong>
                  </div>
                  <div>
                    <span className="text-[#8C887F] block">Internal Floor Area:</span>
                    <strong className="text-[#141413]">{op.floorArea}</strong>
                  </div>
                  <div>
                    <span className="text-[#8C887F] block">Conservation Designation:</span>
                    <strong className="text-[#141413]">{op.conservationStatus}</strong>
                  </div>
                </div>

                <p className="text-[11px] text-[#57554F] pt-1 border-t border-[#E5E3DC]/60 italic">
                  Note: {op.notes}
                </p>
              </div>

              {/* Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveLetterOpportunity(op)}
                    className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
                      isDispatched
                        ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                        : 'bg-[#1E3832] text-white hover:bg-[#141413]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-[#E2A03F]" />
                    <span>{isDispatched ? 'Letter Dispatched (Reprint)' : 'Download Neighbor Letter (PDF)'}</span>
                  </button>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${op.address}, London, ${op.postcode}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-full border border-[#E5E3DC] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#57554F] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View on London Map</span>
                  </a>
                </div>

                {isDispatched && (
                  <span className="text-xs text-[#059669] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Dispatched to property letterbox
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* 4. Live Neighbor Letter Modal / Drawer */}
      {activeLetterOpportunity && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#E5E3DC] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F]">
                  Targeted Direct-Mail Letter Preview
                </p>
                <h3 className="font-sans text-xl font-bold text-[#141413]">
                  Neighbor Outreach Letter — {activeLetterOpportunity.address}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLetterOpportunity(null)}
                className="p-1.5 text-[#8C887F] hover:text-[#141413] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formatted Letterhead Preview */}
            <div className="p-8 bg-[#FAF9F5] rounded-2xl border border-[#E5E3DC] font-serif text-xs text-[#141413] leading-relaxed space-y-4">
              <div className="flex justify-between items-start border-b border-[#E5E3DC] pb-4 font-sans">
                <div>
                  <strong className="text-sm font-extrabold text-[#1E3832]">{practiceName}</strong>
                  <p className="text-[10px] text-[#57554F]">RIBA Chartered Architectural Practice &amp; Heritage Specialists</p>
                  <p className="text-[10px] text-[#8C887F]">London Studio • info@alderandvance.co.uk</p>
                </div>
                <div className="text-right text-[10px] text-[#8C887F] font-mono">
                  Date: 21 November 2026
                  <br />
                  Planning Ref: {activeLetterOpportunity.councilRef}
                </div>
              </div>

              <p>The Homeowner<br />{activeLetterOpportunity.address}<br />London, {activeLetterOpportunity.postcode}</p>

              <p><strong>Regarding: Architectural Feasibility &amp; Technical Execution for {activeLetterOpportunity.proposedWork}</strong></p>

              <p>Dear Neighbor,</p>

              <p>
                We noticed your recent planning submission with the {activeLetterOpportunity.borough} regarding the proposed {activeLetterOpportunity.proposedWork.toLowerCase()}.
              </p>

              <p>
                As an established chartered studio located just {activeLetterOpportunity.distance} from your property, we have extensive experience working within the {activeLetterOpportunity.conservationStatus}.
                Achieving planning permission and seamless Building Regulations sign-off in this conservation pocket requires sensitive material specification and proactive communication with borough conservation officers.
              </p>

              <p>
                If your project has not yet appointed a lead architectural delivery consultant or independent structural cost auditor, we would be delighted to welcome you to our studio or visit you at {activeLetterOpportunity.address} for a complimentary 30-minute feasibility walkthrough.
              </p>

              <p>
                Warm regards,
                <br />
                <span className="font-bold text-sm block pt-1">{principalName}</span>
                <span className="text-[10px] text-[#57554F] font-sans">Founding Principals · {practiceName}</span>
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={handlePrint}
                className="px-5 py-2.5 rounded-full border border-[#E5E3DC] bg-white hover:bg-[#FAF9F5] text-xs font-bold text-[#141413] flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#E2A03F]" />
                <span>Print Formal Letter</span>
              </button>

              <button
                type="button"
                onClick={() => handleMarkDispatched(activeLetterOpportunity.id)}
                className="px-6 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#141413] transition-colors cursor-pointer shadow-sm"
              >
                Mark as Dispatched &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
