'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import type { ClientConfig, Project } from '../config/schema';
import { ArchitecturalPlate } from './architectural-plates';
import { withClientParam } from './site-shell';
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
      {/* Interactive Filter Controls (Segmented buttons per frontend-design Section 1.A) */}
      <div
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b"
        style={{ borderColor: config.brand.colors.border }}
      >
        <div className="space-y-2">
          <span className="block text-xs text-[#57554F]">Filter by Commission Type</span>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by project type">
            {types.map((t) => {
              const active = selectedType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedType(t)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#141413] text-white border-[#141413]'
                      : 'bg-white text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                  }`}
                >
                  {t === 'all' ? 'All Commissions' : t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs text-[#57554F]">Filter by London Borough</span>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by borough">
            {boroughs.map((b) => {
              const active = selectedBorough === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBorough(b)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#141413] text-white border-[#141413]'
                      : 'bg-white text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                  }`}
                >
                  {b === 'all' ? 'All Boroughs' : b}
                </button>
              );
            })}
          </div>
        </div>
      </div>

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
          className="border p-12 text-center space-y-4 bg-white"
          style={{ borderColor: config.brand.colors.border }}
        >
          <p className="font-serif text-2xl font-medium">No works match the current filter combination.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedType('all');
              setSelectedBorough('all');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#141413] text-white"
          >
            Show All Portfolio Works
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {filtered.map((project, index) => (
            <article
              key={project.id}
              className={`group border bg-white flex flex-col justify-between transition-colors ${
                index === 0 && filtered.length > 2 ? 'md:col-span-2' : ''
              }`}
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
                    className="w-full h-full transition-transform duration-300 group-hover:scale-[1.01]"
                  />
                </div>
              </Link>

              <div className="p-6 md:p-8 space-y-4">
                {/* Unboxed metadata with typographic separators (Zero-Pill Discipline) */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#57554F] font-mono tabular-nums">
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
                    className="p-2 border text-[#141413] hover:bg-[#F2EFE9] transition-colors shrink-0"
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
                  <span className="font-medium">{project.quantifiedImpact}</span>
                  <span className="text-[#57554F]">{project.planningOutcome}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
