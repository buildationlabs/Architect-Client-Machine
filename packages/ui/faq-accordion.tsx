'use client';

import React, { useState } from 'react';
import type { ClientConfig, FaqItem } from '../config/schema';
import { ChevronDown } from 'lucide-react';
import { ArchitecturalPlate } from './architectural-plates';

export interface FaqAccordionProps {
  config: ClientConfig;
  faqs: FaqItem[];
  showCategoryFilter?: boolean;
}

const FAQ_PLATE_KEYS = [
  'home-services-architecture',
  'home-services-heritage',
  'home-process-planning',
  'home-services-interior',
];

export function FaqAccordion({ config, faqs, showCategoryFilter = true }: FaqAccordionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const categories = ['all', 'Fees & Budget', 'Planning & Conservation', 'Timelines & Process', 'Working Together'];

  const visibleFaqs =
    selectedCategory === 'all'
      ? faqs
      : faqs.filter((f) => f.category === selectedCategory);

  return (
    <div className="space-y-6">
      {showCategoryFilter && (
        <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter FAQs by category">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'bg-white text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                }`}
              >
                {cat === 'all' ? 'All Questions' : cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        {visibleFaqs.map((item, idx) => {
          const isOpen = openId === item.id;
          const plateKey = FAQ_PLATE_KEYS[idx % FAQ_PLATE_KEYS.length];
          return (
            <div
              key={item.id}
              className="rounded-2xl border bg-white overflow-hidden transition-shadow shadow-2xs"
              style={{ borderColor: config.brand.colors.border }}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  id={`faq-trigger-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-6 hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="block text-[11px] font-mono uppercase tracking-wider text-[#9E3B24]">
                      {item.category}
                    </span>
                    <span className="block font-serif text-lg sm:text-xl font-semibold text-[#141413]">
                      {item.question}
                    </span>
                  </div>
                  <span
                    className="w-8 h-8 rounded-full border flex items-center justify-center shrink-0 bg-[#FAF9F5]"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <ChevronDown
                      className={`w-4 h-4 text-[#57554F] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
              </h3>
              {isOpen && (
                <div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${item.id}`}
                  className="px-6 pb-6 pt-2 border-t bg-[#FAF9F5]/50 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <div className="lg:col-span-8 text-sm sm:text-base text-[#4A4842] leading-relaxed">
                    {item.answer}
                  </div>
                  <div className="lg:col-span-4">
                    <div
                      className="aspect-[16/10] w-full rounded-2xl overflow-hidden border bg-white p-1.5 shadow-xs"
                      style={{ borderColor: config.brand.colors.border }}
                    >
                      <div className="w-full h-full rounded-xl overflow-hidden">
                        <ArchitecturalPlate
                          plate={plateKey}
                          title={item.question}
                          className="w-full h-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

