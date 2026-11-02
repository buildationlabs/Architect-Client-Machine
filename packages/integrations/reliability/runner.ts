import {
  OpportunitySchema,
  EnrichmentSchema,
  ValidationResultSchema,
  type Opportunity,
  type Enrichment,
  type ValidationResult,
  type ProviderRun,
} from '../core/schemas';
import type { ProviderRegistry } from '../core/registry';

export interface QuarantinedItem {
  id: string;
  provider: string;
  rawPayload: unknown;
  error: string;
  quarantinedAt: string;
  retryCount: number;
}

export interface CircuitState {
  consecutiveFailures: number;
  openedAt: number | null;
}

export interface UsageMeter {
  monthKey: string;
  spentGBP: number;
  capGBP: number;
  calls: number;
  softAlertTriggered: boolean;
  hardStopTriggered: boolean;
}

export class ReliabilityRunner {
  private circuits = new Map<string, CircuitState>();
  private cache = new Map<string, { value: unknown; expiresAt: number }>();
  private usage = new Map<string, UsageMeter>();
  private failedItems: QuarantinedItem[] = [];
  private rawPayloadArchive: Array<{ provider: string; rawItems: unknown[]; storedAt: string }> = [];
  private runHistory: ProviderRun[] = [];
  private seenOpportunityKeys = new Set<string>();

  constructor(
    private readonly registry: ProviderRegistry,
    private readonly options: {
      circuitThreshold?: number;
      circuitCooldownMs?: number;
      defaultTimeoutMs?: number;
      allowPersonalData?: boolean;
    } = {}
  ) {}

  private get circuitLimit(): number {
    return this.options.circuitThreshold ?? 5;
  }

  private get cooldownMs(): number {
    return this.options.circuitCooldownMs ?? 60_000;
  }

  setMonthlyBudget(providerOrGroup: string, capGBP: number): void {
    const monthKey = new Date().toISOString().slice(0, 7);
    const existing = this.usage.get(providerOrGroup);
    this.usage.set(providerOrGroup, {
      monthKey,
      spentGBP: existing?.spentGBP ?? 0,
      capGBP,
      calls: existing?.calls ?? 0,
      softAlertTriggered: existing?.softAlertTriggered ?? false,
      hardStopTriggered: existing ? existing.spentGBP >= capGBP : false,
    });
  }

  getUsage(providerOrGroup: string): UsageMeter | undefined {
    return this.usage.get(providerOrGroup);
  }

  getFailedItems(): QuarantinedItem[] {
    return [...this.failedItems];
  }

  getRunHistory(): ProviderRun[] {
    return [...this.runHistory];
  }

  isCircuitOpen(providerId: string): boolean {
    const state = this.circuits.get(providerId);
    if (!state || state.openedAt === null) return false;
    if (Date.now() - state.openedAt > this.cooldownMs) {
      // Half-open reset
      this.circuits.set(providerId, { consecutiveFailures: 0, openedAt: null });
      return false;
    }
    return true;
  }

  private recordSuccess(providerId: string): void {
    this.circuits.set(providerId, { consecutiveFailures: 0, openedAt: null });
  }

  private recordFailure(providerId: string): void {
    const current = this.circuits.get(providerId) ?? { consecutiveFailures: 0, openedAt: null };
    const nextCount = current.consecutiveFailures + 1;
    this.circuits.set(providerId, {
      consecutiveFailures: nextCount,
      openedAt: nextCount >= this.circuitLimit ? Date.now() : current.openedAt,
    });
  }

  private checkAndChargeBudget(budgetGroup: string, costGBP: number): boolean {
    const meter = this.usage.get(budgetGroup);
    if (!meter) return true;
    if (meter.spentGBP + costGBP > meter.capGBP) {
      meter.hardStopTriggered = true;
      return false;
    }
    meter.spentGBP = Number((meter.spentGBP + costGBP).toFixed(4));
    meter.calls += 1;
    if (meter.capGBP > 0 && meter.spentGBP / meter.capGBP >= 0.8) {
      meter.softAlertTriggered = true;
    }
    if (meter.spentGBP >= meter.capGBP) {
      meter.hardStopTriggered = true;
    }
    return true;
  }

  /**
   * Executes an OpportunitySource fallback chain (e.g. ['tenders.fetchwerk', 'tenders.best_apis']).
   * Automatically falls back to the next provider if primary fails, is circuit-open, or is killed.
   */
  async runOpportunityChain(
    chain: string[],
    params: Record<string, unknown>,
    budgetGroup = 'default'
  ): Promise<{ opportunities: Opportunity[]; run: ProviderRun }> {
    for (const providerId of chain) {
      const source = this.registry.getSource(providerId);
      if (!source) continue;

      if (this.registry.isKilled(providerId)) {
        continue;
      }

      if (source.manifest.personalData && !this.options.allowPersonalData) {
        this.runHistory.push({
          schemaVersion: '1.0.0',
          provider: providerId,
          startedAt: new Date().toISOString(),
          durationMs: 0,
          itemsIn: 0,
          itemsOut: 0,
          itemsRejected: 0,
          status: 'disabled',
          costGBP: 0,
          error: 'Personal data provider blocked by client privacy configuration',
        });
        continue;
      }

      if (this.isCircuitOpen(providerId)) {
        continue;
      }

      const start = Date.now();
      try {
        const rawItems = await this.withTimeout(
          source.fetch(params),
          this.options.defaultTimeoutMs ?? 10_000
        );

        const estimatedCost =
          source.manifest.costModel === 'per-result'
            ? rawItems.length * source.manifest.unitCostGBP
            : source.manifest.unitCostGBP;

        if (!this.checkAndChargeBudget(budgetGroup, estimatedCost)) {
          const run: ProviderRun = {
            schemaVersion: '1.0.0',
            provider: providerId,
            startedAt: new Date(start).toISOString(),
            durationMs: Date.now() - start,
            itemsIn: 0,
            itemsOut: 0,
            itemsRejected: 0,
            status: 'budget_exceeded',
            costGBP: 0,
            error: `Monthly budget cap reached for ${budgetGroup}`,
          };
          this.runHistory.push(run);
          return { opportunities: [], run };
        }

        // Archive raw payload for 30-day replay (Section 17.4)
        this.rawPayloadArchive.push({
          provider: providerId,
          rawItems,
          storedAt: new Date().toISOString(),
        });

        const validOpportunities: Opportunity[] = [];
        let rejected = 0;

        for (const raw of rawItems) {
          try {
            const candidate = source.normalise(raw);
            const parsed = OpportunitySchema.parse(candidate);
            const dedupeKey = `${parsed.source}:${parsed.sourceId || parsed.id}`;
            if (!this.seenOpportunityKeys.has(dedupeKey)) {
              this.seenOpportunityKeys.add(dedupeKey);
              validOpportunities.push(parsed);
            }
          } catch (err) {
            rejected += 1;
            this.failedItems.push({
              id: `dlq-${Date.now()}-${rejected}`,
              provider: providerId,
              rawPayload: raw,
              error: err instanceof Error ? err.message : String(err),
              quarantinedAt: new Date().toISOString(),
              retryCount: 0,
            });
          }
        }

        this.recordSuccess(providerId);
        const run: ProviderRun = {
          schemaVersion: '1.0.0',
          provider: providerId,
          startedAt: new Date(start).toISOString(),
          durationMs: Date.now() - start,
          itemsIn: rawItems.length,
          itemsOut: validOpportunities.length,
          itemsRejected: rejected,
          status: rejected > 0 && validOpportunities.length === 0 ? 'degraded' : 'success',
          costGBP: estimatedCost,
        };
        this.runHistory.push(run);
        return { opportunities: validOpportunities, run };
      } catch (err) {
        this.recordFailure(providerId);
        this.runHistory.push({
          schemaVersion: '1.0.0',
          provider: providerId,
          startedAt: new Date(start).toISOString(),
          durationMs: Date.now() - start,
          itemsIn: 0,
          itemsOut: 0,
          itemsRejected: 0,
          status: 'failed',
          costGBP: 0,
          error: err instanceof Error ? err.message : String(err),
        });
        // Continue to next fallback provider in chain
      }
    }

    const fallbackRun: ProviderRun = {
      schemaVersion: '1.0.0',
      provider: chain.join(' -> '),
      startedAt: new Date().toISOString(),
      durationMs: 0,
      itemsIn: 0,
      itemsOut: 0,
      itemsRejected: 0,
      status: 'failed',
      costGBP: 0,
      error: 'All providers in fallback chain failed or were disabled',
    };
    return { opportunities: [], run: fallbackRun };
  }

  /**
   * Fail-soft enrichment execution with TTL caching.
   */
  async runEnricher(
    providerId: string,
    entity: { id: string; value: string }
  ): Promise<Enrichment | null> {
    const enricher = this.registry.getEnricher(providerId);
    if (!enricher || this.registry.isKilled(providerId) || this.isCircuitOpen(providerId)) {
      return null;
    }

    if (enricher.manifest.personalData && !this.options.allowPersonalData) {
      return null;
    }

    const cacheKey = `enrich:${providerId}:${entity.value.toUpperCase().trim()}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value as Enrichment;
    }

    try {
      const raw = await this.withTimeout(
        enricher.enrich(entity),
        this.options.defaultTimeoutMs ?? 5_000
      );
      const validated = EnrichmentSchema.parse(raw);
      const ttlMs = enricher.manifest.cacheTtlHours * 3600 * 1000;
      this.cache.set(cacheKey, {
        value: validated,
        expiresAt: Date.now() + ttlMs,
      });
      this.recordSuccess(providerId);
      return validated;
    } catch {
      this.recordFailure(providerId);
      return null; // Fail soft
    }
  }

  /**
   * Fail-soft validator execution with caching.
   */
  async runValidator(
    providerId: string,
    value: string,
    fallbackField: 'email' | 'phone' | 'postcode' = 'email'
  ): Promise<ValidationResult> {
    const validator = this.registry.getValidator(providerId);
    if (!validator || this.registry.isKilled(providerId) || this.isCircuitOpen(providerId)) {
      return {
        schemaVersion: '1.0.0',
        field: fallbackField,
        status: 'unknown',
        reason: 'Validator unavailable (fail-soft fallback)',
        provider: providerId,
        checkedAt: new Date().toISOString(),
      };
    }

    try {
      const result = await this.withTimeout(
        validator.validate(value),
        this.options.defaultTimeoutMs ?? 5_000
      );
      const parsed = ValidationResultSchema.parse(result);
      this.recordSuccess(providerId);
      return parsed;
    } catch {
      this.recordFailure(providerId);
      return {
        schemaVersion: '1.0.0',
        field: fallbackField,
        status: 'unknown',
        reason: 'Validator error (fail-soft fallback)',
        provider: providerId,
        checkedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Fail-soft guard verification. Honeypot traps are always enforced synchronously;
   * external token check fails soft if the third-party Turnstile API is unreachable.
   */
  async runGuard(
    providerId: string,
    token: string,
    requestMeta?: { ip?: string; honeypot?: string }
  ): Promise<{ passed: boolean; reason: string; provider: string }> {
    if (requestMeta?.honeypot && requestMeta.honeypot.trim().length > 0) {
      return {
        passed: false,
        reason: 'Honeypot field filled (bot submission blocked)',
        provider: 'internal.honeypot',
      };
    }

    const guard = this.registry.getGuard(providerId);
    if (!guard || this.registry.isKilled(providerId) || this.isCircuitOpen(providerId)) {
      return {
        passed: true,
        reason: 'Guard provider bypassed (fail-soft mode)',
        provider: providerId,
      };
    }

    try {
      const res = await this.withTimeout(guard.verify(token, requestMeta), 5_000);
      this.recordSuccess(providerId);
      return res;
    } catch {
      this.recordFailure(providerId);
      return {
        passed: true,
        reason: 'Guard provider timeout (fail-soft mode)',
        provider: providerId,
      };
    }
  }

  private async withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Operation timed out after ${ms}ms`)), ms);
    });
    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
