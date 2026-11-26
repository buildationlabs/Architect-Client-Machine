'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface KeyFact {
  label: string;
  value: string;
}

interface CollapsibleProjectDossierProps {
  role: string;
  ribaStageOrBuildTime: string;
  budgetBand: string;
  planningOutcome: string;
  keyFacts: KeyFact[];
  borderColor: string;
  accentColor: string;
  contactHref: string;
}

export function CollapsibleProjectDossier({
  role,
  ribaStageOrBuildTime,
  budgetBand,
  planningOutcome,
  keyFacts,
  borderColor,
  accentColor,
  contactHref,
}: CollapsibleProjectDossierProps) {
  // Always open by default so visitors see full specification immediately,
  // with a crisp toggle button to collapse or reopen at any point.
  const [isOpen, setIsOpen] = useState(true);

  return (
    <aside
      className="border rounded-3xl bg-white shadow-xs overflow-hidden"
      style={{ borderColor }}
    >
      {/* Dossier Header & Toggle Dropdown Button */}
      <div
        className="px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 bg-[#FAF9F5] border-b"
        style={{ borderColor: isOpen ? borderColor : 'transparent' }}
      >
        <div className="space-y-0.5">
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#9E3B24] font-semibold">
            Specification &amp; Delivery Summary
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]">
            Project Dossier
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white text-xs font-semibold text-[#141413] hover:bg-[#1E3832] hover:text-white hover:border-[#1E3832] transition-colors cursor-pointer shadow-2xs"
          style={{ borderColor }}
        >
          <span>{isOpen ? 'Close Dossier' : 'Open Dossier'}</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Collapsible Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="dossier-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="p-6 sm:p-8 space-y-6">
              <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 text-xs">
                <div className="py-3 border-b space-y-1" style={{ borderColor }}>
                  <dt className="text-[#57554F] font-mono uppercase tracking-wider text-[10px]">
                    Practice Role
                  </dt>
                  <dd className="font-semibold text-sm text-[#141413]">{role}</dd>
                </div>

                <div className="py-3 border-b space-y-1" style={{ borderColor }}>
                  <dt className="text-[#57554F] font-mono uppercase tracking-wider text-[10px]">
                    Stage / Programme
                  </dt>
                  <dd className="font-semibold text-sm text-[#141413]">
                    {ribaStageOrBuildTime}
                  </dd>
                </div>

                <div className="py-3 border-b space-y-1" style={{ borderColor }}>
                  <dt className="text-[#57554F] font-mono uppercase tracking-wider text-[10px]">
                    Budget Band
                  </dt>
                  <dd className="font-mono tabular-nums font-semibold text-sm text-[#141413]">
                    {budgetBand}
                  </dd>
                </div>

                <div className="py-3 border-b space-y-1" style={{ borderColor }}>
                  <dt className="text-[#57554F] font-mono uppercase tracking-wider text-[10px]">
                    Planning Outcome
                  </dt>
                  <dd className="font-semibold text-sm text-[#9E3B24]">
                    {planningOutcome}
                  </dd>
                </div>

                {keyFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="py-3 border-b space-y-1"
                    style={{ borderColor }}
                  >
                    <dt className="text-[#57554F] font-mono uppercase tracking-wider text-[10px]">
                      {fact.label}
                    </dt>
                    <dd className="font-semibold text-sm text-[#141413]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#57554F]">
                  Looking for a similar architectural feasibility study or RIBA stage commission?
                </p>
                <Link
                  href={contactHref}
                  className="py-3 px-6 rounded-full text-xs font-semibold text-white inline-flex items-center gap-2 transition-opacity hover:opacity-90 shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>Discuss a Similar Commission</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
