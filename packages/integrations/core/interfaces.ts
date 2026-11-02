import type {
  ProviderManifest,
  Opportunity,
  Enrichment,
  ValidationResult,
} from './schemas';

export interface BaseAdapter {
  readonly manifest: ProviderManifest;
}

/**
 * 1. OpportunitySource (Section 17.3)
 * Pulls tenders, planning applications, and property listings.
 */
export interface OpportunitySource<TRaw = Record<string, unknown>> extends BaseAdapter {
  fetch(params: Record<string, unknown>): Promise<TRaw[]>;
  normalise(raw: TRaw): Opportunity;
}

/**
 * 2. Enricher (Section 17.3)
 * Adds facts about a postcode, property, company, or place.
 */
export interface Enricher<TEntity = { id: string; value: string }> extends BaseAdapter {
  enrich(entity: TEntity): Promise<Enrichment>;
}

/**
 * 3. Validator (Section 17.3)
 * Checks an email, phone, or postcode.
 */
export interface Validator extends BaseAdapter {
  validate(value: string): Promise<ValidationResult>;
}

/**
 * 4. Guard (Section 17.3)
 * Blocks abuse at the form.
 */
export interface Guard extends BaseAdapter {
  verify(
    token: string,
    requestMeta?: { ip?: string; honeypot?: string }
  ): Promise<{ passed: boolean; reason: string; provider: string }>;
}
