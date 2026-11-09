'use client';

import React, { useState, useEffect, useRef } from 'react';
import { resolveArchitecturalImage } from '../config/image-manifest';

export interface ArchitecturalPlateProps {
  plate?: string;
  title?: string;
  caption?: string;
  className?: string;
  /**
   * When set to 'blueprint-only' (e.g. for Principal Architect monogram backdrops),
   * renders the studio's technical architectural elevation drawing without stock photography.
   */
  variant?: 'photo-with-fallback' | 'blueprint-only';
  /**
   * Optional flag to hold the skeleton loading state (e.g. during preview/testing).
   */
  forceSkeleton?: boolean;
}

/**
 * Renders high-resolution local architectural photography from `/public/images/...`
 * mapped via `/packages/config/image-manifest.ts` (`IMAGE_ASSET_MANIFEST.md`),
 * with a warm stone architectural skeleton loading state and bespoke vector fallback.
 */
export function ArchitecturalPlate({
  plate = 'canonbury',
  title = 'Architectural Study',
  className = '',
  variant = 'photo-with-fallback',
  forceSkeleton = false,
}: ArchitecturalPlateProps) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const key = plate.toLowerCase();
  const asset = resolveArchitecturalImage(plate);
  const showPhoto =
    variant === 'photo-with-fallback' && !imgError && Boolean(asset?.localPath);
  const isSkeletonVisible = showPhoto && (!imgLoaded || forceSkeleton);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      const timer = window.setTimeout(() => {
        setImgLoaded(true);
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [asset.localPath]);

  return (
    <div
      className={`relative overflow-hidden bg-[#EAE6DD] text-[#F5F2EB] select-none ${className}`}
      role="img"
      aria-label={title || asset.defaultAlt}
      aria-busy={isSkeletonVisible}
      data-image-asset={asset.filename}
      data-image-path={asset.localPath}
      data-plate-loaded={imgLoaded && !forceSkeleton ? 'true' : 'false'}
    >
      {showPhoto ? (
        <>
          {/* Warm Architectural Stone Skeleton Loading State */}
          <div
            aria-hidden="true"
            data-testid="architectural-plate-skeleton"
            data-skeleton-active={isSkeletonVisible ? 'true' : 'false'}
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
              isSkeletonVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="w-full h-full bg-[#E8E4DC] animate-pulse relative overflow-hidden">
              {/* Subtle Architectural Drafting Grid Lines */}
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(20,20,19,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,19,0.06) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
              {/* Warm Shimmer Highlight Sweep */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            </div>
          </div>

          {/* Local High-Resolution Architectural Photograph */}
          <img
            ref={imgRef}
            src={asset.localPath}
            alt={title || asset.defaultAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgError(true);
              setImgLoaded(false);
            }}
            className={`w-full h-full object-cover object-center transition-all duration-700 ${
              isSkeletonVisible ? 'opacity-0 scale-[1.015]' : 'opacity-100 scale-100'
            }`}
          />

          {/* Subtle Architectural Gradient Scrim for Contrast & Depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1D3A]/35 via-transparent to-black/5"
          />
        </>
      ) : (
        <BlueprintSvgFallback plateKey={key} />
      )}
    </div>
  );
}

function BlueprintSvgFallback({ plateKey }: { plateKey: string }) {
  if (plateKey.includes('belsize')) {
    return (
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
        </defs>
        <rect width="1200" height="675" fill="url(#belsizeSky)" />
        <rect x="0" y="520" width="1200" height="155" fill="#23201C" />
        <line x1="0" y1="520" x2="1200" y2="520" stroke="#A39B8B" strokeWidth="1.5" strokeOpacity="0.5" />
        <rect x="90" y="95" width="380" height="425" fill="#3B2E28" stroke="#8C7A6B" strokeWidth="1.2" />
        <rect x="260" y="295" width="760" height="225" fill="#2A241F" stroke="#D9C3A3" strokeWidth="1.5" />
        <rect x="240" y="275" width="805" height="26" fill="#8C583A" stroke="#E8C99B" strokeWidth="1.2" />
        <rect x="290" y="312" width="215" height="206" fill="url(#warmInterior)" />
        <rect x="520" y="312" width="215" height="206" fill="url(#warmInterior)" />
        <rect x="750" y="312" width="235" height="206" fill="url(#warmInterior)" />
      </svg>
    );
  }

  if (plateKey.includes('debeauvoir') || plateKey.includes('de-beauvoir')) {
    return (
      <svg
        viewBox="0 0 1200 675"
        className="w-full h-full object-cover"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="1200" height="675" fill="#EFECE4" />
        <line
          x1="80"
          y1="490"
          x2="960"
          y2="95"
          stroke="#9E3B24"
          strokeWidth="1.5"
          strokeDasharray="8 6"
        />
        <polygon
          points="160,520 160,290 410,185 410,300 690,175 690,295 980,170 980,520"
          fill="#D8CFC0"
          stroke="#141413"
          strokeWidth="2"
        />
        <line x1="60" y1="520" x2="1140" y2="520" stroke="#141413" strokeWidth="2.5" />
        <rect x="60" y="520" width="1080" height="90" fill="#DFD9CD" />
      </svg>
    );
  }

  if (plateKey.includes('richmond') || plateKey.includes('fulham')) {
    return (
      <svg
        viewBox="0 0 1200 675"
        className="w-full h-full object-cover"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="1200" height="675" fill="#182234" />
        <polygon
          points="220,250 265,120 935,120 980,250"
          fill="#2B333E"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        <rect x="220" y="250" width="760" height="280" fill="#37332F" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1="80" y1="530" x2="1120" y2="530" stroke="#94A3B8" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1200 675"
      className="w-full h-full object-cover"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="1200" height="675" fill="#EDE9DF" />
      <rect x="150" y="65" width="540" height="465" fill="#DFD8CA" stroke="#141413" strokeWidth="1.5" />
      <rect x="310" y="305" width="740" height="225" fill="#F7F4EE" stroke="#141413" strokeWidth="2" />
      <line x1="70" y1="530" x2="1130" y2="530" stroke="#141413" strokeWidth="2.5" />
      <rect x="70" y="530" width="1060" height="145" fill="#E0D9CB" />
    </svg>
  );
}
