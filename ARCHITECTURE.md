# ARCHITECTURE.md — The Architect Client Machine

## 1. Architectural Principles

1. **One Deployment Per Client**: Every client deployment is instantiated from this single repository and driven by `/clients/<client-slug>/config.json` and `/clients/<client-slug>/content/*.json`. No database tables or PII are shared across clients.
2. **Zero Hard-Coded Niche Content**: UI components in `/packages/ui` and page templates in `/apps/site` read exclusively from the validated `ClientConfig` and `ClientContent` objects. Switching `ACTIVE_CLIENT=demo-loft` (or passing `?client=demo-loft` in preview mode) transforms the site from a RIBA architecture studio into a specialist loft & extension practice with zero code edits.
3. **Ports and Adapters (`packages/integrations`)**:
   - Core application logic never imports third-party SDKs (Apify, Resend, Twilio, Turnstile, Companies House) directly.
   - All external interactions pass through four strict interfaces defined in `/packages/integrations/core/interfaces.ts`:
     1. `OpportunitySource<TRaw>` (`fetch`, `normalise`)
     2. `Enricher<TInput, TValue>` (`enrich`)
     3. `Validator<TInput>` (`validate`)
     4. `Guard<TRequest>` (`verify`)
4. **Canonical Schemas with `schemaVersion`**:
   - Every boundary object (`ClientConfig`, `Lead`, `Opportunity`, `Enrichment`, `ValidationResult`, `ProviderRun`) is validated with Zod and carries an explicit `schemaVersion: "1.0.0"`.
5. **Fail-Soft Reliability Layer (`packages/integrations/reliability`)**:
   - Wraps every provider execution in configurable timeouts (default 10s), retries with exponential backoff + jitter, a per-provider circuit breaker (opens after 5 consecutive failures), rate limiting, TTL caching, idempotency hashing, dead-letter quarantine (`failedItems`), and monthly GBP cost cap metering (`integrationUsage/{yyyy-mm}`).

## 2. Directory Structure

```text
/
├── app/                              # Next.js 15 App Router entry points
│   ├── layout.tsx                    # Root layout, Google Fonts (Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono)
│   ├── page.tsx                      # Home page
│   ├── projects/                     # Portfolio index & [slug] detail pages
│   ├── services/                     # Practice services & RIBA / build stages
│   ├── process/                      # End-to-end client journey stages
│   ├── about/                        # Practice story, principals, credentials
│   ├── faq/                          # Searchable / filterable objection-handling FAQ
│   ├── contact/                      # 4-step config-driven Enquiry Engine
│   ├── legal/                        # Privacy policy, cookie notice & terms
│   ├── admin/                        # Version 1 Milestone Tracker & Lead Inspector
│   ├── api/
│   │   ├── enquiries/route.ts        # POST (validate, guard, enrich, score, store) & GET
│   │   ├── enquiries/partial/route.ts# POST partial form save after Step 2
│   │   └── health/route.ts           # Integration & deployment health check
│   ├── sitemap.ts                    # Dynamic XML sitemap
│   └── robots.ts                     # Staging-aware robots.txt
├── packages/
│   ├── config/
│   │   ├── schema.ts                 # Canonical Zod schemas for config, projects, services, FAQ, leads
│   │   ├── loader.ts                 # Loads & validates active client config + content
│   │   └── config.test.ts            # Unit tests for config validation & niche adaptation
│   ├── integrations/
│   │   ├── core/
│   │   │   ├── schemas.ts            # Opportunity, Enrichment, ValidationResult, ProviderRun schemas
│   │   │   ├── interfaces.ts         # OpportunitySource, Enricher, Validator, Guard
│   │   │   └── registry.ts           # Provider registry & config-driven lookup
│   │   ├── reliability/
│   │   │   └── runner.ts             # Timeout, retry, circuit breaker, cache, metering, fallback chain
│   │   ├── providers/
│   │   │   └── mock-providers.ts     # Recorded fixtures & mock adapters for all catalogue providers
│   │   ├── pipeline/
│   │   │   ├── score.ts              # Deterministic 0-100 lead & opportunity scoring engine
│   │   │   └── enquiry-pipeline.ts   # End-to-end ingest -> guard -> validate -> enrich -> score flow
│   │   └── testing/
│   │       └── integrations.test.ts  # Contract, fault-injection, budget cap, and E2E enquiry tests
│   └── ui/
│       └── components.tsx            # Design system tokens & reusable editorial components
└── clients/
    ├── demo-architect/               # Alder & Vance Architects (RIBA Chartered Practice)
    │   ├── config.json
    │   └── content/                  # projects.json, services.json, about.json, faq.json, testimonials.json
    └── demo-loft/                    # Kensington Loft & Extension Studio
        ├── config.json
        └── content/                  # projects.json, services.json, about.json, faq.json, testimonials.json
```

## 3. Data & Enquiry Pipeline Flow

```text
[Visitor submits Step 1..4 on /contact]
       │
       ▼
[POST /api/enquiries]
       │
       ├─► 1. Zod Input Validation (LeadSubmissionSchema v1.0.0 + Honeypot check)
       ├─► 2. Guard Adapter (`guard.turnstile`) — Fail-soft if provider down; block if bot token invalid
       ├─► 3. Validator Adapters (`validate.email`, `validate.phone`, `geo.postcodesio`)
       ├─► 4. Enricher Adapters (`planning.constraints`, `property.epc`, `property.landregistry`, `company.companieshouse`)
       ├─► 5. Deterministic Scoring Engine (`scoreLead`)
       │      - Base weights from client `config.json` (Budget 25, Location 20, Timeline 15, Planning 10, Type 15, Contact 10, Description 5)
       │      - Bonus enrichment weights (+5 validated contact, +5 conservation/listed, +5 local price fit, +5 active company)
       │      - Qualification check: score >= threshold (60), not spam, not duplicate within 30 days, not supplier/job-seeker
       └─► 6. Persist Lead + Trigger Auto-Reply & Owner Alert (<60s) + Increment Qualified Milestone Counter
```
