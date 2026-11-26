'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import type { ClientConfig, Project } from '../config/schema';
import { ArchitecturalPlate } from './architectural-plates';
import { withClientParam } from './site-shell';
import { RevealOnScroll } from './motion-primitives';
import { ArrowUpRight, Filter, RotateCcw, Search, X } from 'lucide-react';
import {
  buildProjectFilterPills,
  deriveArchitecturalStyle,
  deriveBuildingType,
  filterProjectsByCriteria,
} from './project-filters';

export interface ProjectsGridProps {
  config: ClientConfig;
  projects: Project[];
  activeClientId: string;
  initialSearchQuery?: string;
}

export function ProjectsGrid({
  config,
  projects,
  activeClientId,
  initialSearchQuery = '',
}: ProjectsGridProps) {
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  const [selectedBuildingType, setSelectedBuildingType] = useState<string>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('all');
  const [selectedBorough, setSelectedBorough] = useState<string>('all');
  const [filterDropdownOpen, setFilterDropdownOpen] = useState<boolean>(false);
  const searchRef = useRef<HTMLTextAreaElement | null>(null);

  const { buildingTypes, architecturalStyles, boroughs } = useMemo(
    () => buildProjectFilterPills(projects),
    [projects]
  );

  const filtered = useMemo(
    () =>
      filterProjectsByCriteria(projects, {
        buildingType: selectedBuildingType,
        architecturalStyle: selectedStyle,
        borough: selectedBorough,
        searchQuery,
      }),
    [
      projects,
      selectedBuildingType,
      selectedStyle,
      selectedBorough,
      searchQuery,
    ]
  );

  // Auto-expand search vertically up to 3 lines when typing long queries
  useEffect(() => {
    const el = searchRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxThreeLines = 72; // ~3 lines height
    el.style.height = `${Math.min(el.scrollHeight, maxThreeLines)}px`;
  }, [searchQuery]);

  const activeFilterCount =
    (selectedBuildingType !== 'all' ? 1 : 0) +
    (selectedStyle !== 'all' ? 1 : 0) +
    (selectedBorough !== 'all' ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedBuildingType('all');
    setSelectedStyle('all');
    setSelectedBorough('all');
  };

  return (
    <div className="space-y-8" data-testid="projects-filterable-grid">
      {/* Compact Controls Row: Count on Left, Compact Search + Funnel Filter Dropdown on Right */}
      <RevealOnScroll direction="down" className="relative z-30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-[#57554F]">
            <span className="font-mono tabular-nums" data-testid="projects-results-count">
              Showing {filtered.length} of {projects.length} completed works
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                data-testid="reset-project-filters"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border bg-white text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
                style={{ borderColor: config.brand.colors.border }}
              >
                <RotateCcw className="w-3 h-3 text-[#9E3B24]" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right Controls: Compact Search Pill (Get A Quote sized, expands smoothly) + Small Funnel Icon */}
          <div className="flex items-start gap-2.5 ml-auto">
            <div
              className={`flex items-center gap-2 rounded-full border bg-[#FAF9F5] px-4 py-2 shadow-2xs focus-within:bg-white focus-within:border-[#1E3832] transition-all duration-300 ${
                searchQuery.trim().length > 0
                  ? 'w-72 sm:w-96 rounded-2xl'
                  : 'w-44 focus-within:w-72 sm:focus-within:w-80'
              }`}
              style={{ borderColor: config.brand.colors.border }}
            >
              <Search className="w-3.5 h-3.5 text-[#1E3832] shrink-0" />
              <textarea
                ref={searchRef}
                id="projects-search-input"
                data-testid="projects-search-input"
                rows={1}
                aria-label="Search architectural projects by title or borough"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.preventDefault();
                }}
                placeholder="Search projects..."
                className="w-full resize-none overflow-hidden bg-transparent text-xs text-[#141413] placeholder:text-[#57554F] focus:outline-none leading-5 py-0.5"
              />
              {searchQuery.trim().length > 0 && (
                <button
                  type="button"
                  data-testid="projects-search-clear-btn"
                  aria-label="Clear project search"
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 rounded-full text-[#57554F] hover:text-[#141413] hover:bg-black/5 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Compact Funnel Filter Trigger */}
            <button
              type="button"
              data-testid="toggle-project-filters"
              aria-expanded={filterDropdownOpen}
              aria-label="Filter projects by style, building type, or borough"
              onClick={() => setFilterDropdownOpen((prev) => !prev)}
              className={`relative h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-2xs ${
                filterDropdownOpen || activeFilterCount > 0
                  ? 'bg-[#1E3832] text-white border-[#1E3832]'
                  : 'bg-white text-[#141413] border-[#EBE8E1] hover:border-[#1E3832]'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filter</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#E2A03F] text-[#141413] text-[10px] font-mono font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Filter Dropdown Drawer (Hidden by default so page stays spacious) */}
        {filterDropdownOpen && (
          <div
            className="rounded-3xl border bg-white p-6 shadow-xl space-y-5 animate-in fade-in"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: config.brand.colors.border }}>
              <span className="text-xs font-mono uppercase tracking-wider text-[#141413] font-semibold">
                Filter Portfolio Works
              </span>
              <button
                type="button"
                onClick={() => setFilterDropdownOpen(false)}
                className="p-1 rounded-full text-[#57554F] hover:text-[#141413] hover:bg-[#FAF9F5] cursor-pointer"
                aria-label="Close filter dropdown"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter 1: Architectural Style */}
            <div className="space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#57554F]">
                Architectural Style
              </span>
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by architectural style"
              >
                {architecturalStyles.map((pill) => {
                  const active = selectedStyle === pill.value;
                  return (
                    <button
                      key={pill.value}
                      type="button"
                      aria-pressed={active}
                      data-testid={`filter-style-${pill.value}`}
                      onClick={() => setSelectedStyle(pill.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 border cursor-pointer inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#1E3832] text-white border-[#1E3832]'
                          : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span className={`font-mono text-[10px] ${active ? 'text-[#E2A03F]' : 'text-[#8C887F]'}`}>
                        {pill.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter 2: Building & Commission Type */}
            <div className="pt-3 border-t space-y-2" style={{ borderColor: config.brand.colors.border }}>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#57554F]">
                Building &amp; Commission Type
              </span>
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by building type"
              >
                {buildingTypes.map((pill) => {
                  const active = selectedBuildingType === pill.value;
                  return (
                    <button
                      key={pill.value}
                      type="button"
                      aria-pressed={active}
                      data-testid={`filter-type-${pill.value}`}
                      onClick={() => setSelectedBuildingType(pill.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 border cursor-pointer inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#1E3832] text-white border-[#1E3832]'
                          : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span className={`font-mono text-[10px] ${active ? 'text-[#E2A03F]' : 'text-[#8C887F]'}`}>
                        {pill.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter 3: London Borough */}
            <div className="pt-3 border-t space-y-2" style={{ borderColor: config.brand.colors.border }}>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#57554F]">
                London Borough
              </span>
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by borough"
              >
                {boroughs.map((pill) => {
                  const active = selectedBorough === pill.value;
                  return (
                    <button
                      key={pill.value}
                      type="button"
                      aria-pressed={active}
                      data-testid={`filter-borough-${pill.value}`}
                      onClick={() => setSelectedBorough(pill.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 border cursor-pointer inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#9E3B24] text-white border-[#9E3B24]'
                          : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span className={`font-mono text-[10px] ${active ? 'text-white/90' : 'text-[#8C887F]'}`}>
                        {pill.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </RevealOnScroll>

      {/* Portfolio Archive — Every Project Presented in Full-Width Canonbury Showcase Format */}
      {filtered.length === 0 ? (
        <div
          className="border rounded-[28px] p-12 text-center space-y-4 bg-white"
          style={{ borderColor: config.brand.colors.border }}
        >
          <p className="font-serif text-2xl font-semibold text-[#141413]">
            No works match the current filter combination.
          </p>
          <p className="text-sm text-[#57554F] max-w-md mx-auto">
            Try clearing one of the selected filters or resetting your search to view all completed projects.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#141413] text-white hover:bg-[#2B2A28] transition-colors cursor-pointer"
          >
            Show All Portfolio Works
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {filtered.map((project, index) => {
            const architecturalStyle = deriveArchitecturalStyle(project);
            const buildingType = deriveBuildingType(project);

            return (
              <RevealOnScroll
                key={project.id}
                delay={index * 0.05}
                direction="down"
              >
                <article
                  data-testid={`project-card-${project.slug}`}
                  className="group border rounded-[28px] overflow-hidden bg-white flex flex-col justify-between transition-all duration-300 hover:shadow-lg"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <Link
                    href={withClientParam(`/projects/${project.slug}`, activeClientId)}
                    className="block overflow-hidden"
                  >
                    <div className="aspect-[21/9]">
                      <ArchitecturalPlate
                        plate={project.heroImage.architecturalPlateSvg ?? project.slug}
                        title={project.heroImage.alt}
                        className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>

                  <div className="p-6 md:p-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E3B24] font-mono tabular-nums">
                      <span>{architecturalStyle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{buildingType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.location}</span>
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
                        className="p-2.5 rounded-full border text-[#141413] hover:bg-[#1E3832] hover:text-white hover:border-[#1E3832] transition-colors shrink-0"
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
                      <span className="font-semibold text-[#0F1D3A]">
                        {project.quantifiedImpact}
                      </span>
                      <span className="text-[#57554F]">{project.planningOutcome}</span>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      )}
    </div>
  );
}
