'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
  Send,
  Plus,
  CheckCircle2,
  FileText,
  Inbox,
  ExternalLink,
  ShieldCheck,
  Building,
  UserCheck,
  Archive,
} from 'lucide-react';
import type { ScoredLeadRecord } from '../integrations/core/schemas';

interface BricklineLeadPipelineProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

export function BricklineLeadPipeline({
  clientId = 'demo-architect',
}: BricklineLeadPipelineProps) {
  const searchParams = useSearchParams();
  const requestedLeadId = searchParams?.get('leadId') || undefined;

  const [leads, setLeads] = useState<ScoredLeadRecord[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [filter, setFilter] = useState<
    'All' | 'High-Value' | 'Residential' | 'Commercial' | 'Pending Review'
  >('All');
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const isLoft = clientId === 'demo-loft';

  useEffect(() => {
    let active = true;
    async function loadLeads() {
      setLoading(true);
      try {
        const res = await fetch(`/api/enquiries?client=${clientId}`);
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data.leads)) {
            setLeads(data.leads);
            if (data.leads.length > 0) {
              const defaultLead =
                data.leads.find((l: ScoredLeadRecord) => l.id === requestedLeadId) ||
                data.leads[0];
              setSelectedLeadId(defaultLead.id);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load enquiries for pipeline:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadLeads();
    return () => {
      active = false;
    };
  }, [clientId, requestedLeadId]);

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

  const formatBudgetDisplay = (range: string) => {
    switch (range) {
      case 'under-250k':
        return 'Under £250k';
      case '250k-500k':
        return '£250k – £500k';
      case '500k-750k':
        return '£500k – £750k';
      case '750k-1.5m':
        return '£750k – £1.5M';
      case 'over-1.5m':
        return '£1.5M+ (Prime)';
      case '50k-100k':
        return '£50k – £100k';
      case '100k-150k':
        return '£100k – £150k';
      case '150k-200k':
        return '£150k – £200k';
      case '200k-plus':
        return '£200k+ (Turnkey)';
      default:
        return '£250,000+';
    }
  };

  const formatProjectType = (type: string) => {
    return type
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const filteredLeads = leads.filter((l) => {
    const val = parseBudgetRange(l.submission.budgetRange);
    if (filter === 'High-Value') return val >= 200000;
    if (filter === 'Residential') {
      const prop = l.submission.propertyType.toLowerCase();
      return !prop.includes('commercial') && !prop.includes('plot');
    }
    if (filter === 'Commercial') {
      const prop = l.submission.propertyType.toLowerCase();
      return prop.includes('commercial') || prop.includes('plot');
    }
    if (filter === 'Pending Review') {
      return l.status === 'new';
    }
    return true;
  });

  const currentLead =
    leads.find((l) => l.id === selectedLeadId) || filteredLeads[0] || null;

  const stageList = [
    { id: 'new', label: 'New Enquiry' },
    { id: 'contacted', label: 'Brief Sent' },
    { id: 'touring', label: 'Discovery Call' },
    { id: 'proposal', label: 'Proposal' },
    { id: 'closing', label: 'Commissioned' },
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'new':
        return 0;
      case 'contacted':
        return 1;
      case 'quote-sent':
      case 'touring':
        return 2;
      case 'proposal':
        return 3;
      case 'won':
      case 'closing':
      case 'commissioned':
        return 4;
      default:
        return 0;
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!currentLead) return;
    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: currentLead.id,
          status: newStatus,
          actor: isLoft ? 'Harrison Cole' : 'Julian Alder',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeads((prev) =>
          prev.map((l) => (l.id === currentLead.id ? data.lead : l))
        );
      }
    } catch (err) {
      console.error('Failed to update stage:', err);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLead || !newNote.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: currentLead.id,
          note: newNote.trim(),
          actor: isLoft ? 'Harrison Cole' : 'Julian Alder',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeads((prev) =>
          prev.map((l) => (l.id === currentLead.id ? data.lead : l))
        );
        setNewNote('');
      }
    } catch (err) {
      console.error('Failed to save note:', err);
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Filter Bar & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-[#141413] tracking-tight">
            Client Enquiry Dossiers
          </h2>
          <p className="text-xs text-[#8C887F] mt-0.5">
            Verified inbound homeowners and commercial commissions
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            ['All', 'High-Value', 'Residential', 'Commercial', 'Pending Review'] as const
          ).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                filter === item
                  ? 'bg-[#1E3832] text-white shadow-xs'
                  : 'bg-[#FAF9F5] border border-[#E5E3DC] text-[#57554F] hover:bg-[#F2EFE8]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {leads.length === 0 ? (
        /* Empty State */
        <div className="bg-white p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#8C887F] mx-auto flex items-center justify-center shadow-xs">
            <Inbox className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-bold text-[#141413] text-base">
              No Client Enquiries Recorded Yet
            </h3>
            <p className="text-xs text-[#57554F] leading-relaxed">
              When prospective clients submit an architectural brief via your website form, their verified details, site postcode, and qualification score will appear here with a full dossier.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/contact"
              target="_blank"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all cursor-pointer shadow-xs"
            >
              <span>Open Website Enquiry Form</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#E2A03F]" />
            </Link>
          </div>
        </div>
      ) : (
        /* 2-Column Dossier Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Lead Selector Cards (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-[#8C887F] font-semibold px-1">
              Active Enquiries ({filteredLeads.length})
            </p>

            <div className="space-y-3 max-h-[780px] overflow-y-auto pr-1">
              {filteredLeads.map((lead) => {
                const isSelected = currentLead?.id === lead.id;
                const initials = lead.submission.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const estBudget = formatBudgetDisplay(lead.submission.budgetRange);

                return (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLeadId(lead.id)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer text-left space-y-2.5 ${
                      isSelected
                        ? 'bg-white border-[#1E3832] shadow-md ring-1 ring-[#1E3832]'
                        : 'bg-white/80 border-[#E5E3DC] hover:bg-white hover:border-[#D5D2C9] shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#1E3832]/10 text-[#1E3832] font-bold text-xs flex items-center justify-center">
                          {initials}
                        </div>
                        <span className="font-bold text-sm text-[#141413]">
                          {lead.submission.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FAF9F5] border border-[#E5E3DC] text-[#57554F] font-semibold">
                        {lead.submission.postcode.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs text-[#57554F] line-clamp-1 font-medium">
                      {formatProjectType(lead.submission.projectType)}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E5E3DC]/40">
                      <span className="font-extrabold text-[#141413]">
                        {estBudget}
                      </span>
                      <span className="text-[11px] text-[#8C887F]">
                        {new Date(lead.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Deep Dossier View (8 cols) */}
          {currentLead ? (
            <div className="lg:col-span-8 space-y-6">
              {/* Dossier Header Card */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] uppercase tracking-wide">
                        Verified Lead
                      </span>
                      <span className="text-xs text-[#8C887F]">
                        Enquiry ref: {currentLead.id.slice(0, 12)}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
                      {currentLead.submission.name}
                    </h1>
                    <p className="text-xs text-[#57554F] font-medium">
                      {formatProjectType(currentLead.submission.projectType)} ·{' '}
                      {currentLead.submission.postcode.toUpperCase()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${currentLead.submission.email}`}
                      className="px-3.5 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] transition-all flex items-center gap-1.5 shadow-xs"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#E2A03F]" />
                      <span>Email Client</span>
                    </a>
                    {currentLead.submission.phone && (
                      <a
                        href={`tel:${currentLead.submission.phone}`}
                        className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#141413] text-xs font-bold hover:bg-[#F2EFE8] transition-all flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#1E3832]" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Visual Stage Progress Tracker */}
                <div className="pt-2 border-t border-[#E5E3DC]/60">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold mb-3">
                    Commission Pipeline Progress
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {stageList.map((stg, sIdx) => {
                      const currentIdx = getStageIndex(currentLead.status);
                      const isComplete = sIdx <= currentIdx;
                      return (
                        <button
                          key={stg.id}
                          type="button"
                          onClick={() => handleUpdateStatus(stg.id)}
                          className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all cursor-pointer border ${
                            isComplete
                              ? 'bg-[#1E3832] text-white border-[#1E3832] shadow-xs'
                              : 'bg-[#FAF9F5] text-[#8C887F] border-[#E5E3DC] hover:bg-[#F2EFE8]'
                          }`}
                        >
                          <span className="block text-[10px] opacity-75">
                            Stage {sIdx + 1}
                          </span>
                          <span className="truncate block">{stg.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Core Specifications Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E5E3DC]/60">
                  <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]/80 space-y-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
                      Target Budget
                    </span>
                    <p className="font-extrabold text-lg text-[#141413]">
                      {formatBudgetDisplay(currentLead.submission.budgetRange)}
                    </p>
                    <p className="text-[11px] text-[#57554F]">Capital construction allocation</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]/80 space-y-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
                      Timeline Expectation
                    </span>
                    <p className="font-extrabold text-lg text-[#141413]">
                      {currentLead.submission.timeline || 'Immediate – 3 Months'}
                    </p>
                    <p className="text-[11px] text-[#57554F]">Preferred RIBA Stage 1 kick-off</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]/80 space-y-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
                      Site Location
                    </span>
                    <p className="font-extrabold text-lg text-[#141413]">
                      {currentLead.submission.postcode.toUpperCase()}
                    </p>
                    <p className="text-[11px] text-[#57554F]">
                      {currentLead.submission.propertyType || 'Period Residential'}
                    </p>
                  </div>
                </div>

                {/* Submitted Architectural Brief Excerpt */}
                <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
                    <FileText className="w-3.5 h-3.5 text-[#E2A03F]" />
                    <span>Client Project Statement</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#141413] leading-relaxed italic">
                    “{currentLead.submission.description}”
                  </p>
                </div>
              </div>

              {/* Activity Log & Notes */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E3DC]/60">
                  <h3 className="text-base font-bold text-[#141413] tracking-tight">
                    Consultation Diary & Notes
                  </h3>
                  <span className="text-xs text-[#8C887F]">
                    {currentLead.activities?.length || 0} entries
                  </span>
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddNote} className="space-y-3">
                  <textarea
                    rows={3}
                    placeholder="Record notes from discovery call, planning pre-app advice, or fee proposal discussion..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full p-4 bg-[#FAF9F5] border border-[#E5E3DC] rounded-2xl text-xs text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingNote || !newNote.trim()}
                      className="px-4 py-2 rounded-xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#2A4D45] disabled:opacity-50 transition-all cursor-pointer shadow-xs"
                    >
                      {savingNote ? 'Saving Note...' : 'Add Note to Dossier'}
                    </button>
                  </div>
                </form>

                {/* Chronological Activity List */}
                <div className="space-y-4 pt-2">
                  {currentLead.activities && currentLead.activities.length > 0 ? (
                    currentLead.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF9F5]/70 border border-[#E5E3DC]/60 text-xs"
                      >
                        <div className="w-2 h-2 rounded-full bg-[#1E3832] mt-1.5 shrink-0" />
                        <div className="space-y-0.5 flex-1">
                          <p className="text-[#141413] font-medium leading-relaxed">
                            {act.content}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-[#8C887F]">
                            <span>By {act.actor}</span>
                            <span>•</span>
                            <span>
                              {new Date(act.timestamp).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[#8C887F] text-center py-4">
                      No consultation notes logged yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
