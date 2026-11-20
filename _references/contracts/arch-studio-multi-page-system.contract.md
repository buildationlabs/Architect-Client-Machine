# 12-Phase Implementation Contract: Multi-Page Arch Studio & CRM Experience

> **Document**: `_references/contracts/arch-studio-multi-page-system.contract.md`  
> **Source Mode**: `Static Inspiration Image` (`New Screens/*.png`, `Havenly`, `Brickline`, `Enova`, `Landify`)  
> **Target Framework**: Next.js 15 App Router + React 19 + Tailwind CSS + Framer Motion  
> **Dual Services Engine**:  
> - `demo-architect`: Alder & Vance Architects (RIBA Chartered, Prime Central London)  
> - `demo-loft`: Kensington Loft & Extension Studio (Design & Build Specialists)

---

### Phase 0: Ground-Truth Evidence & Archetype Classification
* **Public Site Reference**: `New Screens/service page.png`, `New Screens/projects page.png`, `New Screens/about-us page.png`, `New Screens/before & after design page.png`, `New Screens/faq page.png`, `New Screens/contact-us page.png`, and `Havenly` luxury architecture portal.
* **Admin CRM Reference**: `Brickline` lead pipeline (`media_1794842797451_7d91e182.jpg`), `Enova` / `Brickline` listings management (`media_1794842806057_9edf840d.jpg`, `media_1794842843614_e200f9fb.jpg`), and `Landify` property details (`media_1794842871568_e906a39f.jpg`).
* **Visual Focal Hierarchy**:
  1. **Top Forest Banner**: Unified deep green header (`#1E3832`) with crisp title and gold breadcrumbs.
  2. **Dual-Typography Headings**: Bold geometric sans (`Plus Jakarta Sans`) paired with warm honey-gold italic editorial serif (`Cormorant Garamond italic` in `#E2A03F`).
  3. **High-Contrast Cards**: Light warm stone (`#FAF9F5`) and white surfaces with hairline borders and asymmetric cut-corners.
  4. **Dynamic Marquee Ribbons**: Infinite flowing ticker ribbons with sunburst separators (`☀`).
  5. **Admin Pipeline & Listings**: Stage-progress tracks, metric stat cards, attention badges, interactive map pins, and task checklists.

---

### Phase 1: Spatial Architecture & Viewport Geometry
* **Public Max Width**: `max-w-[1360px]` centered with `px-4 sm:px-6 lg:px-8`.
* **Admin Max Width**: Full-width fluid responsive container with sidebar or top sub-nav navigation.
* **Grid Math**:
  - Services: 3-column responsive grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`).
  - Projects: Category pill filter strip + 2 or 3-column project cards with metadata tags and diagonal arrow buttons.
  - About Us: 18-Year experience bento card, 4-badge laurel wreath milestone grid, and 3 arched team cards.
  - Before & After: Interactive dual-view split slider with central drag handle `< >`.
  - Admin Leads: 3-column lead card overview (Showing, Budget, Financing) + split activity feed, matched listings, and tasks.
  - Admin Opportunities: Bento grid (Hero listing, Avg DOM bar chart, Needs Attention list) + multi-column listings grid.

---

### Phase 2: DOM Hierarchy & Component Blueprint
```text
Public Pages:
├── /services (PageBanner -> Kicker/Title -> 3x3 Service Cards Grid -> MarqueeTicker -> ContactQuoteSplit -> Footer)
├── /projects (PageBanner -> Kicker/Title -> Category Filter Pills -> ProjectsGrid -> MarqueeTicker -> CTA)
├── /about (PageBanner -> Video/Studio Frame -> Turning Dream Home Bento -> Award Journey -> Team Arches -> Process -> CTA)
├── /before-after (PageBanner -> Kicker/Title -> Interactive Comparison Sliders -> Consultation CTA)
├── /faq (PageBanner -> Kicker/Title -> Accordion List -> Contact Prompt -> MarqueeTicker -> ContactQuoteSplit)
└── /contact (PageBanner -> Split Form & Dark Forest Studio Box)

Admin Pages:
├── /admin/dashboard (Executive Overview, Pipeline Velocity, High-Value Opportunities)
├── /admin/leads (Brickline Style Lead Pipeline: Stages Tracker, Showing, Looking For, Financing, Activity, Matched, Tasks)
└── /admin/opportunities (Enova & Brickline Style Listings: 34 Listings, DOM Analytics, Needs Attention, Grid, Map)
```

---

### Phase 3: Design Tokens, Surface Craft & Local Brand Mapping
* **Deep Forest Green**: `#1E3832` / `#233F38`
* **Warm Honey Gold**: `#E2A03F` / `#DCA035`
* **Soft Gold Pill Background**: `#FBF3E2`
* **Surface Background**: `#FAF9F5` (Alabaster Warm Stone)
* **Surface White**: `#FFFFFF`
* **Dark Charcoal Text**: `#141413`
* **Muted Grey Text**: `#57554F`
* **Subtle Hairline Border**: `#E5E3DC`
* **Typography**:
  - Headings: `Plus Jakarta Sans` 700 + `Cormorant Garamond` *italic* 500 (`#E2A03F`)
  - Body: `Plus Jakarta Sans` 400 / 500
  - Numbers & Badges: `JetBrains Mono` / `Plus Jakarta Sans` 600

---

### Phase 4: Parameterized Content & Dual-Niche Schema Binding
* Fully dynamic based on `client=demo-architect` (Alder & Vance Architects) vs `client=demo-loft` (Kensington Loft & Extension Studio).
* Every copy string, service title, pricing tier, metric, and image dynamically adapts to the active niche.

---

### Phase 5: Initial State & Entry Choreography
* Smooth Framer Motion entry with stagger delays (`0.05s - 0.2s`).
* Before/After slider default position locked at 50%.
* Tab filters instant reactive state update with smooth layout transition.

---

### Phase 6: Interactive State Machine
* **Before/After Drag**: Pointer event tracking with clamped percentage [0%..100%].
* **Filter Switcher**: Active filter highlights in `#E2A03F` gold with dark text.
* **Lead Pipeline Stages**: Interactive stage clicking or status updating.
* **Tasks Checklist**: Interactive task completion toggling.
* **FAQ Accordion**: Single or multi-expand toggle with smooth height animation.

---

### Phase 7: Responsive Breakpoints
* **Desktop (>=1024px)**: Full multi-column grids, asymmetric offsets, split cards.
* **Tablet (768px-1023px)**: 2-column cards, stacked banners.
* **Mobile (<768px)**: Single column fluid stack with touch sliders and scrollable pill rows.

---

### Phase 8: Verification Checklist
* [x] Zero AI sparkles, blinking dots, or shimmer overlines.
* [x] Dual typography in all headings (bold sans + italic gold serif).
* [x] Both `demo-architect` and `demo-loft` niches supported seamlessly.
* [x] Full interactive before & after slider.
* [x] Clean admin CRM & Listings views matching Brickline and Enova.
