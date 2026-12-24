import type { Opportunity } from './schemas';

const STRICT_ARCH_CPV_PREFIXES = ['712', '714'];

const NON_BUILDING_CPV_PREFIXES = [
  '48',
  '72',
  '73',
  '80',
  '85',
  '50',
  '60',
  '90',
  '15',
  '37',
  '39',
  '14',
];

const EXCLUDED_DOMAIN_NOISE_RE =
  /\b(?:digital\s+forensics|mobile\s+device(?:\s+repair)?|mobile\s+developer|(?:software|solution|solutions|cloud|enterprise|data|network|security|it|system|systems|platform|devops|technical|digital|reference|information|ict)\s+architect(?:s|ure)?|cyber(?:\s*security)?|broadband|gigabit|software\s+licen[cs]e|saas\s+platform|management\s+software|microsoft\s+fabric|data\s+platform|curriculum\s+management|naval\s+architect(?:s|ure)?|travel\s+masterplan|highway(?:s)?|street\s*light(?:ing|s)?|vehicle\s+charg(?:ing|er|ers)|electric\s+mobility|bus\s+shelter(?:s)?|tree\s+fell(?:ing)?|tree\s+works?|tree\s+surgery|arboricultur\w*|picus|woodland|landscape\s+maintenance|grass\s+cutting|grounds\s+maintenance|weed\s+control|vegetation\s+management|gritting|winter\s+maintenance|cleaning|equine|skatepark|play\s+area|pest\s+control|(?:hard\s+)?facilities\s+management|bereavement\s+services?|nature\s+investment|outline\s+business\s+plan|ad-hoc\s+central\s+surveys?|gas\s+servic(?:e|ing)|boiler|heating\s+installation|electrical\s+rewir(?:e|ing)|water\s+consultancy|energy\s+efficiency\s+advice|financial\s+assistance|neet\s+model|salivary|saliva|clinical\s+trial|medical\s+survey|patient\s+survey|pathology\s+testing|school\s+meals?|catering\s+services?|fleet\s+vehicles?|refuse\s+collection|waste\s+collection|security\s+guarding|laundry\s+services?)\b/i;

export const EXPLICIT_ARCHITECTURAL_PHRASE_RE =
  /\b(?:architect|architects|architectural|architecture|riba|architect-led|multi-?disciplinary\s+design\s+team|listed\s+building|conservation\s+area|heritage\s+restoration|new\s+housing\s+units?|planning\s+consultancy)\b/i;

const EXPLICIT_ARCHITECT_DESIGN_SCOPE_RE =
  /\b(?:architect|architects|architectural|architecture|riba|architect-led|multi-?disciplinary\s+design\s+team|planning\s+consultancy)\b/i;

const BUILDING_TYPOLOGY_RE = /\b(?:building|buildings|school|schools|housing|civic)\b/i;
const BUILDING_INTERVENTION_RE =
  /\b(?:refurbishment|refurbishments|extension|extensions|feasibility|design\s+and\s+build|design\s*&\s*build)\b/i;

/**
 * Strict architectural & planning CPV check: accepts ONLY 712* (architectural/design services)
 * and 714* (urban planning & landscape architecture). Rejects catch-all 71000000, 713* water/testing,
 * and 719* forensics/other.
 */
export function isStrictArchitecturalCpv(codes?: string[]): boolean {
  if (!Array.isArray(codes)) return false;
  return codes.some((code) => {
    const clean = String(code || '').trim();
    return STRICT_ARCH_CPV_PREFIXES.some((prefix) => clean.startsWith(prefix));
  });
}

export function isArchitecturalCpv(codes?: string[]): boolean {
  return isStrictArchitecturalCpv(codes);
}

export function hasCandidateBuildingOrArchCpv(codes: string[]): boolean {
  return codes.some((code) => {
    const clean = String(code || '').trim();
    return (
      STRICT_ARCH_CPV_PREFIXES.some((prefix) => clean.startsWith(prefix)) ||
      clean.startsWith('45') ||
      clean === '71000000'
    );
  });
}

function hasNonBuildingSectorOnlyCpv(codes: string[]): boolean {
  if (!Array.isArray(codes) || codes.length === 0) return false;
  if (hasCandidateBuildingOrArchCpv(codes)) return false;
  return codes.some((code) => {
    const clean = String(code || '').trim();
    return NON_BUILDING_CPV_PREFIXES.some((prefix) => clean.startsWith(prefix));
  });
}

/**
 * Distinguishes pure Architect & Planning Design commissions (strict 712* / 714* CPV
 * or explicit architect / RIBA / ARB / planning consultancy notices) from broader
 * All Building & Construction refurbishment / new-build notices.
 */
export function isArchitectAndDesignScope(
  op: Pick<Opportunity, 'title' | 'summary' | 'cpvCodes'>
): boolean {
  if (isStrictArchitecturalCpv(op.cpvCodes)) return true;
  const combined = `${op.title || ''} ${op.summary || ''}`;
  return EXPLICIT_ARCHITECT_DESIGN_SCOPE_RE.test(combined) || /\bARB\b/.test(combined);
}

/**
 * Strict 2-Part Architectural Relevance Gate:
 *   Part 1 (Domain Exclusion): Rejects IT/software/forensics, transport/marine, grounds/trees/cleaning,
 *     and generic MEP/advice lines even if tagged with generic CPV 71000000 / 71900000 / 45*.
 *   Part 2 (Positive Intent): Must match EITHER strict 712* / 714* architectural CPV OR explicit
 *     building/architectural phrases (architect, RIBA, listed building, school refurbishment, etc.).
 */
export function isRelevantArchitecturalOpportunity(
  title: string,
  summary: string,
  cpvCodes: string[]
): boolean {
  const combined = `${title || ''} ${summary || ''}`;

  if (EXCLUDED_DOMAIN_NOISE_RE.test(combined)) {
    return false;
  }

  if (hasNonBuildingSectorOnlyCpv(cpvCodes)) {
    return false;
  }

  if (isStrictArchitecturalCpv(cpvCodes)) {
    return true;
  }

  if (EXPLICIT_ARCHITECTURAL_PHRASE_RE.test(combined) || /\bARB\b/.test(combined)) {
    return true;
  }

  if (BUILDING_TYPOLOGY_RE.test(combined) && BUILDING_INTERVENTION_RE.test(combined)) {
    return true;
  }

  return false;
}

export type PlanningWorkType = 'extensions' | 'loft_roof' | 'new_build' | 'heritage';

const PLANNING_NOISE_EXCLUSION_RE =
  /\b(?:submission\s+of\s+details|details\s+pursuant|discharge\s+of\s+condition|approval\s+of\s+details(?:\s+reserved\s+by\s+condition)?|non-?material\s+amendment|non\s+material\s+amendment|tree\s+preservation|t\.?p\.?o\.?|crown\s+reduction|crown\s+thinning|crown\s+lift(?:ing)?|pollard(?:ing)?|tree\s+felling|fell\s+(?:x\s*)?\d*\s*trees?|prune|pruning|deadwood|arboricultur\w*|telecommunications?|telecoms|monopole|5g\b|base\s+station|antenna(?:s)?|advertisement\s+consent|illuminated\s+(?:fascia|sign|signs|display)|fascia\s+sign|hanging\s+sign|dropped\s+kerb|vehicular\s+crossover|highway\s+works|satellite\s+dish)\b/i;

const PLANNING_ARCHITECTURAL_INTENT_RE =
  /\b(?:extension|extensions|loft\s+conversion|mansard|dormer|rooflights?|roof\s+alteration|roof\s+extension|refurbishment|remodel(?:l?ing)?|alteration(?:s)?\s+to\s+(?:the\s+)?(?:property|dwelling|house|building|facade|elevation|frontage|fenestration|shopfront)|external\s+alterations?|internal\s+alterations?|new\s+(?:build|dwelling|dwellings|house|houses|residential|flat|flats|apartments?)|erection\s+of|construction\s+of|demolition\s+and\s+(?:erection|rebuilding|construction)|change\s+of\s+use|sub-?division|listed\s+building|conservation\s+area|basement|outbuilding|garden\s+(?:room|studio|pavilion)|porch|bay\s+window|infill|garage\s+conversion|habitable\s+room|hip\s+to\s+gable|residential\s+(?:dwelling|dwellings|unit|units|development)|storey|storeys|single\s+storey|two\s+storey|double\s+storey|wrap-?around)\b/i;

/**
 * Ensures London Planning Datahub submissions are 100% genuine architectural & building work
 * suitable for RIBA / ARB / CIOB professionals — filtering out tree works (TPOs), telecom masts,
 * signage/ads, dropped kerbs, and routine condition-discharge paperwork.
 */
export function isGenuineArchitecturalPlanningNotice(
  description: string,
  applicationType?: string | null,
  applicationTypeFull?: string | null
): boolean {
  const combined = `${description || ''} ${applicationType || ''} ${applicationTypeFull || ''}`;

  if (PLANNING_NOISE_EXCLUSION_RE.test(combined)) {
    return false;
  }

  return PLANNING_ARCHITECTURAL_INTENT_RE.test(description || '');
}

/**
 * Classifies a genuine London planning submission into an architectural discipline category
 * for clean UI filtering.
 */
export function classifyPlanningWorkType(description: string): PlanningWorkType {
  const text = description || '';
  if (/\b(?:listed\s+building|grade\s+i+\b|conservation\s+area|heritage)\b/i.test(text)) {
    return 'heritage';
  }
  if (/\b(?:loft\s+conversion|mansard|dormer|hip\s+to\s+gable|roof\s+extension|roof\s+enlargement|rooflights?)\b/i.test(text)) {
    return 'loft_roof';
  }
  if (
    /\b(?:new\s+(?:build|dwelling|dwellings|house|houses|flat|flats)|erection\s+of\s+(?:a\s+|one\s+|two\s+|three\s+|\d+\s+)|demolition\s+and\s+(?:erection|rebuilding|construction)|change\s+of\s+use|sub-?division|c3\b)\b/i.test(
      text
    )
  ) {
    return 'new_build';
  }
  return 'extensions';
}
