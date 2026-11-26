'use client';

import React, { useState } from 'react';
import type { ProjectImageSchema } from '../config/schema';
import type { z } from 'zod';
import { ArchitecturalPlate } from './architectural-plates';
import { Maximize2, X } from 'lucide-react';

type ProjectImage = z.infer<typeof ProjectImageSchema>;

export function ProjectGalleryLightbox({
  images,
  borderColor,
}: {
  images: ProjectImage[];
  borderColor: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {images.map((img, idx) => (
          <figure
            key={idx}
            className="border bg-white overflow-hidden group"
            style={{ borderColor }}
          >
            <div
              className="relative aspect-[16/9] cursor-pointer"
              onClick={() => setActiveIndex(idx)}
            >
              <ArchitecturalPlate
                plate={
                  img.url?.startsWith('/images/')
                    ? img.url
                    : (img.architecturalPlateSvg ?? 'canonbury')
                }
                title={img.alt}
                className="w-full h-full"
              />
            </div>
            <figcaption
              className="px-5 py-3.5 text-xs text-[#57554F] border-t flex items-center justify-between gap-4"
              style={{ borderColor }}
            >
              <span>{img.caption}</span>
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect high-resolution architectural plate: ${img.caption}`}
                className="px-3 py-1.5 rounded-full bg-[#141413] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#2B2A28] transition-colors shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Inspect</span>
              </button>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activeIndex !== null && images[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={images[activeIndex].caption}
          className="fixed inset-0 z-50 bg-[#050505]/95 flex flex-col justify-between p-6 md:p-12 text-white"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-mono text-neutral-300">
              Plate {activeIndex + 1} of {images.length} · {images[activeIndex].caption}
            </p>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close plate viewer"
              className="px-3.5 py-1.5 border border-neutral-700 text-xs font-medium hover:bg-neutral-800 flex items-center gap-1.5"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-auto max-w-5xl w-full mx-auto aspect-[16/9] border border-neutral-800">
            <ArchitecturalPlate
              plate={
                images[activeIndex].url?.startsWith('/images/')
                  ? images[activeIndex].url
                  : (images[activeIndex].architecturalPlateSvg ?? 'canonbury')
              }
              title={images[activeIndex].alt}
              className="w-full h-full"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>{images[activeIndex].alt}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex - 1 + images.length) % images.length)}
                className="px-3 py-1 border border-neutral-700 hover:bg-neutral-800 text-white"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
                className="px-3 py-1 border border-neutral-700 hover:bg-neutral-800 text-white"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
