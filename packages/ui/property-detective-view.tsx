'use client';

import React, { useState } from 'react';
import {
  Search,
  Building,
  ShieldAlert,
  Zap,
  TrendingUp,
  MapPin,
  FileCheck,
  PhoneCall,
  CheckCircle2,
  Copy,
  ExternalLink,
  Printer,
  RotateCw,
  Info,
} from 'lucide-react';

interface PropertyDetectiveViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

interface PropertyDossierData {
  ok: boolean;
  query: string;
  postcode: string;
  address: string;
  geography: {
    borough: string;
    ward: string;
    constituency: string;
    latitude: number;
    longitude: number;
    outwardCode: string;
  };
  epc: {
    currentRating: string;
    potentialRating: string;
    currentScore?: number;
    potentialScore?: number;
    totalFloorAreaSqm?: number;
    totalFloorAreaSqFt?: number;
    dwellingType?: string;
    inspectionDate?: string;
    heatingCostCurrent?: number;
    heatingCostPotential?: number;
    windowDescription?: string;
    totalCertificatesFound?: number;
  };
  planning: {
    localPlanningAuthority: string;
    conservationArea: boolean;
    conservationAreaName?: string;
    article4Active: boolean;
    listedBuildingProximity: string;
    planningEntities: string[];
  };
  company?: {
    name: string;
    number: string;
    status: string;
    addressSnippet: string;
    type?: string;
  } | null;
  talkingPoints: string;
}

export function PropertyDetectiveView({
  clientId = 'demo-architect',
}: PropertyDetectiveViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [dossier, setDossier] = useState<PropertyDossierData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isLoft = clientId === 'demo-loft';

  const handleSearch = async (queryToRun?: string) => {
    const q = (queryToRun || searchInput).trim();
    if (!q) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/lookup?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok && data.ok) {
        setDossier(data);
      } else {
        setError(data.error || 'Failed to locate property in official registers.');
        setDossier(null);
      }
    } catch (err) {
      setError('Unable to reach property intelligence registers. Please try again.');
      setDossier(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyScript = () => {
    if (!dossier?.talkingPoints) return;
    navigator.clipboard.writeText(dossier.talkingPoints);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const quickLookups = ['N1 1EW', 'NW3 1NR', 'W8 5HH', 'SW6 6EY'];

  const getEpcBandStyle = (band?: string) => {
    const b = (band || 'D').toUpperCase();
    switch (b) {
      case 'A':
        return { bg: 'bg-[#008054]', text: 'text-white', badge: 'bg-[#ECFDF5] text-[#008054] border-[#A7F3D0]' };
      case 'B':
        return { bg: 'bg-[#19b459]', text: 'text-white', badge: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' };
      case 'C':
        return { bg: 'bg-[#8dce44]', text: 'text-[#141413]', badge: 'bg-[#F7FEE7] text-[#4D7C0F] border-[#D9F99D]' };
      case 'D':
        return { bg: 'bg-[#ffd500]', text: 'text-[#141413]', badge: 'bg-[#FEFCE8] text-[#A16207] border-[#FEF08A]' };
      case 'E':
        return { bg: 'bg-[#fcaa37]', text: 'text-[#141413]', badge: 'bg-[#FFF7ED] text-[#C2410C] border-[#FFEDD5]' };
      case 'F':
        return { bg: 'bg-[#ef6629]', text: 'text-white', badge: 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]' };
      case 'G':
        return { bg: 'bg-[#e3241b]', text: 'text-white', badge: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]' };
      default:
        return { bg: 'bg-[#ffd500]', text: 'text-[#141413]', badge: 'bg-[#FAF9F5] text-[#57554F] border-[#E5E3DC]' };
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Header & Live Search Bar */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Real-Time UK Property Intelligence
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            1-Click Property Dossier & Feasibility
          </h2>
          <p className="text-xs text-[#57554F] max-w-2xl leading-relaxed">
            Instantly pulls official UK Energy Performance Certificates (EPC), postcode and ward boundaries, Borough planning constraints, and Companies House records.
          </p>
        </div>

        {/* Search Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex flex-col sm:flex-row gap-3 pt-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C887F] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Enter UK Postcode or Property Address (e.g., N1 1EW, NW3 1NR, or 29 Lonsdale Square)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-[#E5E3DC] rounded-2xl text-xs sm:text-sm text-[#141413] placeholder-[#8C887F] focus:outline-none focus:ring-1 focus:ring-[#1E3832]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !searchInput.trim()}
            className="px-6 py-3 rounded-2xl bg-[#1E3832] text-white text-xs sm:text-sm font-bold hover:bg-[#2A4D45] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
          >
            {loading ? (
              <>
                <RotateCw className="w-4 h-4 text-[#E2A03F] animate-spin" />
                <span>Querying Registers...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4 text-[#E2A03F]" />
                <span>Pull Dossier</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Suggestion Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#8C887F]">
          <span>Popular London Postcodes:</span>
          {quickLookups.map((pc) => (
            <button
              key={pc}
              type="button"
              onClick={() => {
                setSearchInput(pc);
                handleSearch(pc);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#E5E3DC] text-[11px] font-mono font-bold text-[#141413] transition-colors cursor-pointer"
            >
              {pc}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Feasibility Dossier Output */}
      {dossier ? (
        <div className="space-y-6">
          {/* Top Dossier Summary Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] uppercase tracking-wide">
                    Official UK Register Record
                  </span>
                  <span className="text-xs text-[#8C887F]">
                    {dossier.geography.borough} ({dossier.geography.ward} Ward)
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
                  {dossier.address}
                </h1>
                <p className="text-xs text-[#57554F] font-mono">
                  {dossier.postcode} · {dossier.geography.constituency}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#141413] text-xs font-bold hover:bg-[#F2EFE8] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5 text-[#1E3832]" />
                  <span>Print Dossier</span>
                </button>
              </div>
            </div>

            {/* 4 Core Intelligence Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {/* Card 1: Official EPC Rating (Clean UK Letter Band Standard) */}
              <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
                    Energy Efficiency Rating
                  </span>
                  <Zap className="w-3.5 h-3.5 text-[#E2A03F]" />
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-xl shadow-xs ${
                      getEpcBandStyle(dossier.epc.currentRating).bg
                    } ${getEpcBandStyle(dossier.epc.currentRating).text}`}
                  >
                    {dossier.epc.currentRating}
                  </span>
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-extrabold text-[#141413]">
                        Band {dossier.epc.currentRating}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#059669] flex items-center gap-1">
                      <span>Potential: Band {dossier.epc.potentialRating}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#57554F]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  <span>Official UK Domestic Register (Bands A–G)</span>
                </div>
              </div>

              {/* Card 2: Internal Floor Area */}
              <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
                    Internal Floor Area
                  </span>
                  <Building className="w-3.5 h-3.5 text-[#1E3832]" />
                </div>
                <div>
                  <span className="text-3xl font-extrabold text-[#141413]">
                    {dossier.epc.totalFloorAreaSqm} m²
                  </span>
                  <p className="text-xs text-[#8C887F] mt-0.5">
                    {dossier.epc.totalFloorAreaSqFt?.toLocaleString()} sq ft GIA
                  </p>
                </div>
                <p className="text-[11px] text-[#57554F] leading-tight">
                  {dossier.epc.dwellingType}
                </p>
              </div>

              {/* Card 3: Planning & Heritage */}
              <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
                    Heritage & Policy
                  </span>
                  <ShieldAlert className="w-3.5 h-3.5 text-[#E11D48]" />
                </div>
                <span className="text-lg font-extrabold text-[#141413] block">
                  {dossier.planning.conservationArea
                    ? 'Conservation Area'
                    : 'Standard Policy'}
                </span>
                <p className="text-[11px] text-[#57554F] leading-tight">
                  {dossier.planning.article4Active
                    ? 'Article 4 Direction Active (PD Removed)'
                    : 'Permitted Development Rights Intact'}
                </p>
              </div>

              {/* Card 4: Local Planning Authority */}
              <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C887F] font-semibold">
                    Planning Authority
                  </span>
                  <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
                </div>
                <span className="text-lg font-extrabold text-[#141413] block truncate">
                  {dossier.planning.localPlanningAuthority}
                </span>
                <p className="text-[11px] text-[#57554F] leading-tight">
                  {dossier.geography.borough} Borough Council
                </p>
              </div>
            </div>

            {/* Heating & Energy Details */}
            <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
                Fabric & Building Physics Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#57554F]">
                <div>
                  <span className="text-[#8C887F] block">Glazing:</span>
                  <span className="font-semibold text-[#141413]">
                    {dossier.epc.windowDescription}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C887F] block">Annual Heating Cost:</span>
                  <span className="font-semibold text-[#141413]">
                    {dossier.epc.heatingCostCurrent
                      ? `£${dossier.epc.heatingCostCurrent.toLocaleString()}/yr (Potential: £${dossier.epc.heatingCostPotential?.toLocaleString()})`
                      : 'Indicative Residential Standard'}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C887F] block">Inspection Date:</span>
                  <span className="font-semibold text-[#141413]">
                    {dossier.epc.inspectionDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Companies House Corporate Check */}
            {dossier.company && (
              <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
                    Companies House Registered Entity
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-[#E5E3DC] text-[#57554F] font-semibold">
                    Company #{dossier.company.number}
                  </span>
                </div>
                <p className="font-bold text-sm text-[#141413]">
                  {dossier.company.name}
                </p>
                <p className="text-xs text-[#57554F]">
                  Status: <strong className="capitalize">{dossier.company.status}</strong> · {dossier.company.addressSnippet}
                </p>
              </div>
            )}
          </div>

          {/* 3. Executive Consultation Talking Points (Cheat-Sheet) */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E3DC]/60">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#1E3832]" />
                <h3 className="font-bold text-base text-[#141413] tracking-tight">
                  Consultation Cheat-Sheet & Call Script
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCopyScript}
                className="px-3.5 py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#E5E3DC] text-xs font-semibold text-[#141413] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied to Clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#8C887F]" />
                    <span>Copy Cheat-Sheet</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-3">
              <p className="font-serif text-sm leading-relaxed text-[#141413] italic">
                {dossier.talkingPoints}
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-[#E5E3DC]/60 text-[11px] text-[#8C887F]">
                <Info className="w-3.5 h-3.5 text-[#1E3832]" />
                <span>
                  Tailored automatically based on official EPC rating, internal floor area, and local borough conservation constraints.
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : !loading ? (
        /* Empty Prompt State */
        <div className="bg-white p-16 rounded-3xl border border-[#E5E3DC] text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] text-[#8C887F] mx-auto flex items-center justify-center shadow-xs">
            <Building className="w-7 h-7 text-[#1E3832]" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-bold text-[#141413] text-base">
              Enter Any UK Postcode or London Address
            </h3>
            <p className="text-xs text-[#57554F] leading-relaxed">
              Before calling a prospective client, enter their property postcode or street address above to pull an instant EPC rating, internal square meterage, and conservation area feasibility profile.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
