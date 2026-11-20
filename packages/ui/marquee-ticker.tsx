import React from 'react';

export interface MarqueeTickerProps {
  niche?: 'architect' | 'loft';
  items?: string[];
  className?: string;
}

const DEFAULT_ARCHITECT_ITEMS = [
  'Residential Design',
  'Heritage & Listed Buildings',
  'Commercial Architecture',
  'Hospitality Design',
  'Townhouse Extensions',
  'Sustainable Passivhaus',
  'Urban Infill Feasibility',
];

const DEFAULT_LOFT_ITEMS = [
  'Mansard Loft Conversions',
  'Wrap-Around Ground Extensions',
  'Dormer & Hip-to-Gable Lofts',
  'Structural Steel Framing',
  'Permitted Development Rights',
  'Bespoke Kitchen Extensions',
  'Party Wall & Thames Water Consents',
];

export function MarqueeTicker({
  niche = 'architect',
  items,
  className = '',
}: MarqueeTickerProps) {
  const tickerItems = items ?? (niche === 'loft' ? DEFAULT_LOFT_ITEMS : DEFAULT_ARCHITECT_ITEMS);
  // Duplicate for seamless infinite loop
  const displayItems = [...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems];

  return (
    <div
      role="region"
      aria-label="Service specialities ticker"
      className={`overflow-hidden bg-[#E2A03F] py-3.5 border-y border-[#C58C2A] select-none ${className}`}
    >
      <div className="animate-marquee items-center gap-8 whitespace-nowrap">
        {displayItems.map((text, idx) => (
          <div key={`${text}-${idx}`} className="inline-flex items-center gap-6 text-sm sm:text-base font-semibold text-[#141413] tracking-wide">
            <span>{text}</span>
            <span className="text-[#141413] text-lg font-normal" aria-hidden="true">
              ☀
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
