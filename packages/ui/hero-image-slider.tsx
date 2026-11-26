'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlideItem {
  src: string;
  alt: string;
}

interface HeroImageSliderProps {
  slides: HeroSlideItem[];
  heroYears: string;
  intervalMs?: number;
}

export function HeroImageSlider({
  slides,
  heroYears,
  intervalMs = 8000,
}: HeroImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = slide left (next), -1 = slide right (prev)
  const prefersReducedMotion = useReducedMotion();

  const total = slides.length;

  const goToNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || prefersReducedMotion) return;
    const timer = window.setInterval(goToNext, intervalMs);
    return () => window.clearInterval(timer);
  }, [goToNext, intervalMs, total, prefersReducedMotion]);

  const activeSlide = slides[currentIndex] || slides[0];

  const slideVariants = {
    enter: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            x: dir > 0 ? '100%' : '-100%',
            opacity: 0.35,
          },
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            x: dir > 0 ? '-100%' : '100%',
            opacity: 0.25,
          },
  };

  return (
    <div className="relative arch-cut-corner-frame aspect-[4/3] w-full border-2 border-white/15 shadow-2xl overflow-hidden bg-[#142722] select-none group">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={activeSlide.src + currentIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.65, ease: 'easeInOut' },
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -55 || info.velocity.x < -300) {
              goToNext();
            } else if (info.offset.x > 55 || info.velocity.x > 300) {
              goToPrev();
            }
          }}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          <Image
            src={activeSlide.src}
            alt={activeSlide.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-cover pointer-events-none"
            priority={currentIndex === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Floating Circular Badge (EST. IN 2014 / 2016) */}
      <div className="absolute top-5 right-5 z-20 w-20 h-20 rounded-full bg-[#E2A03F] text-[#141413] p-1.5 flex items-center justify-center shadow-lg border-2 border-white/20 pointer-events-none">
        <div className="w-full h-full rounded-full border border-dashed border-[#141413]/50 flex flex-col items-center justify-center text-center">
          <span className="text-[9px] font-mono font-bold tracking-widest uppercase">EST. IN</span>
          <span className="text-sm font-bold font-mono">{heroYears}</span>
        </div>
      </div>

      {/* Subtle Slider Controls & Progress Bars (Bottom Right/Left) */}
      {total > 1 && (
        <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between">
          {/* Slide Progress Dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero architecture slides">
            {slides.map((s, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={s.src + idx}
                  type="button"
                  onClick={() => {
                    setDirection(idx > currentIndex ? 1 : -1);
                    setCurrentIndex(idx);
                  }}
                  aria-label={`View slide ${idx + 1} of ${total}`}
                  aria-selected={active}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? 'w-7 bg-[#E2A03F]' : 'w-2 bg-white/45 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>

          {/* Compact Prev/Next Arrows (appear smoothly on hover) */}
          <div className="flex items-center gap-1.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous architectural slide"
              className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-[#E2A03F] hover:text-[#141413] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next architectural slide"
              className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-[#E2A03F] hover:text-[#141413] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
