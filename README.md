# The Architect Client Machine

A reusable, config-driven website, lead engine, headless CMS, CRM, and multi-client agency console built by **Buildation Labs** for UK architecture practices and specialist loft & extension firms.

## Completed Phases (Phases 0 to 8 + 6a–6e)

### Phase 0 — Foundations & Ports/Adapters Layer
- **Monorepo Package Structure**: `/packages/config`, `/packages/cms`, `/packages/ui`, `/packages/functions`, `/packages/scripts`, `/packages/integrations` (`core`, `reliability`, `providers`, `pipeline`, `testing`), and `/clients/*`.
- **Canonical Zod Schemas (`schemaVersion: "1.0.0"`)**: Full validation for client niche configs, portfolio projects, services, FAQs, enquiries, opportunities, enrichments, and provider runs.
- **Ports & Adapters Integration Layer**:
  - Four core interfaces (`OpportunitySource`, `Enricher`, `Validator`, `Guard`) with `manifest.json` metadata.
  - Reliability runner with timeouts, exponential retries, circuit breaker, TTL cache, dead-letter quarantine (`failedItems`), fallback chains, and monthly GBP budget cap metering.
  - Fixture-backed mock adapters for all 13 catalogue providers: Turnstile, Postcodes.io, Email/Phone validation, Planning Constraints (`planning.data.gov.uk`), EPC Open Data, HM Land Registry, Companies House, UK Tenders (`tenders.fetchwerk`, `tenders.best_apis`), and UK Planning (`planning.memo23`, `planning.blackfalcondata`, `planning.spotless`).
- **Deterministic Lead Scoring Engine**: Configurable weights per client/niche, 30-day duplicate protection, honeypot/spam filtering, supplier/job-seeker keyword exclusion, and full audit breakdown.

### Phase 1 — Public Website, Niche Switcher & Headless CMS
- **Two Complete Client Configurations**:
  - `/clients/demo-architect`: **Alder & Vance Architects** (RIBA Chartered residential & heritage studio in London).
  - `/clients/demo-loft`: **Kensington Loft & Extension Studio** (Design & build loft conversion and rear extension specialists).
- **Headless CMS Architecture (`packages/cms/`)**:
  - `packages/cms/sanity-schema.ts`: Zod-compatible Sanity document schemas (`SanityProjectDocumentSchema`, `SanityServiceDocumentSchema`, `SanityFaqDocumentSchema`, `SanityAboutDocumentSchema`), bidirectional canonical mappers (`sanityDocumentToProject`, `projectToSanityDocument`, etc.), and Sanity Studio v3 `sanitySchemaDefinitions`.
  - `packages/cms/adapters.ts` & `packages/cms/cms-service.ts`: Live Sanity.io GROQ (`v2025-02-19`) and Contentful CDA/GraphQL adapters with fail-soft fallback and live interactive CMS Studio at `/admin/cms` synced to Cloud Firestore `/cmsContent/{clientId}`.
- **Pages**:
  - `/` — Editorial Home (split-screen hero, key practice metrics, featured portfolio grid, numbered services, process stages, credentials, attributable client testimonials, FAQ preview, and primary CTA).
  - `/projects` & `/projects/[slug]` — Filterable Portfolio Index & Architectural Project Dossier.
  - `/services`, `/process`, `/about`, `/faq`, `/contact`, `/legal`, `/admin`, `/admin/cms`, `/admin/console`.

### Phase 2, 3, 4 & 5 — Enquiry Engine, Firebase Auth & Cloud Firestore CRM, Automations & Gemini AI Assistant
- **Firebase Authentication & Cloud Firestore Persistence (`lib/firebase.ts`, `firestore.rules`, `firebase-blueprint.json`)**:
  - Google Sign-In (`signInWithPopup`) for Practice Principals and Admins on `/admin`.
  - Real-time Cloud Firestore persistence across `/leads/{leadId}`, `/partialLeads/{draftId}`, `/chatSessions/{sessionId}`, `/cmsContent/{clientId}`, `/opportunities/{oppId}`, and `/users/{userId}` with hardened zero-trust `firestore.rules` enforcing strict field-whitelist validation and PII isolation.
- **Expandable Lead Dossier & Speed-to-Lead Automations (`/packages/ui/firebase-crm-panel.tsx`, `/packages/functions/automations.ts`)**:
  - Expandable Lead Dossier in `/admin` displaying Score Breakdown signals, Activity Audit Timeline, Manual Qualification Override (requiring a written audit reason per PRD §6.5 & §7.2), and Speed-to-Lead Email Templates (`<60s` Enquirer Auto-Reply, Instant Owner Alert, 2h Unanswered Escalation, and Day 3 Proposal Follow-up).
- **Gemini Multi-Turn AI Enquiry Assistant (`/app/api/chat/route.ts` & `/packages/ui/ai-chat-widget.tsx`)**:
  - Server-side `@google/genai` multi-turn chat grounded strictly via `systemInstruction` in the active practice's approved services, RIBA stages, FAQs, and service areas (PRD Section 5.3 guardrails).
  - Supports model switching between `gemini-3.1-flash-lite` (Fast), `gemini-3.8-flash` (General), and `gemini-4-argon` (Complex Architectural Feasibility), plus inline "Convert Chat to Studio Enquiry" lead capture synced to Cloud Firestore.

### Phase 6, 7 & 8 (+ 6a–6e) — Opportunity Outreach & Bid Studio, Buildation Agency Console, Weekly Digest & Handover Exporter
- **Opportunity Outreach & Bid Studio (`/packages/ui/opportunity-outreach-panel.tsx`, `/app/api/opportunities/route.ts`)**:
  - Filter UK Public Tenders and Borough Planning Applications by kind and workflow stage (`new`, `saved`, `contacted`, `bidding`, `won`, `passed`).
  - **1-to-1 Personal Outreach Composer** enforcing the strict 20/day personal outreach cap (PRD Section 20.3) and syncing to Cloud Firestore `/opportunities/{oppId}`.
  - **RIBA / Tender Bid Outline Generator** grounded in the practice's relevant case studies.
- **Buildation Multi-Client Agency Console (`/app/admin/console/page.tsx`, `/packages/ui/agency-console-manager.tsx`, `/packages/scripts/preview-generator.ts`, `/packages/functions/weekly-report.ts`)**:
  - **Zero-PII Cross-Client Ledger**: Tracks preview/deposit/launch dates, 10-qualified-lead / Day-90 balance payment trigger status, median auto-reply SLA, and monthly Apify/provider spend vs. cap with zero homeowner PII.
  - **Prospect Preview Generator**: Generates a 14-day staging preview config (`previewDraft: true`, `noindex, nofollow`, seeded test enquiry) for outbound prospects in under 30 minutes.
  - **Weekly Executive Digest & Client Handover Exporter**: Generates the Weekly Executive Summary email and the 6-step One-Deployment-Per-Client Ownership Transfer manifest.
- **Consent-Gated Analytics Banner (`/packages/ui/cookie-consent-banner.tsx`)**:
  - UK GDPR cookie & analytics consent bar gating conversion event tracking (`form_start`, `form_step`, `lead_submitted`, `qualified_lead`).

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
npm test
```

### 4. Production Build Verification
```bash
npm run build
```
