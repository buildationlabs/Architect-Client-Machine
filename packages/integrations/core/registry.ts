import type {
  BaseAdapter,
  OpportunitySource,
  Enricher,
  Validator,
  Guard,
} from './interfaces';

export class ProviderRegistry {
  private sources = new Map<string, OpportunitySource<unknown>>();
  private enrichers = new Map<string, Enricher<unknown>>();
  private validators = new Map<string, Validator>();
  private guards = new Map<string, Guard>();
  private killedProviders = new Set<string>();

  registerSource<TRaw>(adapter: OpportunitySource<TRaw>): void {
    this.sources.set(adapter.manifest.id, adapter as OpportunitySource<unknown>);
  }

  registerEnricher<TEntity>(adapter: Enricher<TEntity>): void {
    this.enrichers.set(adapter.manifest.id, adapter as Enricher<unknown>);
  }

  registerValidator(adapter: Validator): void {
    this.validators.set(adapter.manifest.id, adapter);
  }

  registerGuard(adapter: Guard): void {
    this.guards.set(adapter.manifest.id, adapter);
  }

  setKillSwitch(providerId: string, killed: boolean): void {
    if (killed) {
      this.killedProviders.add(providerId);
    } else {
      this.killedProviders.delete(providerId);
    }
  }

  isKilled(providerId: string): boolean {
    return this.killedProviders.has(providerId);
  }

  getSource(id: string): OpportunitySource<unknown> | undefined {
    return this.sources.get(id);
  }

  getEnricher(id: string): Enricher<unknown> | undefined {
    return this.enrichers.get(id);
  }

  getValidator(id: string): Validator | undefined {
    return this.validators.get(id);
  }

  getGuard(id: string): Guard | undefined {
    return this.guards.get(id);
  }

  listAllAdapters(): BaseAdapter[] {
    return [
      ...this.sources.values(),
      ...this.enrichers.values(),
      ...this.validators.values(),
      ...this.guards.values(),
    ];
  }
}
