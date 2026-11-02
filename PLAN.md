# PLAN.md — The Architect Client Machine

> **Source of Truth**: PRD ("The Architect Client Machine: Website, CRM and Lead Engine") — Buildation Labs.

---

## 1. Executive Summary (10-Line Understanding)

1. **Purpose**: A single reusable, config-driven product template deployed per client in days for UK architecture practices and adaptable to loft/extension firms via JSON config and content files (<20% code change).
2. **Three Pillars**: (a) An editorial public portfolio website that converts visitors into structured enquiries, (b) a mobile-first CRM & Lead Engine at `/admin`, and (c) an internal Buildation Agency Console.
3. **One Deployment Per Client**: Ensures strict data isolation, simple security rules, and frictionless handover once the 10-qualified-lead or 90-day balance trigger is met.
4. **Config-Driven Core**: Brand tokens, navigation, project fields, multi-step enquiry form fields, scoring weights, pipeline stages, and feature flags live in `/clients/<slug>/config.json` validated by Zod.
5. **Ports & Adapters (`packages/integrations`)**: Core logic never imports vendor SDKs directly; all external calls go through `OpportunitySource`, `Enricher`, `Validator`, and `Guard` interfaces with canonical `schemaVersion` schemas.
6. **Fail-Soft Reliability**: Timeouts, retries, circuit breakers, rate limiters, fallback chains, dead-letter quarantine (`failedItems`), and monthly GBP caps ensure broken third-party providers never break lead capture.
7. **Objective Payment Trigger**: Deterministic 0–100 lead scoring (60+ threshold + base & enrichment signals, minus spam/duplicates/suppliers) with full audit logging for manual overrides.
8. **Proactive Opportunity Feed**: Scheduled Apify actors (tenders, planning applications, property listings) normalise, deduplicate, geocode, and score outbound opportunities with a 20/day 1-to-1 outreach cap.
9. **Speed-to-Lead Automations**: Sub-60s auto-reply to enquirers and owner alerts, plus 1h partial-form recovery, 2h/24h unanswered reminders, and Day 3/7/14 proposal follow-ups.
10. **Sales Weapon**: A Preview Generator script produces a no-index staging draft (`Preview draft` banner, 14-day expiry, seeded demo enquiry) in under 2 hours for prospect meetings.

---

## 2. PRD Risks, Gaps & Contradictions Identified

1. **Enrichment Latency vs. Synchronous Scoring**:
   - *Contradiction*: Section 19.1 states auto-reply and owner alerts fire first and are never blocked by enrichment, yet Section 19.2 adds +20 possible enrichment points (validated email/phone, conservation area, Land Registry price context, Companies House status) to the qualification score, and Section 6.4 says the owner alert includes the score within 60s.
   - *Resolution*: Calculate `initialScore` synchronously on form submission using fast cached/local validators, send the immediate auto-reply, and run full enrichment asynchronously within a 5s window before dispatching the owner alert (or update the score from `provisional` to `final` in the dashboard with an audit log entry if an external API times out).
2. **Partial Form Consent Paradox**:
   - *Contradiction*: Section 5.2 specifies saving a partial lead after Step 2 (Site details) so abandoned forms can receive a 1-hour reminder email (Section 6.4), but email and GDPR consent are not collected until Step 4 (Contact).
   - *Resolution*: Capture email + optional "Email me a copy of my brief / save progress" consent in Step 1 or Step 2, OR store anonymous session state in `localStorage` after Step 2 and only trigger the 1-hour abandoned reminder if the user entered their email and ticked consent before abandoning Step 4. We implement progressive persistence in `localStorage` across all steps plus optional email save on Step 2 with explicit consent.
3. **Max Score Normalization**:
   - *Gap*: Section 6.3 weights sum to 100 (`25+20+15+10+15+10+5 = 100`), and Section 19.2 adds four `+5` bonus signals (total raw 120, capped at 100). If a niche config customises weights, raw totals could drift below or above 100.
   - *Resolution*: The scoring engine computes raw signal points, logs every individual rule contribution in `scoreBreakdown[]`, and clamps the final score to `[0, 100]`.
4. **Land Registry & EPC Bulk vs. Live API Access**:
   - *Risk*: Section 18.2 notes HM Land Registry Price Paid data is a monthly bulk CSV import rather than a low-latency per-postcode REST API, and EPC API routes change periodically.
   - *Resolution*: Wrap both behind the `Enricher` interface (`property.landregistry`, `property.epc`) backed by a local indexed lookup / cached fixture adapter with 30–90 day TTL so live enquiries never block on slow bulk downloads.
5. **Apify Scraping Fragility & Legal Guardrails**:
   - *Risk*: Rightmove/Zoopla and council portals frequently change DOM structure and restrict scraping.
   - *Resolution*: Strictly enforce Section 17.6 drift protection (contract tests against recorded fixtures, completeness monitor flagging >20% field drop, automatic fallback chain, and raw payload storage for 30-day replay) and keep `personalDataProviders: false` by default.

---

## 3. Decisions on Section 16 Open Questions

| # | Open Question | Decision | Rationale |
|---|---|---|---|
| 1 | **Hosting** | **Vercel** for the Next.js site + **Firebase** for Auth, Firestore, and Cloud Functions | Matches recommended default; gives instant preview URLs per client, edge caching for public pages, and clean project handover. |
| 2 | **Email Provider** | **Resend** (behind `EmailGateway` interface, one verified subdomain per client e.g. `enquiries@clientdomain.co.uk`) | Clean TypeScript ergonomics, high deliverability, easy domain handover, and instant fallback to mock/console adapter in dev. |
| 3 | **WhatsApp & SMS** | **Version 1.1**; start with **Email + Web Push** in Version 1 | Avoids Meta Business verification and UK number provisioning delays blocking client launches. |
| 4 | **Calendar Booking** | **Version 2** (link-out / manual slot request in Version 1) | Keeps Version 1 enquiry conversion frictionless without OAuth calendar sync edge cases. |
| 5 | **Agency Console** | **Version 1.1** for full standalone console app; in **Version 1** include a lightweight `/admin` milestone & lead tracker page | Lets Buildation track the 10-qualified-lead / 90-day payment trigger immediately without building a second deployment first. |
| 6 | **Team Ownership** | **Single unified codebase** with strict separation of `/clients/*` (content ops), `/packages/ui` (design/frontend), `/packages/integrations` (backend), and automated `node:test` suites (QA) | Eliminates single-point-of-failure risk (Section 15) and allows a non-developer operator to spin up a client via config alone. |

---

## 4. Stack & Repository Layout Confirmation (Sections 3.2 & 3.3)

### Environment Reality & Architecture Mapping
In this AI Studio runtime container:
- A single Next.js 15 App Router server runs at workspace root (`/`) on port 3000, supporting React 19 Server Components, Client Components, and Next.js Route Handlers (`app/api/*`).
- Separate background Cloud Function daemons or multi-port monorepo dev servers cannot bind additional ports simultaneously alongside port 3000.
- **Architectural Adaptation**: We preserve the exact Section 3.3 and Section 17.2 modular boundaries (`/packages/config`, `/packages/ui`, `/packages/integrations`, `/packages/functions`, `/packages/scripts`, `/clients/demo-architect`, `/clients/demo-loft`, `/apps/site`, `/apps/console`) and expose them via Next.js App Router (`app/`) and API Route Handlers (`app/api/*`) using TypeScript path aliases (`@packages/*`, `@clients/*`). Cloud Function triggers (`onLeadCreated`, `ingestOpportunities`) are implemented in `/packages/functions` as pure, framework-agnostic handlers invoked both by Next.js API routes today and deployable directly to Firebase Cloud Functions (2nd gen) in production.

```text
/
├── app/                          # Next.js App Router (mounts /apps/site & /admin console)
│   ├── (public)/                 # Public architecture website routes
│   ├── admin/                    # CRM Dashboard & V1 Milestone Tracker
│   ├── api/                      # Server endpoints (leads, config, health, webhooks)
│   ├── sitemap.ts                # Dynamic XML sitemap from client config & projects
│   └── robots.ts                 # Environment-aware robots.txt (no-index on staging)
├── apps/
│   ├── site/                     # Reusable site view compositions & page templates
│   └── console/                  # Agency milestone & trigger engine logic
├── packages/
│   ├── config/                   # Zod schemas (schemaVersion), client loader, niche presets
│   ├── ui/                       # Editorial design tokens & reusable UI components
│   ├── integrations/             # Section 17 Ports & Adapters
│   │   ├── core/                 # 4 interfaces, canonical Zod schemas, registry, runner
│   │   ├── reliability/          # Retry, timeout, circuit breaker, rate limiter, cache, metering
│   │   ├── providers/            # Mock & fixture-backed adapters + manifest.json + tests
│   │   ├── pipeline/             # Ingest, normalise, validate, enrich, score, route
│   │   └── testing/              # Contract test harness & fault injection utilities
│   ├── functions/                # Lead triggers, auto-reply, scoring & opportunity ingestion
│   └── scripts/                  # Preview generator, seeding & handover export scripts
└── clients/
    ├── demo-architect/           # Fictional UK RIBA practice ("Alder & Vance Architects")
    └── demo-loft/                # Fictional UK loft & extension specialist ("Kensington Loft Studio")
```

---

## 5. Phased Implementation Plan (Phases 0 to 8 + 6a–6e)

### Phase 0: Foundations `[VERSION 1 — BUILT IN THIS TURN]`
- **Order of Work**: 1st
- **Tasks**:
  - Establish monorepo directory structure (`/packages/*`, `/clients/*`, `/apps/*`).
  - Define canonical Zod config schema (`ClientConfigSchema` with `schemaVersion`) and environment-aware client loader (`ACTIVE_CLIENT` / `?client=` preview override).
  - Build Section 17 Integration Core interfaces (`OpportunitySource`, `Enricher`, `Validator`, `Guard`), canonical schemas (`Opportunity`, `Enrichment`, `ValidationResult`, `ProviderRun`), reliability wrappers, and fixture-backed mock adapters (`guard.turnstile`, `validate.email`, `validate.phone`, `geo.postcodesio`, `planning.constraints`, `property.epc`, `property.landregistry`, `company.companieshouse`, `tenders.fetchwerk`, `planning.memo23`).
  - Create editorial design tokens and base UI library in `/packages/ui`.
  - Set up `.env.example`, `README.md`, `ARCHITECTURE.md`, strict TypeScript, and `node:test` test suite.
- **Deliverables**: Config package, integrations core + mock providers, UI primitives, documentation, passing unit & contract tests.
- **Acceptance Checks**:
  - `ClientConfigSchema` validates both `demo-architect` and `demo-loft` configs without code changes.
  - Contract tests pass for all 4 adapter interfaces against recorded fixtures.
  - Failing/disabled providers degrade softly without throwing unhandled errors.

### Phase 1: Public Website `[VERSION 1 — BUILT IN THIS TURN]`
- **Order of Work**: 2nd
- **Tasks**:
  - Populate `/clients/demo-architect` (Alder & Vance Architects) and `/clients/demo-loft` (Kensington Loft Studio) with rich fictional portfolios, architectural SVG/editorial photography plates, services, RIBA stages, credentials, FAQs, and testimonials.
  - Build public routes: Home (`/`), Projects Index (`/projects`) with client-side type/location filtering, Project Detail (`/projects/[slug]`) with lightbox & related projects, Services (`/services`), About (`/about`), Process (`/process`), FAQ (`/faq`), Legal (`/legal`), and Contact/Enquire (`/contact`).
  - Implement JSON-LD structured data (`ArchitecturalService` / `LocalBusiness` + `FAQPage`), dynamic `sitemap.ts`, `robots.ts`, OpenGraph metadata, and staging `Preview draft` banner.
- **Deliverables**: Complete config-driven public website + niche preview switcher.
- **Acceptance Checks**:
  - Zero hard-coded practice strings in components; switching client config updates brand, palette, typography, projects, services, and form steps automatically.
  - Mobile-first responsive layout, WCAG 2.2 AA contrast & keyboard navigation, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).

### Phase 2: Enquiry Engine `[VERSION 1 — CORE API & FORM WIRED IN THIS TURN]`
- **Order of Work**: 3rd
- **Tasks**:
  - Multi-step enquiry form (Step 1 Project, Step 2 Site, Step 3 Budget & Timing, Step 4 Contact & Consent) with partial progress persistence after Step 2 and hidden UTM/referrer capture.
  - Server endpoint (`POST /api/enquiries`) running client + server Zod validation, honeypot & Turnstile `Guard`, `Validator` & `Enricher` pipeline, and deterministic 0–100 scoring (`packages/integrations/pipeline/score.ts`).
  - Duplicate detection (30-day window) and spam/supplier exclusion from the qualified count.
- **Deliverables**: Interactive 4-step form, `/api/enquiries` endpoint, deterministic scoring engine, end-to-end submission test.
- **Acceptance Checks**:
  - PRD AC #2, #5, #6: Enquiry creates scored lead in <5s; lead score matches configured weights across 10 test cases; honeypot/duplicate submissions never count as qualified.

### Phase 3: Automations `[VERSION 1]`
- **Order of Work**: 4th
- **Tasks**:
  - Template engine with merge fields (`{{name}}`, `{{projectType}}`, `{{postcode}}`, `{{expectedReply}}`).
  - Sub-60s auto-reply to enquirer and instant owner alert via Resend adapter (with mock sink in dev).
  - Scheduled Cloud Function triggers for 1h abandoned partial form, 2h/24h unanswered lead reminders, and Day 3/7/14 proposal follow-ups.
- **Deliverables**: `/packages/functions/automations.ts`, email templates, automation activity logger.
- **Acceptance Checks**:
  - PRD AC #3, #4, #8: Auto-reply and owner alert fire within 60s; reminder scheduler logs and dispatches templated messages accurately.

### Phase 4: Client Dashboard (CRM & Lead Engine) `[VERSION 1]`
- **Order of Work**: 5th
- **Tasks**:
  - Role-based authentication (`owner`, `staff`, `viewer`, `buildation_admin`) and Firestore security rules.
  - `/admin` views: Inbox/Pipeline (Kanban & list view with filters), Lead Detail (score breakdown, Site Insights card, activity timeline, notes, tasks, manual qualification override with mandatory reason), Today view, Projects CMS, Templates editor, and Settings.
- **Deliverables**: Full `/admin` CRM interface and role permission guards.
- **Acceptance Checks**:
  - PRD AC #7, #10: Status changes, notes, and overrides save to the audit timeline; role permissions restrict `viewer` and `staff` appropriately.

### Phase 5: AI Enquiry Assistant `[VERSION 1.1]`
- **Order of Work**: 7th (after V1 launch)
- **Tasks**:
  - Opt-out floating chat widget loaded after first user interaction.
  - Grounded serverless endpoint using strictly approved practice content (services, process, FAQ, service areas) with guardrails against fee quotes or legal/planning advice.
  - Conversational lead capture submitting to the canonical enquiry pipeline and storing transcripts on the lead record.
- **Deliverables**: Grounded chat widget, `/api/chat` route, transcript viewer in Lead Detail.
- **Acceptance Checks**:
  - PRD AC #9: Assistant answers from practice config and politely escalates out-of-scope fee/planning advice questions to a human.

### Phase 6 & Phases 6a–6e: Agency Console, Integrations & Opportunity Feed `[VERSION 1 BASIC / VERSION 1.1 FULL]`
- **Order of Work**: 6th (V1 Milestone Tracker & Preview Script) / 8th (V1.1 Full Console & Apify Feed)
- **Tasks**:
  - **V1**: Simple `/admin` Milestone Tracker showing the 10-qualified-lead / Day-90 balance trigger, plus CLI Preview Generator script (`packages/scripts/preview-generator.ts`).
  - **V1.1 (6a–6e)**: Standalone Agency Console receiving signed summary webhooks (no PII), Wave 1–3 Apify Opportunity Sources (`tenders.fetchwerk`, `planning.memo23`, `listings.webdatatools`), 1-to-1 personal outreach (20/day cap), bid tracker with 7/3/1-day deadline reminders, and AI bid outline helper.
- **Deliverables**: Milestone trigger tracker, preview generator script, opportunity ingestion webhook, and feed UI.
- **Acceptance Checks**:
  - PRD AC #12, #14 & Section 6.6 / 21.5 ACs: Objective qualified counter flags at 10 leads or Day 90; providers fail over cleanly; monthly GBP cap halts calls at 100%.

### Phase 7: Tracking, Analytics & QA Pass `[VERSION 1]`
- **Order of Work**: 6th (alongside V1 completion)
- **Tasks**:
  - Cookie consent banner gating GA4, Google Ads conversion tags, and Meta Pixel.
  - Track `form_start`, `form_step`, `lead_submitted`, `qualified_lead`, `call_click`, `whatsapp_click`.
  - Weekly report generator from `dailyStats`, backup restore test, and WCAG 2.2 AA / Core Web Vitals verification.
- **Deliverables**: Consent-aware telemetry dispatcher, weekly summary generator, end-to-end test suite.
- **Acceptance Checks**:
  - PRD AC #1, #11, #13: Mobile LCP <2.5s, CLS <0.1, INP <200ms; conversion events fire only when consented.

### Phase 8: Demo Deployment & Sales Walkthrough `[VERSION 1]`
- **Order of Work**: 6th (final V1 step)
- **Tasks**:
  - Finalise `demo-architect` and `demo-loft` showcase deployments with seeded leads, opportunities, and milestone states for live prospect walkthroughs.
- **Deliverables**: Production-ready demo deployment and handover runbook.
- **Acceptance Checks**:
  - Prospect preview spins up in <2 hours from config + content JSON alone.

---

## 6. Blocking Questions

**None (0 questions).** All open questions in Section 16 have clear, pragmatic defaults confirmed above, and the ports-and-adapters architecture isolates all external provider credentials behind mock/fixture adapters so Phase 0 and Phase 1 can be built and verified immediately.
