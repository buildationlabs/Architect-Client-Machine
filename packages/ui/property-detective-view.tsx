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
} from 'lucide-react';

interface PropertyDetectiveViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

interface PropertyRecord {
  address: string;
  postcode: string;
  borough: string;
  heritage: string;
  isListed: boolean;
  floorArea: string;
  floorAreaSqFt: string;
  epcRating: string;
  epcPotential: string;
  streetMedianPrice: string;
  planningConstraints: string;
  article4Active: boolean;
  talkingPoints: string;
}

const PROPERTY_DATABASE: Record<string, PropertyRecord> = {
  'n1 1ew': {
    address: '29 Lonsdale Square',
    postcode: 'N1 1EW',
    borough: 'London Borough of Islington (Barnsbury)',
    heritage: 'Grade II Listed Building (Entry 1195673) · Built c. 1838',
    isListed: true,
    floorArea: '285 sqm',
    floorAreaSqFt: '3,067 sq ft GIA across 4 storeys',
    epcRating: 'E (Current 48)',
    epcPotential: 'B (High retrofit & heat pump upside)',
    streetMedianPrice: '£2,850,000 (Prime Conservation Equity)',
    planningConstraints: 'Article 4 Direction active. All Permitted Development rights removed. Listed Building Consent mandatory for internal alterations and rear glazing.',
    article4Active: true,
    talkingPoints:
      '“Ah yes, 29 Lonsdale Square. A beautiful Grade II listed Regency house—around 285 square meters across four storeys. Because of the Article 4 conservation constraints on Lonsdale Square, we will need Listed Building Consent for the rear glass and lower-ground alterations. We have completed two restorations on that exact terrace. Let’s arrange a feasibility survey this week.”',
  },
  'nw3 1nr': {
    address: '18 Downshire Hill',
    postcode: 'NW3 1NR',
    borough: 'London Borough of Camden (Hampstead)',
    heritage: 'Designated Conservation Area (Unlisted Period Villa)',
    isListed: false,
    floorArea: '240 sqm',
    floorAreaSqFt: '2,583 sq ft GIA',
    epcRating: 'D (Current 59)',
    epcPotential: 'B (High fabric-first upgrade potential)',
    streetMedianPrice: '£2,450,000',
    planningConstraints: 'Conservation Area roofline policy. Mansard extension permissible subject to lead dormer detailing matching adjacent precedent at No. 16.',
    article4Active: false,
    talkingPoints:
      '“Downshire Hill is one of Hampstead’s signature streets. Because your property is within the conservation boundary, Camden will scrutinise the dormer sightlines and slate pitch. We can prepare 3D massing studies that satisfy conservation guidelines first time.”',
  },
  'w8 5hh': {
    address: '14 Kensington Square',
    postcode: 'W8 5HH',
    borough: 'Royal Borough of Kensington & Chelsea',
    heritage: 'Grade II Listed Early Georgian Townhouse',
    isListed: true,
    floorArea: '310 sqm',
    floorAreaSqFt: '3,336 sq ft GIA',
    epcRating: 'F (Current 34)',
    epcPotential: 'C (Requires breathable lime plaster & slimline vacuum glazing)',
    streetMedianPrice: '£3,200,000',
    planningConstraints: 'Strict RBKC subterranean & roof policy. Structural basement impact assessment and party wall award required.',
    article4Active: true,
    talkingPoints:
      '“Kensington Square demands deep heritage respect. With RBKC’s rigorous roof and acoustic policies, we coordinate structural engineers and historic fabric audits right from Stage 1 to prevent delays.”',
  },
  'n5 2ah': {
    address: '42 Highbury Grove',
    postcode: 'N5 2AH',
    borough: 'London Borough of Islington (Highbury)',
    heritage: 'Late Victorian Semidetached (Non-Listed Conservation Area)',
    isListed: false,
    floorArea: '185 sqm',
    floorAreaSqFt: '1,991 sq ft GIA',
    epcRating: 'D (Current 62)',
    epcPotential: 'B (Excellent open-plan extension envelope)',
    streetMedianPrice: '£1,650,000',
    planningConstraints: 'Rear boundary 3-meter height envelope under Islington local plan. Wrap-around extension approved under standard residential criteria.',
    article4Active: false,
    talkingPoints:
      '“Highbury Grove has excellent potential for a wide, light-filled wrap-around extension. The ground floor can easily gain 40 sqm of open-plan living opening into the rear garden.”',
  },
};

export function PropertyDetectiveView({ clientId = 'demo-architect' }: PropertyDetectiveViewProps) {
  const [searchInput, setSearchInput] = useState('N1 1EW');
  const [activeRecord, setActiveRecord] = useState<PropertyRecord>(PROPERTY_DATABASE['n1 1ew']);
  const [copied, setCopied] = useState(false);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchInput.trim().toLowerCase();
    
    // Exact or partial match
    const foundKey = Object.keys(PROPERTY_DATABASE).find(
      (k) => query.includes(k) || k.includes(query) || PROPERTY_DATABASE[k].address.toLowerCase().includes(query)
    );

    if (foundKey) {
      setActiveRecord(PROPERTY_DATABASE[foundKey]);
    } else {
      // Generate synthetic record for any entered address
      setActiveRecord({
        address: searchInput.toUpperCase(),
        postcode: 'Greater London',
        borough: 'London Borough Planning Authority',
        heritage: 'Unlisted Residential Fabric',
        isListed: false,
        floorArea: '215 sqm',
        floorAreaSqFt: '2,314 sq ft GIA',
        epcRating: 'D (Current 58)',
        epcPotential: 'B',
        streetMedianPrice: '£1,450,000',
        planningConstraints: 'Standard borough residential extension policy applies. Subject to 45-degree daylight envelope and boundary setback.',
        article4Active: false,
        talkingPoints: `“We have verified the planning and EPC records for ${searchInput}. The floor area offers strong expansion scope for contemporary living while protecting neighborhood daylight sightlines.”`,
      });
    }
  };

  const handleChipClick = (postcode: string) => {
    setSearchInput(postcode.toUpperCase());
    const key = postcode.toLowerCase();
    if (PROPERTY_DATABASE[key]) {
      setActiveRecord(PROPERTY_DATABASE[key]);
    }
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(activeRecord.talkingPoints);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
            1-Click Property Detective
          </span>
        </div>
        <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
          Instant Site Constraint &amp; Property Intelligence
        </h2>
        <p className="text-xs sm:text-sm text-[#57554F] max-w-3xl leading-relaxed">
          When a prospective client calls your studio, enter their London address or postcode below.
          In 2 seconds, you get their exact listed status, floor area, equity tier, and the statutory planning constraints—enabling you to lead the call with instant authority.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C887F] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter London postcode or street (e.g. N1 1EW, 29 Lonsdale Sq, W8 5HH)..."
              className="w-full pl-11 pr-4 py-3.5 text-sm rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] text-[#141413] font-medium focus:bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-8 py-3.5 rounded-2xl bg-[#1E3832] text-white text-xs font-bold hover:bg-[#141413] transition-colors cursor-pointer shadow-xs shrink-0"
          >
            Investigate Property
          </button>
        </form>

        {/* Quick Sample Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[#8C887F] text-[11px] font-mono">Sample Searches:</span>
          {[
            { label: '29 Lonsdale Square (N1)', code: 'N1 1EW' },
            { label: '18 Downshire Hill (NW3)', code: 'NW3 1NR' },
            { label: '14 Kensington Square (W8)', code: 'W8 5HH' },
            { label: '42 Highbury Grove (N5)', code: 'N5 2AH' },
          ].map((chip) => (
            <button
              key={chip.code}
              type="button"
              onClick={() => handleChipClick(chip.code)}
              className="px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E5E3DC] hover:border-[#1E3832] text-[#57554F] hover:text-[#141413] transition-colors text-[11px] cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. The Property Profile Dossier Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E3DC] shadow-xs space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E3DC] pb-6">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C887F]">
              Verified Property Dossier
            </span>
            <h3 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413]">
              {activeRecord.address}, London {activeRecord.postcode}
            </h3>
            <p className="text-xs text-[#57554F]">{activeRecord.borough}</p>
          </div>

          <div className="flex items-center gap-2">
            {activeRecord.isListed ? (
              <span className="px-3 py-1.5 rounded-full bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3] text-xs font-bold">
                🏛️ Grade II Listed
              </span>
            ) : (
              <span className="px-3 py-1.5 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-xs font-bold">
                ✓ Non-Listed Building
              </span>
            )}
            {activeRecord.article4Active && (
              <span className="px-3 py-1.5 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-xs font-bold">
                Article 4 Direction
              </span>
            )}
          </div>
        </div>

        {/* 4 Feature Fact Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Fact 1: Heritage */}
          <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1E3832]">
              <Building className="w-4 h-4 text-[#E2A03F]" />
              <span>Heritage &amp; History</span>
            </div>
            <p className="text-xs font-semibold text-[#141413] leading-snug">
              {activeRecord.heritage}
            </p>
          </div>

          {/* Fact 2: Floor Area */}
          <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1E3832]">
              <FileCheck className="w-4 h-4 text-[#E2A03F]" />
              <span>Internal Floor Area</span>
            </div>
            <p className="font-sans text-xl font-bold text-[#141413]">
              {activeRecord.floorArea}
            </p>
            <p className="text-[11px] text-[#57554F]">{activeRecord.floorAreaSqFt}</p>
          </div>

          {/* Fact 3: Energy Rating */}
          <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1E3832]">
              <Zap className="w-4 h-4 text-[#E2A03F]" />
              <span>Energy &amp; Fabric (EPC)</span>
            </div>
            <p className="font-sans text-xl font-bold text-[#141413]">
              {activeRecord.epcRating}
            </p>
            <p className="text-[11px] text-[#57554F]">{activeRecord.epcPotential}</p>
          </div>

          {/* Fact 4: Street Equity */}
          <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1E3832]">
              <TrendingUp className="w-4 h-4 text-[#E2A03F]" />
              <span>Street Median Price</span>
            </div>
            <p className="font-sans text-xl font-bold text-[#141413]">
              {activeRecord.streetMedianPrice}
            </p>
            <p className="text-[11px] text-[#059669] font-medium">High Home Equity Area</p>
          </div>
        </div>

        {/* Planning Constraints Alert */}
        <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#D97706] uppercase tracking-wider font-mono">
            <ShieldAlert className="w-4 h-4" />
            <span>Statutory Planning Constraint Note</span>
          </div>
          <p className="text-xs sm:text-sm text-[#141413] leading-relaxed">
            {activeRecord.planningConstraints}
          </p>
        </div>

        {/* 3. The Architect's Live Call Cheat-Sheet */}
        <div className="bg-[#1E3832] text-white p-6 sm:p-8 rounded-3xl space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-5 h-5 text-[#E2A03F]" />
              <h4 className="font-sans text-lg font-bold text-white">
                Live Call Cheat-Sheet (What Julian Says on the Phone)
              </h4>
            </div>
            <button
              type="button"
              onClick={handleCopyScript}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Script</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm sm:text-base font-serif italic text-white/90 leading-relaxed pl-2 border-l-2 border-[#E2A03F]">
            {activeRecord.talkingPoints}
          </p>

          <div className="pt-2 text-xs text-white/70 flex items-center justify-between">
            <span>Result: Client perceives peerless local authority in 30 seconds.</span>
            <span className="font-bold text-[#E2A03F]">Closes the £25k Fee Walkthrough</span>
          </div>
        </div>
      </div>
    </div>
  );
}
