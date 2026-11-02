import type { ClientConfig } from '../../config/schema';
import type {
  LeadSubmission,
  ValidationResult,
  Enrichment,
  ScoreSignal,
  Opportunity,
} from '../core/schemas';

export interface LeadScoringContext {
  submission: LeadSubmission;
  config: ClientConfig;
  validations: ValidationResult[];
  enrichments: Enrichment[];
  isDuplicateWithin30Days?: boolean;
  guardPassed?: boolean;
}

export interface LeadScoringResult {
  score: number;
  qualified: boolean;
  qualificationReason: string;
  spamFlagged: boolean;
  duplicateFlagged: boolean;
  supplierOrJobSeekerFlagged: boolean;
  breakdown: ScoreSignal[];
}

const SUPPLIER_OR_RECRUITMENT_KEYWORDS = [
  'cv attached',
  'seeking architectural assistant role',
  'part 1 architectural assistant',
  'part 2 architectural assistant',
  'seo services',
  'lead generation agency',
  'wholesale porcelain tiles',
  'offshore cad drafting',
  'backlink exchange',
];

/**
 * Deterministic Lead Qualification & Scoring Engine (PRD Section 6.3 & 19.2)
 */
export function scoreLead(ctx: LeadScoringContext): LeadScoringResult {
  const { submission, config, validations, enrichments } = ctx;
  const weights = config.enquiryForm.qualification.weights;
  const threshold = config.enquiryForm.qualification.threshold;

  const breakdown: ScoreSignal[] = [];

  // 1. Budget in target range (default weight: 25)
  const budgetOpt = config.enquiryForm.budgetRanges.find(
    (b) => b.value === submission.budgetRange
  );
  const budgetMatched = Boolean(budgetOpt?.targetMatch);
  breakdown.push({
    key: 'budgetInTargetRange',
    label: 'Budget in target range',
    awarded: budgetMatched ? weights.budgetInTargetRange : 0,
    maxPossible: weights.budgetInTargetRange,
    matched: budgetMatched,
    detail: budgetOpt
      ? `${budgetOpt.label} (${budgetMatched ? 'Within target bracket' : 'Below minimum project bracket'})`
      : 'Unrecognised budget option',
  });

  // 2. Location inside service area (default weight: 20)
  const cleanPostcode = submission.postcode.toUpperCase().trim();
  const matchesPostcodePrefix = config.contact.servicePostcodes.some((prefix) => {
    const p = prefix.toUpperCase();
    return (
      cleanPostcode === p ||
      cleanPostcode.startsWith(`${p} `) ||
      (cleanPostcode.startsWith(p) && /^\d/.test(cleanPostcode.slice(p.length)))
    );
  });
  const matchesBoroughName = config.contact.serviceAreas.some((area) =>
    cleanPostcode.includes(area.toUpperCase())
  );
  const locationMatched = matchesPostcodePrefix || matchesBoroughName;
  breakdown.push({
    key: 'locationInsideServiceArea',
    label: 'Location inside service area',
    awarded: locationMatched ? weights.locationInsideServiceArea : 0,
    maxPossible: weights.locationInsideServiceArea,
    matched: locationMatched,
    detail: locationMatched
      ? `${submission.postcode} is inside active London service postcodes`
      : `${submission.postcode} is outside primary service catchment`,
  });

  // 3. Timeline within 12 months (default weight: 15)
  const timelineOpt = config.enquiryForm.timelines.find(
    (t) => t.value === submission.timeline
  );
  const timelineMatched = Boolean(timelineOpt?.targetMatch);
  breakdown.push({
    key: 'timelineWithin12Months',
    label: 'Timeline within 12 months',
    awarded: timelineMatched ? weights.timelineWithin12Months : 0,
    maxPossible: weights.timelineWithin12Months,
    matched: timelineMatched,
    detail: timelineOpt ? timelineOpt.label : submission.timeline,
  });

  // 4. Planning status known or progressing (default weight: 10)
  const planningOpt = config.enquiryForm.planningStatuses.find(
    (p) => p.value === submission.planningStatus
  );
  const planningMatched = Boolean(planningOpt?.targetMatch);
  breakdown.push({
    key: 'planningStatusKnownOrProgressing',
    label: 'Planning status known or progressing',
    awarded: planningMatched ? weights.planningStatusKnownOrProgressing : 0,
    maxPossible: weights.planningStatusKnownOrProgressing,
    matched: planningMatched,
    detail: planningOpt ? planningOpt.label : submission.planningStatus,
  });

  // 5. Project type matches services (default weight: 15)
  const projectOpt = config.enquiryForm.projectTypes.find(
    (pt) => pt.value === submission.projectType
  );
  const projectMatched = Boolean(projectOpt?.targetMatch);
  breakdown.push({
    key: 'projectTypeMatchesServices',
    label: 'Project type matches services',
    awarded: projectMatched ? weights.projectTypeMatchesServices : 0,
    maxPossible: weights.projectTypeMatchesServices,
    matched: projectMatched,
    detail: projectOpt ? projectOpt.label : submission.projectType,
  });

  // 6. Complete contact details and valid phone (default weight: 10)
  const phoneValidation = validations.find((v) => v.field === 'phone');
  const emailValidation = validations.find((v) => v.field === 'email');
  const hasCompleteContact =
    submission.name.trim().length >= 2 &&
    submission.email.includes('@') &&
    (phoneValidation ? phoneValidation.status === 'valid' : submission.phone.trim().length >= 10);

  breakdown.push({
    key: 'completeContactAndValidPhone',
    label: 'Complete contact details and valid phone',
    awarded: hasCompleteContact ? weights.completeContactAndValidPhone : 0,
    maxPossible: weights.completeContactAndValidPhone,
    matched: hasCompleteContact,
    detail: hasCompleteContact
      ? 'Full name, email, and valid UK telephone verified'
      : 'Incomplete contact or invalid telephone format',
  });

  // 7. Detailed description over 20 words (default weight: 5)
  const wordCount = submission.description
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const detailedMatched = wordCount >= 20;
  breakdown.push({
    key: 'detailedDescriptionOver20Words',
    label: 'Detailed description (20+ words)',
    awarded: detailedMatched ? weights.detailedDescriptionOver20Words : 0,
    maxPossible: weights.detailedDescriptionOver20Words,
    matched: detailedMatched,
    detail: `${wordCount} words provided in brief`,
  });

  // ==========================================================================
  // Section 19.2 Enrichment Bonus Signals
  // ==========================================================================
  const bothValidated =
    emailValidation?.status === 'valid' && phoneValidation?.status === 'valid';
  breakdown.push({
    key: 'bonusEmailAndPhoneValidated',
    label: 'Enrichment: Email & phone both validated',
    awarded: bothValidated ? weights.bonusEmailAndPhoneValidated : 0,
    maxPossible: weights.bonusEmailAndPhoneValidated,
    matched: bothValidated,
    detail: bothValidated
      ? 'Both email & UK telephone passed live validator checks'
      : 'Pending or partial validator confirmation',
  });

  const heritageEnrichment = enrichments.find(
    (e) => e.provider === 'planning.constraints'
  );
  const inConservationOrListed = Boolean(
    heritageEnrichment?.value?.conservationArea === true
  );
  breakdown.push({
    key: 'bonusConservationOrListed',
    label: 'Enrichment: Conservation area or listed setting',
    awarded: inConservationOrListed ? weights.bonusConservationOrListed : 0,
    maxPossible: weights.bonusConservationOrListed,
    matched: inConservationOrListed,
    detail: inConservationOrListed
      ? 'Site sits inside a designated Conservation Area / Grade II setting'
      : 'Standard non-conservation planning zone',
  });

  const priceEnrichment = enrichments.find(
    (e) => e.provider === 'property.landregistry'
  );
  const priceSupportsBudget = Boolean(
    priceEnrichment?.value?.supportsHighCapexRefurbishment === true && budgetMatched
  );
  breakdown.push({
    key: 'bonusLocalPriceSupportsBudget',
    label: 'Enrichment: Local sold prices support stated budget',
    awarded: priceSupportsBudget ? weights.bonusLocalPriceSupportsBudget : 0,
    maxPossible: weights.bonusLocalPriceSupportsBudget,
    matched: priceSupportsBudget,
    detail: priceSupportsBudget
      ? `HM Land Registry median supports stated investment bracket`
      : 'No local price uplift bonus applied',
  });

  const companyEnrichment = enrichments.find(
    (e) => e.provider === 'company.companieshouse'
  );
  const activeCompany = companyEnrichment?.value?.companyStatus === 'Active';
  breakdown.push({
    key: 'bonusActiveRegisteredCompany',
    label: 'Enrichment: Active registered company (developer/commercial)',
    awarded: activeCompany ? weights.bonusActiveRegisteredCompany : 0,
    maxPossible: weights.bonusActiveRegisteredCompany,
    matched: activeCompany,
    detail: activeCompany
      ? `Active UK company verified (${String(companyEnrichment?.value?.companyName)})`
      : 'Private residential homeowner enquiry',
  });

  const rawScore = breakdown.reduce((sum, item) => sum + item.awarded, 0);
  const clampedScore = Math.max(0, Math.min(100, rawScore));

  // Disqualification flags (Section 6.3 & 19.2)
  const disposableOrInvalidEmail = emailValidation?.status === 'invalid';
  const honeypotFilled = Boolean(submission.honeypot && submission.honeypot.trim().length > 0);
  const guardFailed = ctx.guardPassed === false;
  const spamFlagged = disposableOrInvalidEmail || honeypotFilled || guardFailed;

  const duplicateFlagged = Boolean(ctx.isDuplicateWithin30Days);

  const lowerDesc = submission.description.toLowerCase();
  const supplierOrJobSeekerFlagged = SUPPLIER_OR_RECRUITMENT_KEYWORDS.some((kw) =>
    lowerDesc.includes(kw)
  );

  const qualified =
    clampedScore >= threshold &&
    !spamFlagged &&
    !duplicateFlagged &&
    !supplierOrJobSeekerFlagged;

  let qualificationReason = `Score ${clampedScore}/100 meets ${threshold}+ threshold and passes all verification checks.`;
  if (spamFlagged) {
    qualificationReason = 'Excluded from qualified count: flagged as spam, bot, or invalid/disposable email.';
  } else if (duplicateFlagged) {
    qualificationReason = 'Excluded from qualified count: duplicate enquiry within 30 days.';
  } else if (supplierOrJobSeekerFlagged) {
    qualificationReason = 'Excluded from qualified count: flagged as supplier or job-seeker outreach.';
  } else if (clampedScore < threshold) {
    qualificationReason = `Score ${clampedScore}/100 is below the ${threshold}-point qualification threshold.`;
  }

  return {
    score: clampedScore,
    qualified,
    qualificationReason,
    spamFlagged,
    duplicateFlagged,
    supplierOrJobSeekerFlagged,
    breakdown,
  };
}

/**
 * Opportunity Match Scoring (0 to 100 — PRD Section 6.6)
 */
export function scoreOpportunity(opp: Opportunity, config: ClientConfig): number {
  let score = 0;

  // 1. Location match (35 pts)
  const cleanPostcode = (opp.postcode ?? '').toUpperCase().trim();
  const inPostcode = config.contact.servicePostcodes.some((p) =>
    cleanPostcode.startsWith(p.toUpperCase())
  );
  const inBorough = config.contact.serviceAreas.some(
    (area) =>
      (opp.geo?.borough ?? '').toLowerCase().includes(area.toLowerCase()) ||
      opp.title.toLowerCase().includes(area.toLowerCase())
  );
  if (inPostcode || inBorough) {
    score += 35;
  } else {
    score += 10;
  }

  // 2. Service & keyword fit (35 pts)
  const text = `${opp.title} ${opp.summary}`.toLowerCase();
  const architectKeywords = ['riba', 'listed', 'conservation', 'heritage', 'infill', 'extension', 'refurbishment'];
  const loftKeywords = ['mansard', 'dormer', 'loft', 'side-return', 'wrap-around', 'extension'];
  const keywords = config.niche === 'architect' ? architectKeywords : loftKeywords;
  const matchedKwCount = keywords.filter((kw) => text.includes(kw)).length;
  score += Math.min(35, matchedKwCount * 12);

  // 3. Value or Unrepresented Applicant signal (30 pts)
  if (opp.kind === 'planning') {
    if (!opp.hasArchitectAgent) score += 20;
    if (opp.status === 'refused' || opp.status === 'pending') score += 10;
  } else if (opp.kind === 'tender') {
    if ((opp.value ?? 0) >= 150000) score += 30;
    else score += 15;
  }

  return Math.max(0, Math.min(100, score));
}
