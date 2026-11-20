'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface BeforeAfterPair {
  id: string;
  title: string;
  category: string;
  beforeImage: string;
  afterImage: string;
  beforeAlt?: string;
  afterAlt?: string;
}

export interface BeforeAfterSliderProps {
  pair: BeforeAfterPair;
  className?: string;
}

export function BeforeAfterSlider({ pair, className = '' }: BeforeAfterSliderProps) {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (isDragging && e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    },
    [isDragging, handleMove]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging) {
        handleMove(e.clientX);
      }
    },
    [isDragging, handleMove]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove]);

  return (
    <div className={`relative select-none ${className}`}>
      <div
        ref={containerRef}
        className="relative aspect-[16/10] sm:aspect-[16/9] w-full arch-cut-corner-frame overflow-hidden border border-white/20 bg-[#142722] shadow-xl cursor-ew-resize"
        onMouseDown={(e) => {
          setIsDragging(true);
          handleMove(e.clientX);
        }}
        onTouchStart={(e) => {
          if (e.touches[0]) {
            setIsDragging(true);
            handleMove(e.touches[0].clientX);
          }
        }}
      >
        {/* AFTER (Full Background Image) */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src={pair.afterImage}
            alt={pair.afterAlt ?? `${pair.title} - After Completion`}
            fill
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover"
            priority
          />
          <div className="absolute top-4 right-4 z-10 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-mono uppercase tracking-wider">
            After
          </div>
        </div>

        {/* BEFORE (Clipped Foreground Image) */}
        <div
          className="absolute inset-0 h-full overflow-hidden border-r-2 border-white/90"
          style={{ width: `${sliderPos}%` }}
        >
          <div className="relative w-full h-full min-w-full">
            <Image
              src={pair.beforeImage}
              alt={pair.beforeAlt ?? `${pair.title} - Before State`}
              fill
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover"
              style={{
                width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%',
                maxWidth: 'none',
              }}
              priority
            />
          </div>
          <div className="absolute top-4 left-4 z-10 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-mono uppercase tracking-wider">
            Before
          </div>
        </div>

        {/* Central Draggable Divider & Handle */}
        <div
          className="absolute top-0 bottom-0 z-20 flex items-center justify-center pointer-events-none -translate-x-1/2"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="w-10 h-10 rounded-full bg-white text-[#141413] shadow-2xl flex items-center justify-center gap-0.5 border border-[#E2A03F] text-xs font-bold pointer-events-auto">
            <ChevronLeft className="w-3.5 h-3.5 text-[#141413]" />
            <ChevronRight className="w-3.5 h-3.5 text-[#141413]" />
          </div>
        </div>
      </div>
    </div>
  );
}
