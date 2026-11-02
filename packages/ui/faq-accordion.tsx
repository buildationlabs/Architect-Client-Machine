'use client';

import React, { useState } from 'react';
import type { ClientConfig, FaqItem } from '../config/schema';
import { ChevronDown } from 'lucide-react';

export interface FaqAccordionProps {
  config: ClientConfig;
  faqs: FaqItem[];
  showCategoryFilter?: boolean;
}

export function FaqAccordion({ config, faqs, showCategoryFilter = true }: FaqAccordionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const categories = ['all', 'Fees & Budget', 'Planning & Conservation', 'Timelines & Process', 'Working Together'];

  const visibleFaqs =
    selectedCategory === 'all'
      ? faqs
      : faqs.filter((f) => f.category === selectedCategory);

  return (
    <div className="space-y-8">
      {showCategoryFilter && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter FAQs by category">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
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

      <div className="divide-y border bg-white" style={{ borderColor: config.brand.colors.border }}>
        {visibleFaqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} style={{ borderColor: config.brand.colors.border }}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  id={`faq-trigger-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-6 hover:bg-[#FAF9F5] transition-colors"
                >
                  <div className="space-y-1">
                    <span className="block text-xs text-[#57554F]">{item.category}</span>
                    <span className="block font-serif text-xl font-semibold text-[#141413]">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#57554F] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </h3>
              {isOpen && (
                <div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${item.id}`}
                  className="px-6 pb-6 pt-1 text-sm text-[#57554F] leading-relaxed max-w-3xl"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
