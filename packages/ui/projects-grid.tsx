'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import type { ClientConfig, Project } from '../config/schema';
import { ArchitecturalPlate } from './architectural-plates';
import { withClientParam } from './site-shell';
import { RevealOnScroll } from './motion-primitives';
import { ArrowUpRight, RotateCcw, Search, X } from 'lucide-react';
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

  const hasActiveFilters =
    selectedBuildingType !== 'all' ||
    selectedStyle !== 'all' ||
    selectedBorough !== 'all' ||
    searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedBuildingType('all');
    setSelectedStyle('all');
    setSelectedBorough('all');
  };

  return (
    <div className="space-y-10" data-testid="projects-filterable-grid">
      {/* Interactive Clickable Filter Pills & Real-Time Search Panel */}
      <RevealOnScroll>
        <div
          className="rounded-[28px] border bg-white p-6 sm:p-8 shadow-2xs space-y-6"
          style={{ borderColor: config.brand.colors.border }}
        >
          {/* Real-Time Search Input (Filter by Project Title or London Borough) */}
          <div className="space-y-2">
            <label
              htmlFor="projects-search-input"
              className="block text-xs font-mono uppercase tracking-wider text-[#57554F]"
            >
              Search by Project Title or Borough
            </label>
            <div
              className="flex items-center gap-3 rounded-full border bg-[#FAF9F5] px-4 py-3 shadow-2xs focus-within:bg-white focus-within:border-[#141413] transition-colors"
              style={{ borderColor: config.brand.colors.border }}
            >
              <Search className="w-4 h-4 text-[#9E3B24] shrink-0" />
              <input
                id="projects-search-input"
                data-testid="projects-search-input"
                type="search"
                aria-label="Search architectural projects by title or borough"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by project title or London borough (e.g. Canonbury, Islington, Hampstead, Richmond)..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#141413] placeholder:text-[#8C887F] focus:outline-none"
              />
              {searchQuery.trim().length > 0 && (
                <button
                  type="button"
                  data-testid="projects-search-clear-btn"
                  aria-label="Clear project search"
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-full text-[#57554F] hover:text-[#141413] hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Row 1: Filter by Architectural Style */}
          <div
            className="pt-5 border-t space-y-2.5"
            style={{ borderColor: config.brand.colors.border }}
          >
            <span className="block text-xs font-mono uppercase tracking-wider text-[#57554F]">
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
                    className={`px-4 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 border cursor-pointer inline-flex items-center gap-2 ${
                      active
                        ? 'bg-[#141413] text-white border-[#141413] shadow-2xs'
                        : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] hover:bg-[#F2EFE9] border-[#E2DDD4]'
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-black/[0.06] text-[#57554F]'
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Filter by Building Type */}
          <div
            className="pt-5 border-t space-y-2.5"
            style={{ borderColor: config.brand.colors.border }}
          >
            <span className="block text-xs font-mono uppercase tracking-wider text-[#57554F]">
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
                    className={`px-4 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 border cursor-pointer inline-flex items-center gap-2 ${
                      active
                        ? 'bg-[#0F1D3A] text-white border-[#0F1D3A] shadow-2xs'
                        : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] hover:bg-[#F2EFE9] border-[#E2DDD4]'
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-black/[0.06] text-[#57554F]'
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Filter by London Borough */}
          <div
            className="pt-5 border-t space-y-2.5"
            style={{ borderColor: config.brand.colors.border }}
          >
            <span className="block text-xs font-mono uppercase tracking-wider text-[#57554F]">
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
                    className={`px-4 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 border cursor-pointer inline-flex items-center gap-2 ${
                      active
                        ? 'bg-[#9E3B24] text-white border-[#9E3B24] shadow-2xs'
                        : 'bg-[#FAF9F5] text-[#57554F] hover:text-[#141413] hover:bg-[#F2EFE9] border-[#E2DDD4]'
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-black/[0.06] text-[#57554F]'
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* Results Count & Active Filter Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#57554F]">
        <span className="font-mono tabular-nums" data-testid="projects-results-count">
          Showing {filtered.length} of {projects.length} completed works
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            data-testid="reset-project-filters"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border bg-white text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
            style={{ borderColor: config.brand.colors.border }}
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#9E3B24]" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Portfolio Grid */}
      {filtered.length === 0 ? (
        <div
          className="border rounded-[28px] p-12 text-center space-y-4 bg-white"
          style={{ borderColor: config.brand.colors.border }}
        >
          <p className="font-serif text-2xl font-semibold text-[#141413]">
            No works match the current filter combination.
          </p>
          <p className="text-sm text-[#57554F] max-w-md mx-auto">
            Try clearing one of the selected Architectural Style, Building Type, or Borough filter pills to view more commissions.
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {filtered.map((project, index) => {
            const architecturalStyle = deriveArchitecturalStyle(project);
            const buildingType = deriveBuildingType(project);

            return (
              <RevealOnScroll
                key={project.id}
                delay={index * 0.06}
                className={index === 0 && filtered.length > 2 ? 'md:col-span-2' : ''}
              >
                <article
                  data-testid={`project-card-${project.slug}`}
                  className="group border rounded-[28px] overflow-hidden bg-white flex flex-col justify-between transition-all duration-300 hover:shadow-lg h-full"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <Link
                    href={withClientParam(`/projects/${project.slug}`, activeClientId)}
                    className="block overflow-hidden"
                  >
                    <div
                      className={
                        index === 0 && filtered.length > 2
                          ? 'aspect-[21/9]'
                          : 'aspect-[16/9]'
                      }
                    >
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
