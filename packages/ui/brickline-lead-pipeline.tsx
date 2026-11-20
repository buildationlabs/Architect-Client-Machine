'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Phone,
  Mail,
  MapPin,
  CheckSquare,
  Square,
  Clock,
  ArrowRight,
  Send,
  Plus,
  Tag,
  ChevronDown,
  Building,
  CheckCircle2,
  FileText,
} from 'lucide-react';

interface BricklineLeadPipelineProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

interface LeadProfile {
  id: string;
  name: string;
  headline: string;
  tag: string;
  matchScore: number;
  phone: string;
  email: string;
  referral: string;
  budget: string;
  propertyType: string;
  areas: string;
  mustHaves: string;
  timeline: string;
  preApprovedAmount: string;
  lender: string;
  downPayment: string;
  interestRate: string;
  letterExpires: string;
  showingTime: string;
  showingAddress: string;
  showingNotes: string;
}

const LEADS_DATA: Record<string, LeadProfile> = {
  'lead-1': {
    id: 'lead-1',
    name: 'Kim & Alex Park',
    headline: 'Hot buyers, touring since June.',
    tag: 'Hot',
    matchScore: 94,
    phone: '(020) 7946 0912',
    email: 'kim.park@example.com',
    referral: 'Referral, S. Cardenas',
    budget: '£900k – £1.2M',
    propertyType: 'Victorian Townhouse · 4+ bd · 2.5+ ba',
    areas: 'Islington · Canonbury · Highbury',
    mustHaves: 'Private Garden · Home Office · Conservation Approval',
    timeline: 'Move by October 2026',
    preApprovedAmount: '£1.15M Pre-approved',
    lender: 'Coutts & Co Private Banking · 25% down',
    downPayment: '£288k (25%)',
    interestRate: '4.85% Fixed',
    letterExpires: 'Oct 30 · 8 wks remaining',
    showingTime: 'Today, 9:30 AM',
    showingAddress: '212 Fern Ave, Canonbury N1',
    showingNotes: 'Meet at the property · bring 3D massing model + Alder Ct comparison',
  },
  'lead-2': {
    id: 'lead-2',
    name: 'Sir Edward & Lady Sarah Vance',
    headline: 'Heritage estate expansion enquiry.',
    tag: 'High Value',
    matchScore: 98,
    phone: '(020) 7946 0884',
    email: 'e.vance@richmondholdings.co.uk',
    referral: 'Historic England Architect Referral',
    budget: '£1.8M – £2.4M',
    propertyType: 'Grade II Listed Regency Villa · 6 bd · 4 ba',
    areas: 'Richmond Green · Twickenham',
    mustHaves: 'Lime mortar restoration · sunken courtyard · garden pavilion',
    timeline: 'RIBA Stage 1 start next month',
    preApprovedAmount: '£2.5M Self-Financed',
    lender: 'Estate Equity Account',
    downPayment: '100% Cash Reserves',
    interestRate: 'N/A Equity',
    letterExpires: 'Proof of Funds on file',
    showingTime: 'Tomorrow, 11:00 AM',
    showingAddress: '4128 Alder Court, Richmond Green TW9',
    showingNotes: 'Full laser scan survey review with founding principal',
  },
};

export function BricklineLeadPipeline({ clientId = 'demo-architect' }: BricklineLeadPipelineProps) {
  const [selectedLeadId, setSelectedLeadId] = useState<string>('lead-1');
  const [pipelineStage, setPipelineStage] = useState<number>(2); // 0: New, 1: Contacted, 2: Touring, 3: Offer, 4: Closing
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Bring comps & daylight studies for 212 Fern', due: '9:30a · DUE NOW', done: false },
    { id: 2, text: 'Send Alder Ct feasibility flyer & planning precedent', due: 'Today · High Priority', done: false },
    { id: 3, text: 'Follow up with Borough Conservation Officer', due: 'Sep 15', done: true },
  ]);
  const [activities, setActivities] = useState([
    {
      id: 1,
      title: 'Saved 3 architectural listings overnight — all near Fern Ave',
      detail: 'Strongest interest signal yet in the conservation pocket.',
      time: '6:40 AM',
      icon: 'bookmark',
    },
    {
      id: 2,
      title: 'Toured 88 Dockside #4B — passed on layout',
      detail: '“Kitchen too closed off — confirms preference for open-plan rear extension.”',
      time: 'Aug 1',
      icon: 'tour',
    },
    {
      id: 3,
      title: 'Kim replied on WhatsApp',
      detail: '“We’d love to see Fern Ave this week! Alex is off Tuesday morning.”',
      time: 'Jul 30',
      icon: 'message',
    },
    {
      id: 4,
      title: 'Note · School catchment is the hidden driver',
      detail: 'Both children start in September — lead with Canonbury Primary boundary.',
      time: 'Jul 28',
      icon: 'note',
    },
  ]);
  const [newNote, setNewNote] = useState('');

  const currentLead = LEADS_DATA[selectedLeadId] || LEADS_DATA['lead-1'];

  const toggleTask = (taskId: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setActivities([
      {
        id: Date.now(),
        title: 'Note added by Staff',
        detail: newNote.trim(),
        time: 'Just now',
        icon: 'note',
      },
      ...activities,
    ]);
    setNewNote('');
  };

  const stages = [
    { label: 'New', date: 'Jun 12' },
    { label: 'Contacted', date: 'Jun 14' },
    { label: 'Touring', date: 'Active Now' },
    { label: 'Offer / Tender', date: 'Stage 4' },
    { label: 'Closing / Handover', date: 'Stage 6' },
  ];

  return (
    <div className="w-full bg-[#FAF9F5] text-[#141413] min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Breadcrumb & Lead Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#57554F]">
          <Link href={`/admin/dashboard?client=${clientId}`} className="hover:text-[#141413]">
            Pipeline
          </Link>
          <span>/</span>
          <span className="text-[#1E3832] font-bold">Touring &amp; Feasibility</span>
        </div>

        {/* Lead Selector Pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#57554F]">Viewing Lead:</span>
          <select
            value={selectedLeadId}
            onChange={(e) => setSelectedLeadId(e.target.value)}
            className="px-3 py-1.5 rounded-full border border-[#E5E3DC] bg-white text-xs font-bold text-[#141413] focus:outline-none cursor-pointer"
          >
            <option value="lead-1">Kim &amp; Alex Park (Fern Ave)</option>
            <option value="lead-2">Sir Edward Vance (Alder Court)</option>
          </select>
        </div>
      </div>

      {/* Main Lead Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-sm">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
              {currentLead.name}
            </h1>
            <span className="text-xs font-bold text-[#57554F] hidden sm:inline">·</span>
            <span className="text-sm font-medium text-[#57554F]">
              {currentLead.headline}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#57554F]">
            <span className="px-2.5 py-1 rounded-full bg-[#FFF4E5] text-[#D97706] font-bold text-[11px] flex items-center gap-1">
              🔥 {currentLead.tag}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] font-bold text-[11px]">
              {currentLead.matchScore}% Match
            </span>
            <span className="flex items-center gap-1 pl-1">
              <Phone className="w-3.5 h-3.5 text-[#57554F]" />
              {currentLead.phone}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-[#57554F]" />
              {currentLead.email}
            </span>
            <span>·</span>
            <span className="text-[#8C887F]">{currentLead.referral}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            className="w-10 h-10 rounded-full border border-[#E5E3DC] bg-white hover:bg-[#FAF9F5] flex items-center justify-center text-[#57554F] transition-colors cursor-pointer"
            title="Add Tag"
          >
            <Tag className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="w-10 h-10 rounded-full border border-[#E5E3DC] bg-white hover:bg-[#FAF9F5] flex items-center justify-center text-[#57554F] transition-colors cursor-pointer"
            title="Calendar Schedule"
          >
            <Calendar className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#1E3832] transition-colors cursor-pointer shadow-sm"
          >
            <span>Send Listing</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stage Progress Bar (Matching Brickline Dark Green Bar) */}
      <div className="bg-[#1E3832] text-white p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-md">
        {stages.map((stage, idx) => {
          const isActive = idx === pipelineStage;
          const isPassed = idx < pipelineStage;
          return (
            <button
              key={stage.label}
              type="button"
              onClick={() => setPipelineStage(idx)}
              className="flex items-center gap-2 text-xs transition-opacity cursor-pointer text-left"
            >
              <div
                className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                  isActive
                    ? 'bg-[#E2A03F] ring-4 ring-[#E2A03F]/20'
                    : isPassed
                    ? 'bg-[#10B981]'
                    : 'bg-white/20'
                }`}
              >
                {isPassed && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div>
                <span
                  className={`font-bold block ${
                    isActive ? 'text-[#E2A03F]' : isPassed ? 'text-white' : 'text-white/50'
                  }`}
                >
                  {stage.label}
                </span>
                <span className="text-[10px] text-white/60 font-mono block">
                  {stage.date}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3 Top Cards Grid (Showing, Looking For, Financing) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Next Showing */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#57554F]">
                Next Showing
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-extrabold uppercase">
                Confirmed
              </span>
            </div>
            <h2 className="font-sans text-2xl font-black text-[#141413]">
              {currentLead.showingTime}
            </h2>
            <p className="text-xs text-[#57554F] leading-relaxed">
              <strong className="text-[#141413]">{currentLead.showingAddress}</strong> ·{' '}
              {currentLead.showingNotes}
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E5E3DC]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#1E3832] transition-colors cursor-pointer"
              >
                Directions
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-full border border-[#E5E3DC] bg-white text-xs font-semibold text-[#57554F] hover:bg-[#FAF9F5] transition-colors cursor-pointer"
              >
                Reschedule
              </button>
            </div>
            <p className="text-[11px] text-[#57554F] flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#FAF9F5] border border-[#E5E3DC] text-[9px] font-bold flex items-center justify-center text-[#1E3832]">
                KP
              </span>
              Both Decision Makers Attending
            </p>
          </div>
        </div>

        {/* Card 2: Looking For */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#57554F]">
                Looking For
              </span>
              <span className="text-xs text-[#57554F]">•••</span>
            </div>
            <h2 className="font-sans text-2xl font-black text-[#141413]">
              {currentLead.budget}
            </h2>
            <p className="text-xs text-[#57554F]">{currentLead.propertyType}</p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#E5E3DC] text-xs">
            <div className="flex justify-between py-1">
              <span className="text-[#8C887F]">Target Areas:</span>
              <span className="font-medium text-[#141413]">{currentLead.areas}</span>
            </div>
            <div className="flex justify-between py-1 border-t border-[#FAF9F5]">
              <span className="text-[#8C887F]">Must-Haves:</span>
              <span className="font-medium text-[#141413]">{currentLead.mustHaves}</span>
            </div>
            <div className="flex justify-between py-1 border-t border-[#FAF9F5]">
              <span className="text-[#8C887F]">Timeline:</span>
              <span className="font-bold text-[#1E3832]">{currentLead.timeline}</span>
            </div>
          </div>
        </div>

        {/* Card 3: Financing / Pre-Approval */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#57554F]">
                Financing
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-extrabold uppercase">
                Pre-Approved
              </span>
            </div>
            <h2 className="font-sans text-2xl font-black text-[#141413]">
              {currentLead.preApprovedAmount}
            </h2>
            <p className="text-xs text-[#57554F]">{currentLead.lender}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E5E3DC] text-center">
            <div className="bg-[#FAF9F5] p-2 rounded-xl">
              <p className="text-[10px] text-[#8C887F] uppercase">Down Pmt</p>
              <p className="text-xs font-bold text-[#141413]">{currentLead.downPayment}</p>
            </div>
            <div className="bg-[#FAF9F5] p-2 rounded-xl">
              <p className="text-[10px] text-[#8C887F] uppercase">Rate (est)</p>
              <p className="text-xs font-bold text-[#141413]">{currentLead.interestRate}</p>
            </div>
            <div className="bg-[#FAF9F5] p-2 rounded-xl">
              <p className="text-[10px] text-[#8C887F] uppercase">Validity</p>
              <p className="text-xs font-bold text-[#1E3832]">8 Wks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split Row: Activity, Matched Listings, Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Activity Timeline (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#141413]">
              Activity
            </h2>
            <span className="text-xs font-bold text-[#1E3832] cursor-pointer hover:underline">
              Full history →
            </span>
          </div>

          {/* Timeline Feed */}
          <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
            {activities.map((act) => (
              <div key={act.id} className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC]/60 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#141413] leading-snug">
                    {act.title}
                  </p>
                  <span className="text-[10px] font-mono text-[#8C887F] shrink-0">
                    {act.time}
                  </span>
                </div>
                <p className="text-[11px] text-[#57554F] leading-relaxed">
                  {act.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Quick Note Input */}
          <form onSubmit={handleAddNote} className="pt-2 flex items-center gap-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note, log a call, schedule a tour..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] focus:bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#141413] text-white text-xs font-bold hover:bg-[#1E3832] transition-colors cursor-pointer shrink-0"
            >
              Save
            </button>
          </form>
        </div>

        {/* Center: Matched Listings (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#141413]">
              Matched Listings
            </h2>
            <span className="text-xs font-bold text-[#57554F]">All 9</span>
          </div>

          <div className="space-y-3">
            {[
              {
                address: '212 Fern Ave, Canonbury',
                specs: '£975k · 4 bd · 2.5 ba',
                match: 94,
                tags: ['Near Fern Ave', 'Private Yard'],
                image: '/images/home/portfolio/home-portfolio-project-01.jpg',
              },
              {
                address: '4128 Alder Court, Richmond',
                specs: '£1.24M · 4 bd · 3 ba',
                match: 81,
                tags: ['Quiet street', 'Double Garden'],
                image: '/images/home/portfolio/home-portfolio-project-02.jpg',
              },
              {
                address: '19 Bell Hollow Lane, N1',
                specs: '£918k · 4 bd · 2.5 ba',
                match: 76,
                tags: ['School Catchment'],
                image: '/images/home/portfolio/home-portfolio-project-03.jpg',
              },
            ].map((prop, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-3 rounded-2xl border border-[#E5E3DC] hover:border-[#1E3832]/40 transition-colors group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden relative shrink-0 bg-black/5">
                  <Image
                    src={prop.image}
                    alt={prop.address}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#141413] truncate">
                      {prop.address}
                    </p>
                    <span className="text-[10px] font-bold text-[#059669] shrink-0">
                      {prop.match}%
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#57554F]">{prop.specs}</p>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    {prop.tags.map((t, ti) => (
                      <span
                        key={ti}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-[#FAF9F5] border border-[#E5E3DC] text-[#57554F]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 text-center">
            <Link
              href={`/admin/opportunities?client=${clientId}`}
              className="text-xs font-bold text-[#1E3832] hover:underline"
            >
              View all matched listings →
            </Link>
          </div>
        </div>

        {/* Right: Tasks (3 cols - Dark Charcoal Box matching Brickline) */}
        <div className="lg:col-span-3 bg-[#181B1A] text-white p-6 rounded-3xl space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#E2A03F]">
              Tasks
            </h2>
            <span className="text-xs font-bold text-white/70">
              {tasks.filter((t) => !t.done).length} open
            </span>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
              >
                <button
                  type="button"
                  className="pt-0.5 text-white/60 group-hover:text-white"
                >
                  {task.done ? (
                    <CheckSquare className="w-4 h-4 text-[#10B981]" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
                <div className="space-y-0.5">
                  <p
                    className={`text-xs leading-snug ${
                      task.done ? 'line-through text-white/40' : 'text-white font-medium'
                    }`}
                  >
                    {task.text}
                  </p>
                  <p className="text-[10px] font-mono text-[#E2A03F]">{task.due}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1">
              <p className="text-white/60 text-[10px] uppercase font-mono">Commission Referral</p>
              <p className="font-bold text-white text-xs">Referred by Mark — 25% split</p>
            </div>

            <button
              type="button"
              className="w-full py-2.5 rounded-full border border-white/20 hover:bg-white/10 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              + Filters &amp; Assignee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
