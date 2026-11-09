import type { Project } from '../config/schema';

export interface FilterPillOption {
  value: string;
  label: string;
  count: number;
}

export interface ProjectFilterCriteria {
  buildingType?: string;
  architecturalStyle?: string;
  borough?: string;
  searchQuery?: string;
}

/**
 * Derives a human-readable Architectural Style category from a project's
 * architectural brief, approach, heritage designation, and type.
 */
export function deriveArchitecturalStyle(project: Project): string {
  const combinedText = [
    project.title,
    project.type,
    project.summary,
    project.approach,
    ...project.keyFacts.map((f) => `${f.label} ${f.value}`),
  ]
    .join(' ')
    .toLowerCase();

  if (
    combinedText.includes('regency') ||
    combinedText.includes('queen anne') ||
    combinedText.includes('orangerie') ||
    combinedText.includes('grade ii') ||
    project.type.toLowerCase().includes('heritage')
  ) {
    return 'Georgian & Regency Heritage';
  }

  if (
    combinedText.includes('timber') ||
    combinedText.includes('douglas fir') ||
    combinedText.includes('diagrid') ||
    combinedText.includes('cantilevered')
  ) {
    return 'Contemporary Timber & Brick';
  }

  if (
    combinedText.includes('mews') ||
    combinedText.includes('infill') ||
    combinedText.includes('sawtooth') ||
    project.type.toLowerCase().includes('new-build')
  ) {
    return 'Modernist Courtyard Mews';
  }

  if (combinedText.includes('mansard') || combinedText.includes('loft')) {
    return 'Mansard & Roof Architecture';
  }

  return 'Contemporary Residential';
}

/**
 * Returns the canonical Building Type / Commission Category for a project.
 */
export function deriveBuildingType(project: Project): string {
  return project.type.trim();
}

/**
 * Builds clickable filter pill options (including 'all' + per-category counts)
 * for Building Types, Architectural Styles, and London Boroughs.
 */
export function buildProjectFilterPills(projects: Project[]): {
  buildingTypes: FilterPillOption[];
  architecturalStyles: FilterPillOption[];
  boroughs: FilterPillOption[];
} {
  const typeCounts = new Map<string, number>();
  const styleCounts = new Map<string, number>();
  const boroughCounts = new Map<string, number>();

  for (const project of projects) {
    const bType = deriveBuildingType(project);
    typeCounts.set(bType, (typeCounts.get(bType) ?? 0) + 1);

    const style = deriveArchitecturalStyle(project);
    styleCounts.set(style, (styleCounts.get(style) ?? 0) + 1);

    const borough = project.borough.trim();
    boroughCounts.set(borough, (boroughCounts.get(borough) ?? 0) + 1);
  }

  const buildingTypes: FilterPillOption[] = [
    { value: 'all', label: 'All Building Types', count: projects.length },
    ...Array.from(typeCounts.entries()).map(([value, count]) => ({
      value,
      label: value,
      count,
    })),
  ];

  const architecturalStyles: FilterPillOption[] = [
    { value: 'all', label: 'All Architectural Styles', count: projects.length },
    ...Array.from(styleCounts.entries()).map(([value, count]) => ({
      value,
      label: value,
      count,
    })),
  ];

  const boroughs: FilterPillOption[] = [
    { value: 'all', label: 'All Boroughs', count: projects.length },
    ...Array.from(boroughCounts.entries()).map(([value, count]) => ({
      value,
      label: value,
      count,
    })),
  ];

  return {
    buildingTypes,
    architecturalStyles,
    boroughs,
  };
}

/**
 * Filters a list of projects by Building Type, Architectural Style, Borough, and real-time search query (matching title or borough).
 */
export function filterProjectsByCriteria(
  projects: Project[],
  criteria: ProjectFilterCriteria
): Project[] {
  const activeType = criteria.buildingType ?? 'all';
  const activeStyle = criteria.architecturalStyle ?? 'all';
  const activeBorough = criteria.borough ?? 'all';
  const normalizedQuery = (criteria.searchQuery ?? '').trim().toLowerCase();

  return projects.filter((project) => {
    const matchType =
      activeType === 'all' || deriveBuildingType(project) === activeType;
    const matchStyle =
      activeStyle === 'all' ||
      deriveArchitecturalStyle(project) === activeStyle;
    const matchBorough =
      activeBorough === 'all' || project.borough === activeBorough;

    const matchSearch =
      !normalizedQuery ||
      project.title.toLowerCase().includes(normalizedQuery) ||
      project.borough.toLowerCase().includes(normalizedQuery) ||
      project.location.toLowerCase().includes(normalizedQuery);

    return matchType && matchStyle && matchBorough && matchSearch;
  });
}
