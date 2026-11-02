# PRD: The Architect Client Machine (Website, CRM and Lead Engine)

Buildation Labs | Product requirements for the reusable template, first deployed for UK architecture practices, then adapted for loft, extension and design-and-build firms.

## 1. Overview

### 1.1 Purpose

Build one reusable product that Buildation Labs can deploy for each client in days, not weeks. It has three parts:

1. **Public website:** a premium portfolio site that turns visitors into structured project enquiries.
2. **Client dashboard (CRM and lead engine):** captures, scores, tracks and follows up every enquiry.
3. **Agency console:** Buildation's internal view of every client deployment, campaign performance and payment milestones.

The product is also Buildation's own portfolio. The first deployment is a live demo practice (fictional content) that is used in every preview meeting.

### 1.2 Goals

| Goal | Measure |
| --- | --- |
| Deploy a new client site fast | Preview in 2 hours, full launch within 15 days of deposit |
| Convert visitors to enquiries | Enquiry form completion rate above 40% of form starts |
| Reply instantly | Auto-reply within 60 seconds on 99% of enquiries |
| Make the payment trigger objective | Qualified enquiry count shown automatically in the agency console |
| Adapt to another niche cheaply | New niche live from config and content changes, with under 20% code change |

### 1.3 Non-goals (version 1)

- Full project management or invoicing for the client's practice.
- Public marketplace features (clients listing on a directory). The private Opportunity Feed in section 6.6 is in scope.
- A native mobile app. The dashboard is a responsive web app and an installable PWA.
- Automated bidding or ad-platform account creation. Campaigns are set up by Buildation staff.

## 2. Users and personas

| Persona | Who | Needs |
| --- | --- | --- |
| Prospective client | Homeowner, developer or landlord looking for an architect | See credible work fast, understand services, enquire in under 2 minutes, get a quick reply |
| Practice owner | Principal of a small architecture practice | Be alerted to enquiries, see which are worth pursuing, never lose a lead, reply with minimal admin |
| Practice team member | Associate or admin | View and update enquiries, add notes, manage follow-ups |
| Buildation operator | You and your team | Spin up deployments, monitor performance, track milestones and payments, hand over cleanly |

## 3. Product architecture

### 3.1 Key decision: one deployment per client

Each client gets their own deployment from one template repository, configured by a single config file plus content. Reasons:

- **Clean handover:** at final payment you transfer the project, domain and accounts. No data extraction from a shared database.
- **Isolation:** one client's data never sits beside another's.
- **Simple security rules** inside each deployment.

The agency console is a separate small app. Each client deployment sends signed events to it (enquiry created, status changed, daily stats). The console never reads client databases directly.

(Alternative considered: a single multi-tenant app. Faster for ten clients, but handover and isolation get harder. Revisit after client five.)

### 3.2 Recommended stack

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS | Fast pages, strong SEO, reusable components |
| Hosting | Vercel or Firebase App Hosting, one project per client | Easy custom domains, preview deployments |
| Auth | Firebase Authentication | Email link and Google sign-in, custom claims for roles |
| Database | Cloud Firestore | Realtime dashboard, simple rules |
| Server logic | Cloud Functions (2nd gen) | Triggers on new lead, scheduled reminders |
| Media | Cloudinary | Optimised project images, responsive sizes |
| Email | Resend or Brevo | Transactional and follow-up email with templates |
| Messaging | WhatsApp Cloud API; Twilio for SMS and UK number (version 1.1) | Instant alerts, missed-call text-back |
| AI assistant | Claude API through a serverless endpoint | On-site chat grounded in the practice's own content |
| Analytics | GA4, Google Ads conversions, Meta Pixel, server-side event backup | Campaign measurement and optimisation |
| Bot protection | Cloudflare Turnstile or reCAPTCHA, honeypot field, rate limiting | Keep spam out of the qualified count |
| Error and uptime | Sentry, uptime monitor | Know before the client does |

### 3.3 Repository layout

```
/apps
  /site            Next.js public website + client dashboard (routes /admin)
  /console         Buildation agency console
/packages
  /config          Niche + client config schema (zod) and loaders
  /ui              Shared components and design tokens
  /functions       Cloud Functions (triggers, schedulers, webhooks)
  /scripts         Provisioning, seeding, preview generator, export
/clients
  /demo-architect  config.json, content/, assets/
  /demo-loft       config.json, content/, assets/
```

### 3.4 Environments

Development, staging (preview link for client approval) and production per client. The preview meeting uses staging with a visible `Preview draft` banner.

## 4. Niche configuration (how loft adaptation works)

Everything that differs between niches lives in `config.json` and content, not in code.

```
{
  niche: 'architect',
  brand: { name, logo, colors, fonts },
  contact: { phone, email, whatsapp, address, serviceAreas[] },
  nav: [...],
  sections: ['hero','services','featured-projects','process','credentials','testimonials','faq','cta'],
  projectFields: ['type','location','year','size','role','summary','images[]'],
  enquiryForm: { steps: [...], fields: [...], qualification: { weights, threshold } },
  pipeline: ['new','contacted','consultation','proposal','won','lost','not-a-fit'],
  automations: { autoReply, ownerAlert, reminders, followUpSequence },
  features: { aiAssistant: true, missedCallTextBack: false, reviewRequests: false, quoteTracker: false }
}
```

| Item | Architect | Loft and extension |
| --- | --- | --- |
| Project fields | Type, role, RIBA stage reached, planning outcome | Type, build time, before and after images, area covered |
| Enquiry fields | Project type, site address, budget, timeline, planning status | Same plus property type, loft or extension type, preferred start |
| Pipeline | Enquiry, consultation, fee proposal, appointed | Enquiry, site visit, quote sent, follow-up due, won |
| Extra features | None in v1 | Missed-call text-back, review requests, quote tracker |
| Landing pages | Service pages (new build, extensions, planning) | Service-area pages (for example, loft conversions in a borough) |

## 5. Functional requirements: public website

### 5.1 Pages

| Page | Purpose | Key content |
| --- | --- | --- |
| Home | Establish trust and drive enquiries | Hero with one clear headline and CTA, featured projects, services summary, credentials, testimonials, short process, enquiry CTA |
| Projects (index) | Browse the portfolio | Filterable grid by project type and location |
| Project detail | Prove capability | Gallery, brief, approach, outcome, key facts, related projects, CTA |
| Services | Explain what they offer | One section per service with typical process and a CTA |
| About / Team | Build trust | Principal bio, credentials, practice values, photo |
| Process | Reduce uncertainty | Stages from first call to completion |
| FAQ | Remove objections | Fees, timelines, planning, what to prepare |
| Contact / Enquire | Capture the lead | The enquiry form (section 5.2), phone, email, map |
| Landing pages | Ad destinations | Single-purpose pages per service or area with form above the fold |
| Legal | Required | Privacy policy, cookie notice, terms |

### 5.2 Enquiry form (the core conversion tool)

A short multi-step form, with progress indicator, saved partial entries and mobile-first layout.

| Step | Fields |
| --- | --- |
| 1. Project | Project type (select), short description |
| 2. Site | Postcode or address, property type, planning status (not started, in progress, approved) |
| 3. Budget and timing | Approximate budget range, ideal start date |
| 4. Contact | Name, email, phone, preferred contact method, consent checkbox for reply and follow-up |

Requirements:

- Validate every field client-side and server-side.
- Save a partial lead after step 2 so abandoned forms can be followed up when consent is given.
- Hidden fields capture UTM parameters, ad click IDs, landing page and referrer.
- Success screen shows what happens next and expected reply time.
- Accessible: keyboard operable, labelled, error messages announced.

### 5.3 AI enquiry assistant

- Floating chat widget, opt-out friendly, loads after first interaction.
- Answers only from the practice's own approved content (services, process, FAQ, service areas). If unsure, it offers to take the visitor's details.
- Can collect a lead conversationally, then submits the same payload as the form.
- Can offer consultation slots when a calendar is connected.
- Guardrails: no fee quotes unless provided in config, no legal or planning advice, no promises about outcomes, clear escalation to a human.
- Every conversation is stored against the lead and viewable in the dashboard.

### 5.4 SEO and performance

- Server-rendered pages, semantic markup, per-page titles and meta descriptions.
- Structured data for local business and professional service.
- XML sitemap, robots file, canonical URLs, clean slugs.
- Google Business Profile linked, NAP consistency.
- Image optimisation through Cloudinary; lazy loading; modern formats.
- Core Web Vitals targets: LCP under 2.5s, CLS under 0.1, INP under 200ms on mobile.

### 5.5 Design system

- Tone: editorial, calm, confident. Generous whitespace, large imagery, restrained palette.
- Tokens: 2 to 3 brand colours plus neutrals, one display and one text typeface, 8-point spacing scale, consistent radius and shadow.
- Components: hero, project card, gallery, section header, testimonial, process steps, accordion FAQ, form steps, buttons, nav, footer, toast, chat widget.
- Dark and light mode optional per brand; default light.

## 6. Functional requirements: client dashboard (CRM and lead engine)

Access at `/admin` behind authentication. Mobile-first because owners are often on site.

### 6.1 Views

| View | Purpose |
| --- | --- |
| Inbox / Pipeline | Kanban board and list view of enquiries by status, with filters by source, score, date, owner |
| Lead detail | Full enquiry, score breakdown, timeline of activity, notes, tasks, messages, chat transcript, attachments |
| Today | Enquiries needing action: new, unanswered, follow-ups due |
| Projects | Manage portfolio entries (add, edit, reorder, publish) without code |
| Templates | Reply and follow-up email templates with merge fields |
| Reports | Enquiries by week, source, qualified rate, response time, win rate |
| Settings | Business details, service areas, notification routing, team users, integrations |

### 6.2 Lead record

Fields: contact details, project details, source and campaign data, score, qualification status, pipeline status, owner, tags, notes, tasks, activity log, consent record.

Actions: change status, assign, add note, create task, send templated email, mark qualified or not, merge duplicates, archive, export.

### 6.3 Qualification and scoring

Each enquiry gets a score from 0 to 100, calculated by a configurable function.

| Signal | Weight (default) |
| --- | --- |
| Budget in target range | 25 |
| Location inside service area | 20 |
| Timeline within 12 months | 15 |
| Planning status known or progressing | 10 |
| Project type matches services | 15 |
| Complete contact details and valid phone | 10 |
| Detailed description (over 20 words) | 5 |

- **Qualified** means score of 60 or above, passes spam checks, is not a duplicate within 30 days, and is not flagged as supplier or job-seeker.
- Staff can override qualification manually with a reason. Every override is logged.
- The **qualified count is the payment trigger** (10 qualified enquiries). It must be consistent, auditable and visible to the client and to Buildation.

### 6.4 Automations

| Trigger | Action | Timing |
| --- | --- | --- |
| New enquiry | Auto-reply to enquirer (confirm receipt, expected reply time, next step) | Within 60 seconds |
| New enquiry | Alert to owner by email, push and WhatsApp (if enabled) with summary and score | Within 60 seconds |
| Enquiry unanswered | Reminder to owner | After 2 hours, then 24 hours |
| Consultation booked | Confirmation and reminder to enquirer | On booking, 24 hours before |
| No decision after proposal | Follow-up email to enquirer (if consented) | Day 3, day 7, day 14 |
| Abandoned partial form | Single reminder email (if consented) | After 1 hour |
| Won or lost | Review or feedback request (if enabled) | 7 days after |

All automations are templated, editable by the client, loggable and can be switched off per lead.

### 6.5 Notifications and roles

| Role | Permissions |
| --- | --- |
| Owner | Everything in the deployment, user management, settings |
| Staff | Leads, tasks, templates, projects; no user management |
| Viewer | Read only |
| Buildation admin | Support access with audit logging, removable at handover |

### 6.6 Opportunity Feed (Apify-powered)

The dashboard includes a private feed of outside opportunities, pulled automatically by Apify actors, so the practice can reach out personally and bid instead of waiting for inbound enquiries.

**Sources (configurable per niche; any Apify actor can be added through config):**

| Source | What it gives | How it is pulled | Best for |
| --- | --- | --- | --- |
| Public tenders (Contracts Finder, Find a Tender) | Architecture and design tenders with buyer, value, deadline, documents | Official feeds or APIs first, Apify actor as fallback | Bidding |
| Planning applications (council portals, aggregated feeds) | New householder and commercial applications, refusals, withdrawals | Apify actors or planning data feeds | Reaching applicants who need design help or a redesign |
| Property and land listings (Rightmove, Zoopla, OnTheMarket and similar) | New listings with extension or conversion potential, renovation projects | Apify actors | Reaching developers, agents and owners |
| Custom source | Any site or dataset with an Apify actor | Config entry: actor ID, input, schedule, field mapping | Niche-specific needs |

**Requirements:**

1. **Feed page:** list and map view, filters (distance from the practice, project type, value, deadline, source), saved searches, and status (new, saved, contacted, bidding, won, passed).
2. **Match score (0 to 100):** based on service fit, location, value range and keywords from the practice's settings. Opportunities at 80 or above trigger an instant alert; all new items go into a daily digest email.
3. **Opportunity detail:** summary, source link, key data, public contact details, documents, and a deadline countdown.
4. **Personal outreach:** one click turns an opportunity into an outbound lead in the CRM, with a one-to-one email template (merge fields filled from the opportunity), a follow-up task, and logging in the activity timeline. Sending is one by one, capped at 20 a day per user, with the practice's own sender address. No bulk blasting in version 1.
5. **Bid tracker (tenders):** bid or no-bid decision, requirements checklist, document links, internal owner, submission date and outcome, with reminders at 7, 3 and 1 days before the deadline.
6. **AI bid helper:** drafts a response outline and cover note from the practice's profile and past projects. A person edits and submits. It never submits anything itself.
7. **Health view:** last run time, items found, failures and Apify cost per run, visible to Buildation in the agency console.

**How it works:**

1. Apify Scheduler runs each actor on its schedule (tenders daily, planning twice daily, listings daily).
2. An Apify webhook calls a signed Cloud Function, `ingestOpportunities`.
3. The function normalises items to one schema, removes duplicates by source and source ID, geocodes the location, scores the match and writes to `opportunities`.
4. Alerts and digests fire from the new records. Expired items are archived after 90 days.

Stack addition: Apify (actors, scheduler, webhooks, API token held as a secret). Apify usage is billed separately, so set a monthly run and cost cap per client and include it in the running costs you quote.

**Guardrails:**

- Prefer official feeds and APIs. Scraping listing portals can breach their terms and break when the sites change, so treat those sources as best-effort and swappable.
- Store and use only contact details that are public and relevant to the practice's business, keep an outreach log, and honour opt-outs.
- Show the source and the date of each item so the practice can verify before acting.

**Niche adaptation:** architects see tenders, planning applications and developer listings. Loft and extension firms see local planning approvals for lofts and extensions, housing association and council repair or refurbishment tenders, and listings with conversion potential.

**Acceptance:**

1. A scheduled actor run populates the feed within 15 minutes of completion.
2. Duplicate items across runs do not create duplicate records.
3. Match scores respect the configured weights on 10 test items.
4. An opportunity converts to an outbound lead with its history intact.
5. Deadline reminders fire at 7, 3 and 1 days.
6. A failed actor run raises an alert in the agency console.

## 7. Functional requirements: agency console

A lightweight internal app for Buildation staff.

| Feature | Detail |
| --- | --- |
| Client list | Each deployment with status: preview, building, live, handed over |
| Milestone tracker | Preview sent, deposit paid, build started, launch date, day counter (1 to 90), qualified enquiry count, balance trigger status, balance paid, handover complete |
| Trigger engine | Automatically flags when a client reaches 10 qualified enquiries or day 90 and prompts the balance invoice |
| Campaign dashboard | Ad spend, clicks, enquiries, cost per enquiry, per client, pulled from ad platform reports or entered weekly |
| Health checks | Site up, form working, auto-reply sending, last enquiry received, error count |
| Provisioning | Create a new deployment from the template with a form: client name, niche, brand, domain |
| Preview generator | Produce a draft site from minimal inputs (see section 9) |
| Handover checklist | Steps and status for ownership transfer |
| Activity log | Every administrative action recorded |

Privacy rule: the console stores counts and summaries only. It does not store enquirer personal details.

## 8. Data model (Firestore, per deployment)

| Collection | Key fields |
| --- | --- |
| `settings/business` | name, contact, serviceAreas, openingHours, notificationRouting, nicheConfig |
| `users/{uid}` | email, name, role, createdAt, lastLogin |
| `projects/{id}` | title, slug, type, location, year, summary, details, images\[\], featured, order, published |
| `services/{id}` | title, slug, description, process\[\], order, published |
| `leads/{id}` | status, score, qualified, source, utm{}, name, email, phone, projectType, description, postcode, planningStatus, budgetRange, timeline, contactPreference, consent{}, ownerId, tags\[\], createdAt, updatedAt, firstResponseAt |
| `leads/{id}/activities/{id}` | type (note, status-change, email-sent, call, chat), actor, content, timestamp |
| `leads/{id}/messages/{id}` | direction, channel, subject, body, status, timestamp |
| `tasks/{id}` | leadId, title, dueAt, assigneeId, done |
| `templates/{id}` | name, channel, subject, body, mergeFields\[\] |
| `chats/{id}` | sessionId, leadId, messages\[\], createdAt |
| `dailyStats/{date}` | visits, formStarts, enquiries, qualified, spend, clicks |
| `auditLogs/{id}` | actor, action, target, timestamp |

Opportunity Feed collections: `opportunities/{id}` (source, sourceId, title, summary, location, geo, value, deadline, contacts\[\], url, documents\[\], matchScore, status, linkedLeadId, firstSeenAt, expiresAt), `opportunityRuns/{id}` (actorId, startedAt, itemCount, status, cost), `savedSearches/{id}` (filters, alert settings) and `bids/{id}` (opportunityId, decision, checklist\[\], submittedAt, outcome).

Security rules:

- Public can create a lead through the server endpoint only, never write directly.
- Authenticated users read and write only within their role.
- Custom claims set role; rules check claims.
- Personal data fields are never logged to analytics.

## 9. Preview generator (speed is the sales weapon)

Goal: a convincing draft of a prospect's site in under 2 hours.

Inputs (collected on the call or from public sources with permission): practice name, location, project types, 3 to 6 projects with images, short bio, brand colour and logo if available.

Process:

1. Run the provisioning script with the client folder and niche config.
2. Seed content from a simple spreadsheet or form.
3. Generate a staging URL with a `Preview draft` banner and no indexing.
4. Seed a sample enquiry and a working demo form, so the live walkthrough shows the full flow.
5. Log the preview in the agency console.

Rules: use fictional images and text unless the content is public or the prospect has agreed to its use. Preview sites are marked no-index and expire after 14 days.

## 10. Ad and tracking requirements

- Landing pages per service and area with form above the fold and the same enquiry form.
- Conversion events: `form_start`, `form_step`, `lead_submitted`, `qualified_lead`, `call_click`, `whatsapp_click`.
- Google Ads conversion on `lead_submitted`, with `qualified_lead` imported as an offline conversion where possible.
- Meta Pixel and server-side events as backup.
- UTMs and click IDs stored on every lead.
- Weekly report generated from `dailyStats` and sent to the client.
- Cookie consent banner that respects the visitor's choice before loading marketing tags.

## 11. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Performance | Mobile LCP under 2.5s; dashboard interactive under 3s on 4G |
| Availability | 99.5% target; uptime alert to Buildation within 5 minutes |
| Security | HTTPS everywhere, role-based access, server-side validation, rate limiting, secrets in environment variables, dependency scanning |
| Privacy | Consent captured and stored with each lead; data retention setting; export and delete lead on request |
| Accessibility | WCAG 2.2 AA for public site and dashboard |
| Browser support | Latest two versions of Chrome, Safari, Edge, Firefox; iOS and Android browsers |
| Backups | Daily Firestore export; restore tested before launch |
| Observability | Error tracking, function logs, failed-email alerts |

## 12. Build plan

Estimates assume a small team working in parallel. Adjust to your actual capacity.

| Phase | Scope | Rough duration |
| --- | --- | --- |
| 0. Foundations | Repo, config schema, design tokens, CI, staging setup | 3 to 4 days |
| 1. Public site | Home, projects, project detail, services, about, FAQ, contact, SEO, responsive | 7 to 10 days |
| 2. Enquiry engine | Multi-step form, server endpoint, validation, spam protection, scoring, lead storage | 5 to 7 days |
| 3. Automations | Auto-reply, owner alerts, reminders, follow-up sequences, templates | 4 to 6 days |
| 4. Dashboard | Auth, pipeline, lead detail, today view, projects admin, templates, settings | 8 to 10 days |
| 5. AI assistant | Grounded chat, lead capture, transcript storage, guardrails | 4 to 5 days |
| 6. Agency console and provisioning | Client list, milestones, trigger engine, preview generator, handover tools | 6 to 8 days |
| 7. Tracking and QA | Events, reports, testing, performance and accessibility pass | 4 to 5 days |
| 8. Demo deployment | Demo architect site with fictional content and recorded walkthrough | 2 to 3 days |

Total template build: roughly 6 to 8 weeks with a small team. After that, each client deployment should take 3 to 5 working days of configuration and content.

The Opportunity Feed adds roughly 6 to 8 days. Build it as version 1.1, starting with two sources (tenders and planning applications), then add listings once the first two run reliably.

### Release slicing

- **Version 1 (sell-ready):** phases 0 to 4, plus a basic preview generator and a manual milestone sheet. Enough to demo and deliver.
- **Version 1.1:** AI assistant, agency console trigger engine, reports.
- **Version 2:** loft and extension features (missed-call text-back, review requests, quote tracker), calendar booking, multi-user notifications.

## 13. Acceptance criteria

The delivery acceptance checklist is also what you show the client at handover.

1. Every page loads under the performance targets on mobile.
2. A test enquiry submitted through the form creates a lead within 5 seconds.
3. The enquirer receives the auto-reply within 60 seconds.
4. The owner receives an alert within 60 seconds on each enabled channel.
5. The lead score matches the configured weights for 10 test cases.
6. Spam submissions (honeypot filled, repeated submissions) do not count as qualified.
7. Status changes, notes and tasks save and appear in the activity timeline.
8. Reminder emails fire at the configured intervals in a test run.
9. The AI assistant answers from approved content and refuses out-of-scope questions.
10. Role permissions behave as specified for owner, staff and viewer.
11. Tracking events appear in GA4 and the ad platform test mode.
12. The agency console counts qualified enquiries correctly and flags the trigger.
13. A restore from backup works in staging.
14. The handover export runs end to end on a test deployment.

## 14. Handover procedure

1. Final invoice paid.
2. Transfer domain and DNS control.
3. Transfer or hand over hosting and Firebase project ownership and billing to the client.
4. Transfer ad accounts, analytics and Google Business Profile access.
5. Remove Buildation admin access, except a support role the client explicitly approves.
6. Deliver documentation, credentials in a password manager share, and a recorded walkthrough.
7. Run a 30-minute handover call.
8. Start the 30-day bug-fix window.

## 15. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Template takes longer than planned | Release version 1 first and sell from the demo while building later features |
| Spam inflates the qualified count | Honeypot, Turnstile, scoring threshold, manual override with audit log |
| Ads under-deliver, balance dispute | Objective trigger written into the agreement, weekly reports, optimisation log |
| Messaging channels need approval (WhatsApp, UK numbers) | Start with email and push, add messaging in version 1.1 |
| AI assistant says something wrong | Grounded answers only, strict scope, human escalation, transcript review |
| Data protection obligations | Consent stored per lead, data retention setting, export and delete tools, standard privacy notice |
| Single point of failure (you) | Document everything, keep the template repo clean, train one team member on deployment |

## 16. Open questions to decide before build

1. Hosting: Vercel or Firebase App Hosting for production?
2. Which email provider and sending domain per client?
3. WhatsApp from day one, or email and push only?
4. Will you offer calendar booking in version 1, and with which tool?
5. Do you want the agency console in version 1 or a spreadsheet for the first three clients?
6. Who on your team owns design, frontend, backend and QA?

## 17. Integrations layer (extends sections 6.6 and 8)

This section defines how every outside data source plugs into the product without breaking it, and how the data is turned into premium features for the client: opportunity intelligence, site insights and verified, scored enquiries.

### 17.1 Design principles

1. **Ports and adapters.** The core app never imports a vendor SDK or actor name. It depends on four small interfaces, and each provider is an adapter that implements one of them.
2. **Canonical schemas.** Every provider's output is converted to one internal, versioned schema before it touches the database. Providers can change without the app noticing.
3. **Fail soft.** A failing provider degrades a feature (a missing badge, a stale feed). It never breaks the form, the dashboard or the lead flow.
4. **Config, not code.** Providers are switched on, ordered and capped in the client's config file. Adding a provider needs no change to core code.
5. **Cost and consent aware.** Every call is metered and capped. Providers that return personal data are off by default and flagged.

### 17.2 Package layout

```
/packages/integrations
  /core          interfaces, canonical schemas (zod), registry, runner
  /reliability   retry, timeout, circuit breaker, rate limiter, cache, metering
  /providers     one folder per provider: adapter.ts, manifest.json, fixtures/, tests/
  /pipeline      ingest, normalise, validate, enrich, score, route
  /testing       fixture recorder, contract test harness, fault injection
```

### 17.3 The four interfaces

| Interface | Purpose | Core methods |
| --- | --- | --- |
| `OpportunitySource` | Pulls tenders, planning applications and listings | `fetch(params)` returns raw items; `normalise(raw)` returns a canonical `Opportunity` |
| `Enricher` | Adds facts about a postcode, property, company or place | `enrich(entity)` returns an `EnrichmentResult` with value, confidence, source and fetchedAt |
| `Validator` | Checks an email, phone or postcode | `validate(value)` returns `valid`, `invalid` or `unknown` with a reason |
| `Guard` | Blocks abuse at the form | `verify(token, request)` returns pass or fail |

Every adapter exports a `manifest.json`:

```
{
  id: 'planning.memo23',
  type: 'source',
  version: '1.0.0',
  vendor: 'apify',
  personalData: false,
  defaultEnabled: true,
  rateLimit: { requests: 60, perSeconds: 60 },
  cacheTtlHours: 12,
  costModel: 'per-result',
  requiredSecrets: ['APIFY_TOKEN']
}
```

### 17.4 Canonical schemas (version 1)

| Schema | Key fields |
| --- | --- |
| `Opportunity` | id, kind (tender, planning, listing), source, sourceId, title, summary, address, postcode, geo, value, currency, deadline, status, buyerOrApplicant, agent, contacts\[\], url, documents\[\], tags\[\], schemaVersion, firstSeenAt |
| `Enrichment` | entityId, entityType, provider, field, value, confidence, fetchedAt, expiresAt |
| `ValidationResult` | field, status, reason, provider, checkedAt |
| `ProviderRun` | provider, startedAt, durationMs, itemsIn, itemsOut, itemsRejected, status, cost, error |

Rules: required fields are kept to a minimum (id, kind, source, title, firstSeenAt). Unknown fields are ignored. Missing optional fields are allowed. An item that fails validation is quarantined in `failedItems` and never crashes the run. Raw payloads are stored for 30 days so any run can be replayed after a normaliser fix.

### 17.5 Reliability layer

| Mechanism | Behaviour |
| --- | --- |
| Timeouts | 10s for APIs, run-level timeout for actors |
| Retries | Up to 3, exponential backoff with jitter, only for retryable errors |
| Circuit breaker | Opens after 5 consecutive failures, retries after a cooling period, shows `degraded` in health view |
| Rate limiter | Per provider, matched to the manifest |
| Fallback chain | Ordered per capability, for example tenders: primary actor, then fallback actor |
| Cache | Enrichment results cached by provider TTL to cut cost and latency |
| Idempotency | Dedupe key per item (source plus sourceId plus content hash) |
| Dead-letter queue | `failedItems` with error, payload and retry count, reviewable in the agency console |
| Kill switch | Per provider and per client in config, effective without a deploy |
| Metering | `integrationUsage/{yyyy-mm}` per provider with soft alert at 80 percent and hard stop at 100 percent of the monthly cap |

### 17.6 Drift protection (actors break when sites change)

1. **Contract tests** run in CI against recorded fixtures for every provider.
2. **Nightly canary:** one small live run per enabled source, validated against the schema.
3. **Completeness monitor:** the non-null rate per field is tracked per run. If a key field drops by more than 20 percent against its 7-day average, the provider is flagged `degraded` and the agency console is alerted.
4. **Automatic fallback** to the next provider in the chain when a primary is degraded.
5. **Replay:** after fixing a normaliser, re-run it on stored raw payloads without calling the provider again.

## 18. Provider catalogue

Prices and limits change. Confirm each before build.

### 18.1 Opportunity sources (Apify actors)

| Provider ID | Actor | Role | Default |
| --- | --- | --- | --- |
| `tenders.fetchwerk` | `fetchwerk/uk-tenders-scraper` | Primary UK tenders (Find a Tender and Contracts Finder), CPV and keyword filters | On |
| `tenders.best_apis` | `best_apis/government-tenders-scraper` | Fallback tenders, adds EU TED, new-since-last-run mode | Fallback |
| `planning.memo23` | `memo23/uk-planning-applications-scraper` | Primary planning feed, all councils through PlanIt | On |
| `planning.blackfalcondata` | `blackfalcondata/planit-org-uk-scraper` | Incremental watcher for council or radius alerts, fallback for the primary | Fallback |
| `planning.scrapersdelight` | `scrapersdelight/uk-planning-applications-scraper` | Adds the agent firm behind each application, used to tell whether an applicant already has an architect | On |
| `planning.spotless` | `spotless_studios/uk-planning-applications-scraper` | Applicant and agent contact details | **Off by default, personal data** |
| `listings.webdatatools` | `webdatatools/rightmove-scraper` | Property listings with agent details | Off, optional module |
| `listings.devilscrapes` | `devilscrapes/rightmove-uk-property` | Fallback listings with detail-page enrichment | Off, optional module |

CPV defaults for architecture: 71200000 (architectural and related services), 71220000 (architectural design services), 71000000 (architectural, engineering and planning services).

### 18.2 Enrichers, validators and guards

| Provider ID | Service | Type | Used for | Cache |
| --- | --- | --- | --- | --- |
| `company.companieshouse` | Companies House API (free, key required) | Enricher | Company status, age, directors, filings; qualifies developer and commercial leads | 24 hours |
| `geo.postcodesio` | Postcodes.io (free, no key) | Enricher and Validator | Validate postcode, borough, ward, coordinates, service-area check | 30 days |
| `property.landregistry` | HM Land Registry price paid data | Enricher | Local sold prices as a budget indicator | Monthly import |
| `property.epc` | EPC open data | Enricher | Property type, age, rating, retrofit potential | 90 days |
| `planning.constraints` | planning.data.gov.uk | Enricher | Conservation area, listed building, green belt and flood flags | 30 days |
| `places.google` | Google Places API | Enricher | Practice or competitor rating, review count, website presence for teardowns and prospecting | 7 days |
| `places.apify` | Apify Google Maps scraper | Source (batch) | Bulk prospecting of architecture and loft firms, fallback for Places API | On demand |
| `validate.email` | ZeroBounce or NeverBounce, switchable | Validator | Email validity, disposable and risky addresses | 90 days |
| `validate.phone` | Twilio Lookup | Validator | Phone validity and line type | 90 days |
| `guard.turnstile` | Cloudflare Turnstile | Guard | Bot protection on forms and chat | None |

Access notes to confirm before build: Companies House applies a request limit per API key. EPC access has changed routes in the past, so check the current official service. Land Registry data is best imported monthly rather than queried per lead.

## 19. Enrichment and qualification pipeline

Flow for every entity: **ingest, normalise, validate, enrich, score, route.**

### 19.1 Inbound enquiry (runs within seconds of submission)

1. **Guard:** Turnstile token verified before the lead is accepted.
2. **Validate:** email (`validate.email`), phone (`validate.phone`), postcode (`geo.postcodesio`).
3. **Enrich:** coordinates and borough, constraint flags (`planning.constraints`), property type and rating (`property.epc`), local price context (`property.landregistry`).
4. **Score:** the base score from section 6.3 plus the signals below.
5. **Route:** owner alert shows the score, the badges and the top two insights.

The auto-reply and owner alert are sent first and are never blocked by enrichment. Enrichment finishes asynchronously and updates the lead record.

### 19.2 Added scoring signals (configurable weights, total capped at 100)

| Signal | Default weight |
| --- | --- |
| Email and phone both validated | +5 |
| Disposable or invalid email | Marks as spam risk, excluded from qualified count |
| Site in a conservation area or listed building (architect niche) | +5 |
| Local price context supports the stated budget | +5 |
| Registered company with active status (commercial and developer leads) | +5 |

Weights live in config and differ by niche. Every score has a visible breakdown.

### 19.3 Opportunity enrichment

| Kind | Enrichment | Signals shown |
| --- | --- | --- |
| Planning | Geocode, constraint flags, agent present or not, status | No agent, refused or withdrawn status, extension or conversion keywords |
| Tender | CPV match, value, deadline, buyer | Value fit, days to deadline, repeat buyer |
| Listing | Geocode, EPC, price against area median, agent details | Extension potential keywords, age of property, price band |
| Business (prospecting) | Companies House status, Google rating, review count, website check | Weak website, few reviews, active company |

### 19.4 What the client sees (premium value)

- **Site insights card** on every lead: borough, constraint chips, property type and rating, local price context, validity badges. All figures show their source and date and are labelled indicative.
- **Opportunity Feed** with match scores, no-agent and refused-application filters, deadline countdowns and the bid tracker from section 6.6.
- **Verified lead badge** so the owner knows which enquiries are real before replying.
- **Competitor view** for the practice's area: ratings, review counts and website presence of nearby firms.
- **Weekly intelligence email:** top five opportunities, new local approvals and refusals, and enquiries awaiting a reply.

## 20. Testing and release for integrations

| Test | What it proves |
| --- | --- |
| Contract tests | Every adapter returns valid canonical objects from recorded fixtures |
| Fault injection | Timeout, 429, 500, malformed JSON and empty responses degrade gracefully, never crash |
| Fallback test | Disabling the primary actor switches the feed to the fallback within one run |
| Idempotency test | Re-running the same dataset creates no duplicates |
| Budget test | The hard cap stops further calls and raises an alert |
| Privacy test | Providers flagged `personalData` store nothing when disabled in config |
| Load test | 1,000 opportunities ingest and score in under 2 minutes |
| Replay test | A normaliser fix reprocesses stored raw payloads correctly |

### Adding a new provider (no core changes)

1. Create `/providers/<id>` with `adapter.ts` and `manifest.json`.
2. Record fixtures from a real call.
3. Write the contract test.
4. Add the provider to the `integrations` block of a client config.
5. Enable on staging, watch one scheduled run, then enable on production.

## 21. Configuration, cost and build plan

### 21.1 Client config block

```
integrations: {
  tenders:  { chain: ['tenders.fetchwerk','tenders.best_apis'], schedule: 'daily', cpv: ['71200000','71220000'], monthlyCapGBP: 15 },
  planning: { chain: ['planning.memo23','planning.blackfalcondata'], enrich: ['planning.scrapersdelight'], schedule: 'twice-daily', radiusKm: 30, monthlyCapGBP: 30 },
  listings: { enabled: false, chain: ['listings.webdatatools','listings.devilscrapes'], monthlyCapGBP: 15 },
  enrichers: ['company.companieshouse','geo.postcodesio','property.landregistry','property.epc','planning.constraints'],
  validators: { email: 'validate.email', phone: 'validate.phone' },
  guard: 'guard.turnstile',
  places: { primary: 'places.google', fallback: 'places.apify' },
  personalDataProviders: false
}
```

### 21.2 Secrets (per deployment, server side only)

`APIFY_TOKEN`, `COMPANIES_HOUSE_KEY`, `EPC_CREDENTIALS`, `GOOGLE_PLACES_KEY`, `EMAIL_VALIDATION_KEY`, `TWILIO_SID`, `TWILIO_TOKEN`, `TURNSTILE_SECRET`, `WEBHOOK_SIGNING_SECRET`. Never exposed to the browser bundle. All provider calls run in Cloud Functions.

### 21.3 Retention

| Data | Retention |
| --- | --- |
| Raw provider payloads | 30 days |
| Opportunities | 90 days after expiry, then archived |
| Enrichment results | Until their TTL, then refreshed on demand |
| Contact details from opportunity sources | Off by default; if enabled, stored only with an outreach log and deleted on request |

### 21.4 Added build phases

| Phase | Scope | Rough duration |
| --- | --- | --- |
| 6a. Integration core | Interfaces, schemas, registry, reliability layer, metering, health view | 5 to 6 days |
| 6b. Wave 1 providers | Tenders, primary planning, Companies House, Postcodes.io | 5 days |
| 6c. Wave 2 providers | Land Registry, EPC, planning.data.gov.uk, Google Places, email and phone validation, Turnstile | 6 to 7 days |
| 6d. Intelligence UI | Site insights card, verified badges, competitor view, weekly intelligence email | 4 to 5 days |
| 6e. Wave 3 (optional) | Listings providers, planning contact provider behind the consent switch | 3 days |

This adds roughly 3 to 4 weeks to the template build. It can ship in stages: wave 1 and the insights card are enough to sell the premium tier; the rest follows without touching core code.

### 21.5 Acceptance criteria

1. All providers in the catalogue load from config without code changes.
2. Disabling any single provider leaves the form, auto-reply, dashboard and scoring working.
3. A simulated actor failure falls back to the next provider in the chain.
4. A malformed item lands in `failedItems` and the run continues.
5. The completeness monitor flags a simulated field drop within one run.
6. The monthly cap stops spending and alerts the agency console.
7. A new test provider is added following the checklist with no edits to `/core`.
8. Every enrichment value shows its source and fetch date in the UI.
