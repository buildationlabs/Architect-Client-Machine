import React from 'react';

export interface ArchitecturalPlateProps {
  plate?: string;
  title?: string;
  caption?: string;
  className?: string;
}

/**
 * Renders bespoke architectural monograph plates (elevations, sections, and warm dusk courtyard studies)
 * with zero network latency and 100% resilience.
 */
export function ArchitecturalPlate({
  plate = 'canonbury',
  title = 'Architectural Study',
  className = '',
}: ArchitecturalPlateProps) {
  const key = plate.toLowerCase();

  if (key.includes('belsize')) {
    return (
      <div
        className={`relative overflow-hidden bg-[#1D1B18] text-[#F5F2EB] select-none ${className}`}
        role="img"
        aria-label={title}
      >
        <svg
          viewBox="0 0 1200 675"
          className="w-full h-full object-cover"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="belsizeSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1F2421" />
              <stop offset="65%" stopColor="#2E3530" />
              <stop offset="100%" stopColor="#1A1815" />
            </linearGradient>
            <linearGradient id="warmInterior" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E8B878" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#C88A4B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#6E4726" stopOpacity="0.9" />
            </linearGradient>
            <pattern id="archGridBelsize" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#F5F2EB"
                strokeWidth="0.4"
                strokeOpacity="0.08"
              />
            </pattern>
          </defs>

          <rect width="1200" height="675" fill="url(#belsizeSky)" />
          <rect width="1200" height="675" fill="url(#archGridBelsize)" />

          {/* Garden horizon & stone terrace */}
          <rect x="0" y="520" width="1200" height="155" fill="#23201C" />
          <line x1="0" y1="520" x2="1200" y2="520" stroke="#A39B8B" strokeWidth="1.5" strokeOpacity="0.5" />

          {/* Existing Victorian Brick Mass (Left) */}
          <rect x="90" y="95" width="380" height="425" fill="#3B2E28" stroke="#8C7A6B" strokeWidth="1.2" />
          {/* Sash windows */}
          <rect x="145" y="150" width="95" height="140" fill="#25292A" stroke="#C5B9A5" strokeWidth="1.5" />
          <line x1="145" y1="220" x2="240" y2="220" stroke="#C5B9A5" strokeWidth="1" />
          <rect x="295" y="150" width="95" height="140" fill="#25292A" stroke="#C5B9A5" strokeWidth="1.5" />
          <line x1="295" y1="220" x2="390" y2="220" stroke="#C5B9A5" strokeWidth="1" />

          {/* Cantilevered Douglas Fir & Brick Pavilion (Center-Right) */}
          <rect x="260" y="295" width="760" height="225" fill="#2A241F" stroke="#D9C3A3" strokeWidth="1.5" />
          {/* Cantilever Fascia */}
          <rect x="240" y="275" width="805" height="26" fill="#8C583A" stroke="#E8C99B" strokeWidth="1.2" />

          {/* Warm Illuminated Glazing Bays */}
          <rect x="290" y="312" width="215" height="206" fill="url(#warmInterior)" />
          <rect x="520" y="312" width="215" height="206" fill="url(#warmInterior)" />
          <rect x="750" y="312" width="235" height="206" fill="url(#warmInterior)" />

          {/* Exposed Douglas Fir Diagrid Coffer Lines Inside */}
          <g stroke="#4A2C18" strokeWidth="2.2" opacity="0.65">
            <line x1="290" y1="335" x2="985" y2="335" />
            <line x1="330" y1="312" x2="365" y2="355" />
            <line x1="410" y1="312" x2="445" y2="355" />
            <line x1="550" y1="312" x2="585" y2="355" />
            <line x1="630" y1="312" x2="665" y2="355" />
            <line x1="780" y1="312" x2="815" y2="355" />
            <line x1="860" y1="312" x2="895" y2="355" />
          </g>

          {/* Interior Architectural Details (Dining Table & Pendant) */}
          <line x1="625" y1="312" x2="625" y2="405" stroke="#231F1C" strokeWidth="1.5" />
          <path d="M595 405 Q625 385 655 405 Z" fill="#231F1C" />
          <rect x="555" y="468" width="140" height="8" fill="#3B2618" />
          <line x1="575" y1="476" x2="575" y2="518" stroke="#3B2618" strokeWidth="4" />
          <line x1="675" y1="476" x2="675" y2="518" stroke="#3B2618" strokeWidth="4" />

          {/* Bronze Mullions */}
          <rect x="505" y="301" width="15" height="219" fill="#26211D" />
          <rect x="735" y="301" width="15" height="219" fill="#26211D" />

          {/* Dimension & Datum Annotations */}
          <g fill="#D5CFC2" fontFamily="monospace" fontSize="11" opacity="0.75">
            <text x="90" y="65">DRAWING NO. AV-205-GA-04 // LONGITUDINAL COURTYARD STUDY</text>
            <text x="90" y="565">FFL +0.00m YORKSTONE TERRACE</text>
            <text x="750" y="258">SOFFIT DATUM +3.42m AOD · DOUGLAS FIR DIAGRID</text>
          </g>
        </svg>
      </div>
    );
  }

  if (key.includes('debeauvoir')) {
    return (
      <div
        className={`relative overflow-hidden bg-[#F2EFE9] text-[#141413] select-none ${className}`}
        role="img"
        aria-label={title}
      >
        <svg
          viewBox="0 0 1200 675"
          className="w-full h-full object-cover"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="archGridLight" width="36" height="36" patternUnits="userSpaceOnUse">
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="#141413"
                strokeWidth="0.4"
                strokeOpacity="0.08"
              />
            </pattern>
          </defs>
          <rect width="1200" height="675" fill="#EFECE4" />
          <rect width="1200" height="675" fill="url(#archGridLight)" />

          {/* 25-degree BRE Daylight Envelope Dashed Line */}
          <line
            x1="80"
            y1="490"
            x2="960"
            y2="95"
            stroke="#9E3B24"
            strokeWidth="1.5"
            strokeDasharray="8 6"
          />
          <text x="680" y="195" fill="#9E3B24" fontFamily="monospace" fontSize="12">
            25° BRE DAYLIGHT ENVELOPE
          </text>

          {/* Sawtooth Brick Mews Profile */}
          <polygon
            points="160,520 160,290 410,185 410,300 690,175 690,295 980,170 980,520"
            fill="#D8CFC0"
            stroke="#141413"
            strokeWidth="2"
          />

          {/* Northlight Sawtooth Clerestory Glazing */}
          <polygon points="410,185 410,300 445,285 445,200" fill="#B5C7D3" stroke="#141413" strokeWidth="1.2" />
          <polygon points="690,175 690,295 725,280 725,190" fill="#B5C7D3" stroke="#141413" strokeWidth="1.2" />

          {/* Central Birch Courtyard Cutout */}
          <rect x="455" y="325" width="235" height="195" fill="#E6E1D5" stroke="#141413" strokeWidth="1.8" />
          {/* Courtyard Glazing */}
          <rect x="475" y="340" width="90" height="180" fill="#C9B08A" fillOpacity="0.45" stroke="#141413" strokeWidth="1.2" />
          <rect x="575" y="340" width="95" height="180" fill="#C9B08A" fillOpacity="0.45" stroke="#141413" strokeWidth="1.2" />

          {/* Ground Plane */}
          <line x1="60" y1="520" x2="1140" y2="520" stroke="#141413" strokeWidth="2.5" />
          <rect x="60" y="520" width="1080" height="90" fill="#DFD9CD" />

          <g fill="#57554F" fontFamily="monospace" fontSize="11">
            <text x="80" y="60">DE BEAUVOIR INFILL MEWS · HACKNEY N1 · SAWTOOTH COURTYARD SECTION</text>
            <text x="80" y="555">SUNKEN COURTYARD FFL -0.45m · LIME-MORTARED PETERSEN BRICKWORK</text>
          </g>
        </svg>
      </div>
    );
  }

  if (key.includes('richmond') || key.includes('fulham')) {
    return (
      <div
        className={`relative overflow-hidden bg-[#191D24] text-[#F5F5F3] select-none ${className}`}
        role="img"
        aria-label={title}
      >
        <svg
          viewBox="0 0 1200 675"
          className="w-full h-full object-cover"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="twilightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#121824" />
              <stop offset="70%" stopColor="#243044" />
              <stop offset="100%" stopColor="#181C22" />
            </linearGradient>
            <linearGradient id="amberGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3C78B" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#B87A3D" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <rect width="1200" height="675" fill="url(#twilightSky)" />

          {/* Slate Mansard Roof Profile */}
          <polygon
            points="220,250 265,120 935,120 980,250"
            fill="#2B333E"
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          {/* Lead-Cheek Dormer Windows in Mansard */}
          <rect x="330" y="140" width="110" height="95" fill="url(#amberGlow)" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="385" y1="140" x2="385" y2="235" stroke="#1E293B" strokeWidth="2" />
          <rect x="545" y="140" width="110" height="95" fill="url(#amberGlow)" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="600" y1="140" x2="600" y2="235" stroke="#1E293B" strokeWidth="2" />
          <rect x="760" y="140" width="110" height="95" fill="url(#amberGlow)" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="815" y1="140" x2="815" y2="235" stroke="#1E293B" strokeWidth="2" />

          {/* Main Masonry Elevation */}
          <rect x="220" y="250" width="760" height="280" fill="#37332F" stroke="#94A3B8" strokeWidth="1.5" />

          {/* Ground Floor Crittall / Limestone Colonnade */}
          <rect x="255" y="365" width="690" height="165" fill="url(#amberGlow)" stroke="#E2E8F0" strokeWidth="2" />
          <g stroke="#1E293B" strokeWidth="3">
            <line x1="370" y1="365" x2="370" y2="530" />
            <line x1="485" y1="365" x2="485" y2="530" />
            <line x1="600" y1="365" x2="600" y2="530" />
            <line x1="715" y1="365" x2="715" y2="530" />
            <line x1="830" y1="365" x2="830" y2="530" />
            <line x1="255" y1="420" x2="945" y2="420" />
          </g>

          <line x1="80" y1="530" x2="1120" y2="530" stroke="#94A3B8" strokeWidth="2" />
          <g fill="#CBD5E1" fontFamily="monospace" fontSize="11" opacity="0.8">
            <text x="90" y="60">ARCHITECTURAL ELEVATION STUDY · WELSH SLATE MANSARD &amp; GLAZED COLONNADE</text>
            <text x="90" y="568">RIDGE +9.45m · PARAPET +6.80m · FULL-WIDTH REAR GARDEN PAVILION</text>
          </g>
        </svg>
      </div>
    );
  }

  // Default: Canonbury Courtyard House (Regency Villa + Honed Portland Stone Pavilion)
  return (
    <div
      className={`relative overflow-hidden bg-[#EAE5DC] text-[#141413] select-none ${className}`}
      role="img"
      aria-label={title}
    >
      <svg
        viewBox="0 0 1200 675"
        className="w-full h-full object-cover"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="canonburyGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5CA86" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#D6944E" stopOpacity="0.65" />
          </linearGradient>
          <pattern id="canonburyGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#141413"
              strokeWidth="0.35"
              strokeOpacity="0.08"
            />
          </pattern>
        </defs>

        <rect width="1200" height="675" fill="#EDE9DF" />
        <rect width="1200" height="675" fill="url(#canonburyGrid)" />

        {/* Historic Grade II Regency Villa Mass (Upper Backdrop) */}
        <rect x="150" y="65" width="540" height="465" fill="#DFD8CA" stroke="#141413" strokeWidth="1.5" />
        <line x1="140" y1="65" x2="700" y2="65" stroke="#141413" strokeWidth="3" />

        {/* Regency Piano Nobile Arched Sash Windows */}
        <g fill="#D2C9B8" stroke="#141413" strokeWidth="1.3">
          <rect x="210" y="120" width="90" height="150" rx="45" />
          <rect x="375" y="120" width="90" height="150" rx="45" />
          <rect x="540" y="120" width="90" height="150" rx="45" />
        </g>

        {/* New Honed Portland Stone Courtyard Pavilion (Foreground Right) */}
        <rect x="310" y="305" width="740" height="225" fill="#F7F4EE" stroke="#141413" strokeWidth="2" />
        {/* Deep Portland Stone Cornice & Coping */}
        <rect x="298" y="285" width="764" height="22" fill="#E5DEC9" stroke="#141413" strokeWidth="1.6" />

        {/* Three Monumental Bronze-Framed Courtyard Openings */}
        <rect x="345" y="328" width="205" height="202" fill="url(#canonburyGlow)" stroke="#141413" strokeWidth="1.6" />
        <rect x="578" y="328" width="205" height="202" fill="url(#canonburyGlow)" stroke="#141413" strokeWidth="1.6" />
        <rect x="811" y="328" width="205" height="202" fill="url(#canonburyGlow)" stroke="#141413" strokeWidth="1.6" />

        {/* Slender Patinated Bronze Mullions */}
        <line x1="447" y1="328" x2="447" y2="530" stroke="#2B2623" strokeWidth="2.5" />
        <line x1="680" y1="328" x2="680" y2="530" stroke="#2B2623" strokeWidth="2.5" />
        <line x1="913" y1="328" x2="913" y2="530" stroke="#2B2623" strokeWidth="2.5" />

        {/* Sunken Limestone Courtyard Steps & Ground Line */}
        <line x1="70" y1="530" x2="1130" y2="530" stroke="#141413" strokeWidth="2.5" />
        <rect x="70" y="530" width="1060" height="145" fill="#E0D9CB" />
        <line x1="310" y1="548" x2="1050" y2="548" stroke="#141413" strokeWidth="1" />
        <line x1="290" y1="566" x2="1070" y2="566" stroke="#141413" strokeWidth="1" />

        {/* Architectural Callouts */}
        <g fill="#57554F" fontFamily="monospace" fontSize="11">
          <text x="90" y="42">PLATE 01 · CANONBURY SQUARE HOUSE · ISLINGTON CONSERVATION AREA</text>
          <text x="310" y="272">PORTLAND WHITBED STONE ENTABLATURE · 450mm HERITAGE SETBACK</text>
          <text x="90" y="605">SCALE 1:50 @ A1 · RIBA STAGE 6 AS-BUILT ELEVATION</text>
        </g>
      </svg>
    </div>
  );
}
