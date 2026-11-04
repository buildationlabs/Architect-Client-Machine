'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import type { ClientConfig, Project } from '../config/schema';
import { ArchitecturalPlate } from './architectural-plates';
import { withClientParam } from './site-shell';
import { RevealOnScroll } from './motion-primitives';
import { ArrowUpRight } from 'lucide-react';

export interface ProjectsGridProps {
  config: ClientConfig;
  projects: Project[];
  activeClientId: string;
}

export function ProjectsGrid({ config, projects, activeClientId }: ProjectsGridProps) {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedBorough, setSelectedBorough] = useState<string>('all');

  const types = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.type)));
    return ['all', ...unique];
  }, [projects]);

  const boroughs = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.borough)));
    return ['all', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((proj) => {
      const matchType = selectedType === 'all' || proj.type === selectedType;
      const matchBorough = selectedBorough === 'all' || proj.borough === selectedBorough;
      return matchType && matchBorough;
    });
  }, [projects, selectedType, selectedBorough]);

  return (
    <div className="space-y-10">
      {/* Interactive Filter Controls */}
      <RevealOnScroll>
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 rounded-2xl border bg-white shadow-2xs"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-2">
            <span className="block text-xs font-mono uppercase tracking-wider text-[#57554F]">
              Filter by Commission Type
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by project type">
              {types.map((t) => {
                const active = selectedType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedType(t)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-[#0F1D3A] text-white border-[#0F1D3A]'
                        : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                    }`}
                  >
                    {t === 'all' ? 'All Commissions' : t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-mono uppercase tracking-wider text-[#57554F]">
              Filter by London Borough
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by borough">
              {boroughs.map((b) => {
                const active = selectedBorough === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSelectedBorough(b)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-[#0F1D3A] text-white border-[#0F1D3A]'
                        : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                    }`}
                  >
                    {b === 'all' ? 'All Boroughs' : b}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#57554F]">
        <span className="font-mono tabular-nums">
          Showing {filtered.length} of {projects.length} completed works
        </span>
        {(selectedType !== 'all' || selectedBorough !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSelectedType('all');
              setSelectedBorough('all');
            }}
            className="underline underline-offset-4 hover:text-[#141413]"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Portfolio Grid */}
      {filtered.length === 0 ? (
        <div
          className="border rounded-2xl p-12 text-center space-y-4 bg-white"
          style={{ borderColor: config.brand.colors.border }}
        >
          <p className="font-serif text-2xl font-medium">No works match the current filter combination.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedType('all');
              setSelectedBorough('all');
            }}
            className="px-5 py-2.5 rounded-full text-xs font-medium bg-[#0F1D3A] text-white"
          >
            Show All Portfolio Works
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {filtered.map((project, index) => (
            <RevealOnScroll
              key={project.id}
              delay={index * 0.06}
              className={index === 0 && filtered.length > 2 ? 'md:col-span-2' : ''}
            >
              <article
                className="group border rounded-3xl overflow-hidden bg-white flex flex-col justify-between transition-all duration-300 hover:shadow-lg h-full"
                style={{ borderColor: config.brand.colors.border }}
              >
                <Link
                  href={withClientParam(`/projects/${project.slug}`, activeClientId)}
                  className="block overflow-hidden"
                >
                  <div className={index === 0 && filtered.length > 2 ? 'aspect-[21/9]' : 'aspect-[16/9]'}>
                    <ArchitecturalPlate
                      plate={project.heroImage.architecturalPlateSvg ?? project.slug}
                      title={project.heroImage.alt}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>

                <div className="p-6 md:p-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E3B24] font-mono tabular-nums">
                    <span>{project.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.size}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-[#141413]">
                      <Link
                        href={withClientParam(`/projects/${project.slug}`, activeClientId)}
                        className="hover:underline underline-offset-4"
                      >
                        {project.title}
                      </Link>
                    </h2>
                    <Link
                      href={withClientParam(`/projects/${project.slug}`, activeClientId)}
                      aria-label={`Read case study for ${project.title}`}
                      className="p-2.5 rounded-full border text-[#141413] hover:bg-[#9E3B24] hover:text-white hover:border-[#9E3B24] transition-colors shrink-0"
                      style={{ borderColor: config.brand.colors.border }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <p className="text-sm text-[#57554F] leading-relaxed max-w-3xl">
                    {project.summary}
                  </p>

                  <div
                    className="pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-xs text-[#141413]"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    <span className="font-semibold text-[#0F1D3A]">{project.quantifiedImpact}</span>
                    <span className="text-[#57554F]">{project.planningOutcome}</span>
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      )}
    </div>
  );
}
