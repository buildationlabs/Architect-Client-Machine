# The Architect Client Machine — Page Architecture & UX Guide

> **Document Version**: 1.0.0  
> **Target Audience**: Product Designers, Frontend Engineers, Practice Principals (Owners), Studio Managers, and Buildation Labs Platform Administrators.  
> **Source of Truth**: PRD & Architecture Specification (`ARCHITECTURE.md`, `PLAN.md`).

---

## 1. Architectural Inventory: What Is Clipped vs. What Should Be Separated

Currently, the application architecture relies heavily on **in-memory tab switching** within large monolithic components rather than dedicated Next.js App Router subroutes. Below is the mapping of what is currently bundled together, the root causes, and the recommended route structure.

### Route Architecture Comparison Matrix

| Experience / View | Current State in Codebase | Recommended Distinct Route | Root Cause of Clipping |
| :--- | :--- | :--- | :--- |
| **Executive Dashboard & Milestones** | Clipped inside tab in `packages/ui/admin-operations-console.tsx` | `/admin/dashboard` | Conditional `activeSection === 'dashboard'` inside a single 69KB component |
| **CRM Leads & Kanban Pipeline** | Clipped inside tab in `packages/ui/admin-operations-console.tsx` | `/admin/leads` | Conditional `activeSection === 'leads'` |
| **Lead Detail & Site Insights** | Inline modal / expandable drawer in table | `/admin/leads/[id]` | Deep dossiers with Land Registry & EPC data squeezed into table rows |
| **Outbound Lead Generator (Apify)** | Clipped inside tab in `packages/ui/admin-operations-console.tsx` | `/admin/opportunities` | Conditional `activeSection === 'generate-leads'` |
| **Practice Switcher & Client Fleet** | Clipped inside tab in `packages/ui/admin-operations-console.tsx` | `/admin/clients` | Clipped alongside single-client CRM view |
| **Headless CMS Studio** | Embedded tab & separate `/admin/cms` | `/admin/cms` | Redundancy between console tab and standalone page |
| **Weekly Reports & Analytics** | Clipped inside tab in `packages/ui/admin-operations-console.tsx` | `/admin/reports` | Conditional `activeSection === 'reports'` |
| **System Audit Log** | Stub route `/admin/audit` merely forwards to `?tab=audit-log` | `/admin/audit` | Loads entire operations console memory tree for one log view |
| **Practice Settings & API Safeguards** | Clipped inside tab in `packages/ui/admin-operations-console.tsx` | `/admin/settings` | Conditional `activeSection === 'settings'` |
| **Project Scope / Feasibility Finder** | Docked inside Home page hero section | `/feasibility` or `/calculator` | High-value interactive scoping tool trapped inside hero |
| **4-Step Enquiry Engine** | Clipped into one long client form component | `/contact` (with persistent step state) | Multi-step form without dedicated recovery or sub-step URLs |
| **Enquiry Submission Success Portal** | Inline conditional state in `enquiry-form.tsx` | `/contact/confirmation` | Next steps and file upload dropzone disappear on refresh |
| **Service Category Landers** | All RIBA stages & services stacked in `/services` | `/services/[slug]` | High-intent SEO pages (e.g. Heritage Consents, Lofts) stacked together |

---

## 2. Visitor Experience (UX) Guide

The visitor is typically a **homeowner planning a £250k–£2M+ major renovation/new build**, an **investor**, or a **commercial developer**. They seek aesthetic alignment, planning authority competence (conservation areas, local boroughs), and transparent process governance.

```mermaid
flowchart LR
    A["Home Page (/)"] --> B["Feasibility / Scope Finder"]
    A --> C["Portfolio Archive (/projects)"]
    C --> D["Case Study (/projects/[slug])"]
    A --> E["Services & RIBA (/services)"]
    A --> F["Process Roadmap (/process)"]
    A --> G["Studio Story (/about)"]
    B --> H["4-Step Enquiry Engine (/contact)"]
    D --> H
    H --> I["Confirmation & Portal (/contact/confirmation)"]
```

---

### Page V-1: Home & Studio Entrance (`/`)
* **Visitor Intent**: Evaluate aesthetic alignment, geographic authority (London boroughs / local planning knowledge), and credibility within 10 seconds.
* **Core UX Flow**:
  1. **Full-Bleed Architectural Hero**: High-impact editorial photography and architectural line plates with a restrained typography palette (`Cormorant Garamond` & `Plus Jakarta Sans`).
  2. **Editorial Bento Grid**: Highlights core studio ethos, years of chartered practice, and local planning approval rates.
  3. **Curated Showcase**: A 6-card grid with high-resolution plates showing completed commissions and guide budgets.
  4. **Social Proof & Accreditations**: Verified client testimonials and RIBA Chartered Practice badges.
* **Micro-interactions**: Subtle hover parallax on architectural plates, reveal-on-scroll typography, and clean contrast transitions.

---

### Page V-2: Commission Scope & Feasibility Finder (`/feasibility` or `/calculator`)
*(Currently clipped as a 4-column widget inside the Home hero)*
* **Visitor Intent**: Self-qualify project feasibility, understand realistic budget bands for their borough, and determine which RIBA stages they need.
* **Core UX Flow**:
  1. **Interactive Selector**: Choose project typology (*Listed Heritage Townhouse*, *Contemporary Rear Extension*, *Passivhaus New Build*).
  2. **Location & Planning Selector**: Input Borough/Postcode (e.g. *Kensington & Chelsea*, *Camden*) to immediately surface local conservation area constraints.
  3. **Estimated Scope & Cost Guide**: Outputs approximate square meterage benchmarks, typical RIBA timeline (e.g., 6–9 months to tender), and recommended fee structures.
  4. **Instant Action**: One-click "Transfer Scope to Enquiry" button that pre-populates the 4-step contact engine.

---

### Page V-3: Portfolio Archive & Filter Matrix (`/projects`)
* **Visitor Intent**: Find proof of work matching their specific property style, conservation status, or borough.
* **Core UX Flow**:
  1. **Live Filter Matrix**: Quick filter pills by **Typology** (*Residential*, *Heritage Conservation*, *Loft Conversion*), **Borough**, and **Year**.
  2. **Real-time Search Bar**: Instantly filters cards by keyword without reloading the page.
  3. **Project Card Anatomy**: Shows architectural plate, project name, location badge, Gross Internal Area (GIA in m²), budget band, and RIBA stages completed.

---

### Page V-4: Project Deep Dive & Case Study (`/projects/[slug]`)
* **Visitor Intent**: Understand how the practice overcomes complex planning hurdles, preserves character, and executes bespoke detailing.
* **Core UX Flow**:
  1. **Hero Gallery & Lightbox**: Full-screen zoomable lightbox with architectural drawings, before/after floor plans, and material palettes.
  2. **The Architectural Brief & Statutory Challenges**: Case narrative detailing council planning objections, party wall agreements, and structural solutions.
  3. **Project Specification Dossier**: Fixed metadata sidebar (Contractor, Structural Engineer, Total GIA, Planning Authority, Duration).
  4. **Contextual Commission CTA**: "Discuss a similar project in [Borough]" linking straight to pre-filled enquiry engine.

---

### Page V-5: Services & RIBA Work Stages (`/services` and `/services/[slug]`)
*(Currently clipped into one single vertical scroll)*
* **Visitor Intent**: Discover what an architect actually does at each stage and compare full architectural service vs. planning-only or interior architecture.
* **Core UX Flow**:
  1. **Service Overview**: Detailed breakdown of offerings:
     - *Full Architectural Service (RIBA Stages 0–7)*
     - *Heritage & Listed Building Consents (Grade I & II)*
     - *Urban Infill, Feasibility & Permitted Development*
     - *Interior Architecture & Bespoke Joinery*
  2. **Stage-by-Stage Deliverables**: Clear explanations of Stage 2 Concept, Stage 3 Planning submission, Stage 4 Building Regulations & Tender Pack, and Stage 5 On-site Contract Administration.
  3. **Transparent Capex Guides**: Typical budget thresholds and fee structures (fixed vs. percentage of contract value).

---

### Page V-6: Process Roadmap & Client Journey (`/process`)
* **Visitor Intent**: Eliminate anxiety about construction overruns, contractor management, and planning rejection.
* **Core UX Flow**:
  1. **5-Stage Chronological Roadmap**:
     - *01 / Feasibility & Site Consultation* (Postcode planning audit, EPC & Land Registry check).
     - *02 / Design Evolution & Cost Model* (Spatial options, 3D visualizations, quantity surveyor review).
     - *03 / Planning & Statutory Consents* (Council submission, conservation officer liaison).
     - *04 / Technical Tender & Builder Selection* (Detailed specification, competitive tender scoring).
     - *05 / Construction & Handover* (Site inspections, sign-offs, snagging, completion certificates).
  2. **Risk Mitigation Badges**: Highlighting independent cost checks, contract administration neutrality, and professional indemnity insurance.

---

### Page V-7: Studio & Principals (`/about`)
* **Visitor Intent**: Connect with the humans behind the drawings; assess academic background, RIBA accreditation, and design philosophy.
* **Core UX Flow**:
  1. **Practice Manifesto**: Studio history, design ethos, craftsmanship, and carbon reduction commitment.
  2. **Principal & Partner Profiles**: High-res portraits, credentials (ARB, RIBA, RIAS), and past landmark projects.
  3. **Studio Culture & Awards**: Press mentions, architecture awards, and studio workshop atmosphere.

---

### Page V-8: Searchable Objection-Handling FAQ (`/faq`)
* **Visitor Intent**: Resolve specific doubts without having to call (e.g., "Do I need planning permission?", "How do architect fees work?").
* **Core UX Flow**:
  1. **Category Tabs**: *Fees & Contracts*, *Planning & Conservation*, *Timelines & Programme*, *Contractors & Tenders*.
  2. **Accordion Panels**: Authoritative explanations referencing UK building standards and standard RIBA agreements.
  3. **Helpful Escalation**: Prompt at the base: *"Have a unique property constraint? Ask our AI assistant or send us your address."*

---

### Page V-9: 4-Step Config-Driven Enquiry Engine (`/contact`)
* **Visitor Intent**: Submit a brief easily without feeling overwhelmed, with assurance that their enquiry will be answered quickly.
* **Core UX Flow**:
  - **Step 1: Project Scope**: Select work type (Extension, Renovation, New Build, Commercial) and approx. size.
  - **Step 2: Site Location**: Enter address and postcode. (*Critical: Triggers automatic background check on Conservation Area & Listed status, and performs an autosave of partial progress*).
  - **Step 3: Budget & Timeline**: Select realistic construction budget bracket and desired start date.
  - **Step 4: Contact & GDPR Consent**: Name, email, telephone, brief notes, and preferred consultation times.
* **Sub-60s Guarantee Notice**: Reassurance that an architect will review the feasibility and reply within 1 business day.

---

### Page V-10: Enquiry Confirmation & Client Portal (`/contact/confirmation`)
*(Currently clipped as an in-place success message)*
* **Visitor Intent**: Verify receipt of submission, know what happens next, and provide additional files (drawings, lease plans, sketches).
* **Core UX Flow**:
  1. **Confirmation Badge & Reference Number**: Clear acknowledgement of enquiry submission.
  2. **Next Steps Timeline**: Explains that an automated property constraint dossier is currently generating.
  3. **Direct File Dropzone**: Allows uploading estate agent floor plans, Pinterest boards, or planning notices.
  4. **Calendar Slot Booking**: Option to reserve an initial 20-minute feasibility video call.

---

### Page V-11: Conversational AI Feasibility Assistant (`ai-chat-widget.tsx`)
* **Visitor Intent**: Ask spontaneous questions at 11 PM regarding conservation guidelines or service availability without filling out a full form.
* **Core UX Flow**:
  - **Non-Intrusive Floating Trigger**: Docked neatly in the lower corner.
  - **Grounded Studio Intelligence**: Answers strictly from practice data (service areas, planning history, fee methods). Guardrailed against quoting binding fees.
  - **Smooth Lead Capture Transition**: Conversational transition: *"Would you like me to have an architect run a complimentary site feasibility review for your postcode?"*

---

## 3. Owner & Admin Experience (UX) Guide

The **Owner / Admin** experience serves three key roles:
1. **The Practice Principal / Architect**: Needs quick access to qualified leads, property insights, and score breakdowns.
2. **The Practice Manager / Administrator**: Tracks lead velocity, sends proposals, manages follow-ups, and edits website content.
3. **The Buildation Agency Platform Administrator**: Tracks the milestone trigger (10 qualified leads or Day 90), manages integration spending caps, and oversees client deployments.

```mermaid
flowchart TD
    Login["Admin Login (/admin/login)"] --> Nav["Role-Gated Shell"]
    Nav --> D["Dashboard & Milestones (/admin/dashboard)"]
    Nav --> L["CRM Leads & Kanban (/admin/leads)"]
    L --> LD["Lead Dossier (/admin/leads/[id])"]
    Nav --> O["Opportunity Hunter (/admin/opportunities)"]
    Nav --> CMS["Headless CMS Studio (/admin/cms)"]
    Nav --> R["Analytics & Speed-to-Lead (/admin/reports)"]
    Nav --> A["System Audit Trail (/admin/audit)"]
    Nav --> S["Config & API Safeguards (/admin/settings)"]
    Nav --> C["Agency Console (/admin/console)"]
```

---

### Page A-1: Role-Gated Admin Authentication (`/admin/login`)
* **Admin Intent**: Securely authenticate with role-based permissions (`owner`, `staff`, `viewer`, `buildation_admin`).
* **Core UX Flow**:
  - Clean branded login card displaying practice name and logo.
  - Multi-tenant switcher in staging/preview mode (`demo-architect` vs. `demo-loft`).
  - Session persistence with automatic redirect back to the requested sub-page.

---

### Page A-2: Executive Performance & Milestone Dashboard (`/admin/dashboard`)
*(Currently Section 1 of `admin-operations-console.tsx`)*
* **Admin Intent**: Get an immediate snapshot of practice health, conversion rates, and progress toward the 10-qualified-lead milestone.
* **Core UX Flow**:
  1. **Milestone Tracker Card**: Prominent visual counter tracking qualified leads towards the contract trigger (e.g., `7 / 10 Qualified Leads` or `Day 42 / 90`), with automated trigger status flags.
  2. **Key Metric Tiles**: Total Enquiries, Qualified Rate (%), Average Lead Score, and Median Speed-to-Lead (e.g., `14 minutes`).
  3. **Lead Velocity Chart**: 30-day graphical trend of incoming enquiries vs. qualified commissions.
  4. **Active Circuit Breaker & Adapter Health Grid**: Status badges for external services (Turnstile, Resend, Apify, Companies House, EPC).

---

### Page A-3: CRM Lead Pipeline & Kanban Matrix (`/admin/leads`)
*(Currently Section 2 of `admin-operations-console.tsx`)*
* **Admin Intent**: Review, filter, and advance incoming project leads through commission stages.
* **Core UX Flow**:
  1. **Dual View Toggle**: Switch between **Kanban Board** and **Filterable Table**.
  2. **Pipeline Columns**: *New Enquiry* → *Contacted / Discovery Call* → *Site Visit Booked* → *Proposal Issued* → *Won / Commissioned* → *Archived / Unqualified*.
  3. **Lead Cards**: Show lead score badge (0–100 with color coding), client name, project type, borough, estimated budget, and timestamp.
  4. **Quick Filters**: Filter by Score (≥60 Qualified), Borough, Project Budget, or Abandoned Partial Forms (Step 2 drop-offs).

---

### Page A-4: Deep Lead Dossier & Site Insights (`/admin/leads/[id]`)
*(Currently an expandable row/modal)*
* **Admin Intent**: Review the full automated intelligence report on a client before picking up the phone.
* **Core UX Flow**:
  1. **Lead Score Breakdown Panel**: Full transparency into the deterministic score (e.g. Budget: 25/25, Location: 20/20, Timeline: 15/15, Conservation Area: +5, Validated Phone: +5).
  2. **Site & Statutory Insights Card**: Automatically enriched data from UK statutory registers:
     - *Conservation Area & Listed Status* (Historic England / Local Plan).
     - *EPC Rating & Floor Area* (Energy Performance Register).
     - *Land Registry Price Context* (Historical neighborhood transaction values).
     - *Companies House Check* (For corporate/developer clients).
  3. **Activity Timeline & Audit Trail**: Chronological log of emails sent, auto-reply timestamps, and notes.
  4. **Manual Qualification Override**: Action to manually mark a lead as Qualified or Unqualified, requiring a mandatory justification note saved to the audit log.

---

### Page A-5: Outbound Opportunity Hunter & Lead Generator (`/admin/opportunities`)
*(Currently Section 3 of `admin-operations-console.tsx`)*
* **Admin Intent**: Proactively discover commercial tenders, planning applications submitted by unrepresented homeowners, and property listings in need of architectural extension.
* **Core UX Flow**:
  1. **Live Feed Cards**: Opportunities ingested via Apify actors (`tenders.fetchwerk`, `planning.memo23`, `listings.webdatatools`).
  2. **Opportunity Score & Filter**: Ranked 0–100 based on capex value, local borough relevance, and planning feasibility.
  3. **Outreach Quota Meter**: Visual circular gauge displaying daily personal outreach quota (strictly capped at 20/day for compliance).
  4. **1-to-1 Personal Pitch Builder**: One-click AI outline generator referencing the specific planning application or tender notice.

---

### Page A-6: In-Browser Headless CMS Studio (`/admin/cms`)
*(Currently `app/admin/cms/page.tsx` and Section 5 of `admin-operations-console.tsx`)*
* **Admin Intent**: Update portfolio projects, adjust service pricing, add testimonials, and modify FAQs without code deployments or developer assistance.
* **Core UX Flow**:
  1. **Collection Selector**: Tabs for *Projects*, *Services*, *Team & About*, *Testimonials*, and *FAQ Objections*.
  2. **Live Visual Preview & Editor**: Form fields with instant validation against canonical Zod schemas.
  3. **Draft vs. Published Toggles**: Stage new projects before publishing them to the public site.
  4. **Sanity / Contentful Synchronization**: Two-way sync indicator showing whether changes are stored locally or published to the connected headless CMS.

---

### Page A-7: Executive Analytics & Speed-to-Lead Reports (`/admin/reports`)
*(Currently Section 6 of `admin-operations-console.tsx`)*
* **Admin Intent**: Review macro-level performance metrics, download weekly executive digests, and inspect conversion bottlenecks.
* **Core UX Flow**:
  1. **Weekly Executive Digest Card**: Summarizes enquiries received, qualified conversion %, top boroughs by demand, and pipeline value.
  2. **Speed-to-Lead Benchmark**: Tracks time elapsed between enquiry submission and first human touchpoint (with targets: under 60 minutes).
  3. **Form Step Drop-Off Funnel**: Identifies where prospective clients abandon the enquiry form (Step 1 vs. Step 2 vs. Step 3).
  4. **Export Engine**: One-click CSV and PDF download of leads, milestones, and audit summaries.

---

### Page A-8: System Audit Log & Regulatory Compliance (`/admin/audit`)
*(Currently `app/admin/audit/page.tsx` using `packages/ui/system-audit-log-page.tsx`)*
* **Admin Intent**: Complete compliance transparency for UK GDPR, milestone disputes, and system diagnostics.
* **Core UX Flow**:
  1. **Chronological Event Stream**: Real-time log of every qualification override, consent timestamp, webhook dispatch, and automated email.
  2. **Security & GDPR Inspector**: Filter by consent grants, partial form purges, and IP anonymization records.
  3. **Dead-Letter Quarantine (`failedItems`)**: Review any failed external API calls or unhandled webhook payloads with retry triggers.

---

### Page A-9: Practice Configuration & Integration Safeguards (`/admin/settings`)
*(Currently Section 8 of `admin-operations-console.tsx`)*
* **Admin Intent**: Configure practice details, adjust scoring threshold weights, and set financial cost caps on API providers.
* **Core UX Flow**:
  1. **Brand & Identity Tokens**: Practice legal name, RIBA registration number, studio address, phone, and opening hours.
  2. **Scoring Weight Customizer**: Adjust baseline weights (Budget 25%, Location 20%, Planning Status 10%, etc.) and set the qualification threshold (default: 60).
  3. **Integration Keys & Spend Caps**: Set monthly GBP limits on Apify scraping and external enrichment APIs with automatic hard-stops at 100% budget.

---

### Page A-10: Multi-Client Agency Console (`/admin/console`)
*(Currently `app/admin/console/page.tsx` using `packages/ui/agency-console-manager.tsx`)*
* **Admin Intent**: Buildation Labs platform oversight across all deployed architect instances.
* **Core UX Flow**:
  1. **Client Fleet Roster**: Table of all client instances (`demo-architect`, `demo-loft`, etc.) showing launch dates, day counter, and milestone progress.
  2. **Handover Trigger Monitor**: Highlights practices that have hit 10 qualified leads or 90 days, ready for client code handover.
  3. **One-Click Prospect Preview Generator**: Trigger preview builds with sample data to showcase to prospective architect clients in under 2 hours.

---

## 4. Technical Refactoring Roadmap

To separate these clipped views cleanly without regressions:

```text
app/admin/
├── layout.tsx                  # Shared authenticated layout with persistent navigation sidebar
├── page.tsx                    # Redirects to /admin/dashboard
├── login/page.tsx              # Unauthenticated login portal
├── dashboard/page.tsx          # Standalone milestone tracker & executive KPIs
├── leads/
│   ├── page.tsx                # Standalone CRM Kanban & pipeline list
│   └── [id]/page.tsx           # Deep lead dossier & site insights
├── opportunities/page.tsx      # Standalone Apify opportunity hunter & outreach
├── cms/page.tsx                # Standalone headless CMS studio
├── reports/page.tsx            # Standalone analytics & speed-to-lead reports
├── audit/page.tsx              # Standalone immutable audit & compliance viewer
├── settings/page.tsx           # Standalone practice settings & GBP spend caps
└── console/page.tsx            # Standalone multi-tenant Buildation agency console
```

### Decoupling Phases

1. **Step 1: Create Shared Admin Layout**: Build `app/admin/layout.tsx` containing the global sidebar navigation, role indicator, and practice switcher.
2. **Step 2: Sub-route Migration**: Migrate each tab block in `admin-operations-console.tsx` into its respective sub-directory (`app/admin/dashboard`, `app/admin/leads`, etc.).
3. **Step 3: Extract Public Scoping Calculator**: Move the 4-column calculator out of `app/page.tsx` into a reusable component that powers both the hero preview and a dedicated `/feasibility` route.
4. **Step 4: Post-Submission Confirmation**: Update `enquiry-form.tsx` to redirect to `/contact/confirmation?id=[leadId]` upon completion, establishing an ongoing client portal.

