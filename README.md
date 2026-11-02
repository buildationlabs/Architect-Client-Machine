# The Architect Client Machine

A reusable, config-driven website, lead engine, and CRM template built by **Buildation Labs** for UK architecture practices and specialist loft & extension firms.

## What Is Included (Phase 0 & Phase 1)

### Phase 0 — Foundations
- **Monorepo Package Structure**: `/packages/config`, `/packages/ui`, `/packages/integrations` (`core`, `reliability`, `providers`, `pipeline`, `testing`), and `/clients/*`.
- **Canonical Zod Schemas (`schemaVersion: "1.0.0"`)**: Full validation for client niche configs, portfolio projects, services, FAQs, enquiries, opportunities, enrichments, and provider runs.
- **Ports & Adapters Integration Layer**:
  - Four core interfaces (`OpportunitySource`, `Enricher`, `Validator`, `Guard`) with `manifest.json` metadata.
  - Reliability runner with timeouts, exponential retries, circuit breaker, TTL cache, dead-letter quarantine (`failedItems`), fallback chains, and monthly GBP budget cap metering.
  - Fixture-backed mock adapters for Turnstile, Postcodes.io, Email/Phone validation, Planning Constraints (`planning.data.gov.uk`), EPC Open Data, HM Land Registry, Companies House, UK Tenders (`tenders.fetchwerk`, `tenders.best_apis`), and UK Planning (`planning.memo23`, `planning.blackfalcondata`).
- **Deterministic Lead Scoring Engine**: Configurable weights per client/niche, 30-day duplicate protection, honeypot/spam filtering, and full audit breakdown.

### Phase 1 — Public Website & Niche Switcher
- **Two Complete Client Configurations**:
  - `/clients/demo-architect`: **Alder & Vance Architects** (RIBA Chartered residential & heritage studio in London).
  - `/clients/demo-loft`: **Kensington Loft & Extension Studio** (Design & build loft conversion and rear extension specialists).
- **Pages**:
  - `/` — Editorial Home (split-screen hero, key practice metrics, featured portfolio grid, numbered services, process stages, credentials, attributable client testimonials, FAQ preview, and primary CTA).
  - `/projects` — Filterable Portfolio Index (filter by project type, location, and search query; modal & detail view).
  - `/projects/[slug]` — Architectural Project Dossier (high-resolution architectural plates, brief, approach, outcome, RIBA stage / build facts, lightbox viewer, and related projects).
  - `/services` — Detailed Services & Process Breakdown.
  - `/process` — Stage-by-Stage Client Journey (from initial feasibility call to completion).
  - `/about` — Practice ethos, Principal Architects, RIBA/ARB credentials, and studio values.
  - `/faq` — Interactive category filter & accessible accordion answering fee, planning, and timeline questions.
  - `/contact` — Config-Driven 4-Step Enquiry Engine with Step 2 partial lead saving, client & server validation, live enrichment & scoring breakdown, and instant confirmation.
  - `/admin` — Version 1 Agency Milestone Tracker (10-qualified-lead payment trigger & Day 1–90 counter), Live Enquiry Inspector, and Integration Health Monitor.
  - `/legal` — Privacy Policy, Cookie Notice, and Terms of Engagement.
- **SEO & Accessibility**:
  - Dynamic `sitemap.xml` and staging-aware `robots.txt`.
  - Schema.org JSON-LD (`ProfessionalService` / `ArchitecturalService` and `FAQPage`).
  - WCAG 2.2 AA contrast, semantic HTML landmarks, keyboard navigation, and visible focus states.

## Quick Start

### 1. Run the Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

### 2. Switch Client / Niche Without Code Changes
- **Via URL Preview Parameter**: Append `?client=demo-loft` or `?client=demo-architect` to any page, or use the top preview bar switcher.
- **Via Environment Variable**: Set `ACTIVE_CLIENT="demo-loft"` in `.env.local`.

### 3. Run Unit, Contract & End-to-End Tests
```bash
npx --yes tsx --test packages/config/config.test.ts packages/integrations/testing/integrations.test.ts
```

### 4. Production Build Verification
```bash
npm run build
```
