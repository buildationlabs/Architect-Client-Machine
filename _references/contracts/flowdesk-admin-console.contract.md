# 12-Phase Implementation Contract: FlowDesk Executive Admin Console

> **Document**: `_references/contracts/flowdesk-admin-console.contract.md`  
> **Source Mode**: `Static Inspiration Image` (`FlowDesk reference screenshot`)  
> **Target Framework**: Next.js 15 App Router + React 19 + Tailwind CSS + Framer Motion  
> **Dual Services Engine**:  
> - `demo-architect`: Alder & Vance Architects (RIBA Chartered Practice)  
> - `demo-loft`: Kensington Loft & Extension Studio (Specialist Design & Build)

---

### Phase 0: Ground-Truth Evidence & Archetype Classification
* **Source Reference**: `FlowDesk Executive Console` (`media_1795195659327_94c6aec3.jpg`).
* **Section Archetype**: High-Elegance White Bento Executive Dashboard & Operations Hub.
* **Visual Focal Hierarchy**:
  1. **Minimalist Off-White Shell**: Soft alabaster canvas (`#FAF9F5`), white sidebar (`#FFFFFF`) with thin hairline border (`#E5E3DC`), zero visual clutter.
  2. **Top Executive Header**: Clean greeting (*"Welcome back, Julian!"*), notifications badge, settings cog, and high-contrast pill CTA (*"+ Add New Commission"*).
  3. **4-Metric Bento Grid**: High-hierarchy numbers (32px–40px font-extrabold), minimal 2-word labels (*Total Leads*, *Active Commissions*, *Revenue Pipeline*, *Conversion Rate*), and positive change tags (*↑ 14.2% vs last month*).
  4. **Performance Velocity Split**:
     - Left (65%): Monthly revenue/pipeline volume bar chart with interactive month hover card (*May 2026: Pipeline £194,500, Contracted £128,400*).
     - Right (35%): Circular Pipeline Value Donut chart displaying total volume (*£3.26M*) partitioned by RIBA / Build stages (*Stage 5 On-Site*, *Planning Submitted*, *Feasibility Review*).
  5. **Recent Commissions Table**: Spacious rows with client avatar, project title, date, £ contract value, and clean status pills (*Stage 5 On-Site*, *Feasibility Review*, *Tender Won*, *Planning Submitted*).

---

### Phase 1: Spatial Architecture & Viewport Geometry
* **Overall Layout**: Two-column flex container: fixed-width sticky sidebar (`w-64`) + fluid scrollable main content viewport.
* **Canvas Rhythm**: `bg-[#FAF9F5] p-6 sm:p-8 lg:p-10 gap-8`.
* **Card Geometry**:
  - Border radius: `rounded-3xl` (24px).
  - Borders: `1px solid #E5E3DC`.
  - Shadows: `shadow-xs` / `shadow-sm`.
  - Padding: `p-6` to `p-8` for generous breathing room.
* **Z-Index Hierarchy**:
  - `z-0`: Canvas background.
  - `z-10`: White bento cards and chart canvases.
  - `z-20`: Floating tooltips and status dropdowns.
  - `z-30`: Sticky sidebar and top executive navigation bar.

---

### Phase 2: DOM Hierarchy & Component Blueprint
```text
FlowdeskAdminShell
├── LeftSidebar
│   ├── BrandHeader (Emblem, Practice Title, Collapse Toggle)
│   ├── QuickSearchInput (with ⌘K indicator)
│   ├── MainNavList (Dashboard, Leads & Pipeline, Planning Radar, Reports, CMS, Audit, Settings)
│   └── UserFooterProfile (Staff Avatar, Niche Switcher, Logout)
└── MainExecutiveArea
    ├── TopExecutiveBar (Welcome Back, Global Search, Notification Bell, + New Commission)
    └── ActiveScreenRouter
        ├── /admin/dashboard: ExecutiveOverview (4 KPIs, Revenue Bar Chart, Donut Chart, Commissions Table)
        ├── /admin/leads: BricklineLeadPipeline (Stage Progress Bar, Showing Card, Looking For, Activity, Tasks)
        ├── /admin/opportunities: EnovaInventoryRadar (Listing of Week, Avg DOM Chart, Map View, Listings Grid)
        └── /admin/reports: VelocityAnalytics (Revenue velocity by Borough, Conversion Funnel, Quarterly Yield)
```

---

### Phase 3: Design Tokens, Surface Craft & Brand Mapping
* **Canvas Background**: `#FAF9F5` (Soft Alabaster Stone).
* **Card Surfaces**: `#FFFFFF` (Pure White).
* **Hairline Borders**: `#E5E3DC` (Subtle Warm Hairline).
* **Primary Deep Tone**: `#1E3832` (Forest Green for Architect) / `#1A2F2B` (Loft).
* **Accent Warm Gold**: `#E2A03F` (Honey Gold highlights and active states).
* **Status Pill Palette**:
  - *Stage 5 On-Site / Closed Won*: `#ECFDF5` text `#059669` border `#A7F3D0`
  - *Feasibility Review / Negotiation*: `#FFF1F2` text `#E11D48` border `#FECDD3`
  - *Planning Submitted / In Review*: `#EFF6FF` text `#2563EB` border `#BFDBFE`
  - *Tender Won / Pre-App*: `#FFFBEB` text `#D97706` border `#FDE68A`
* **Zero AI Clichés**: No sparkles, no pulsating dots, no purple/pink neon gradients.

---

### Phase 4: Parameterized Dual-Niche Schema Binding
* **Architecture Mode (`demo-architect` - Alder & Vance)**:
  - Lead: Julian Alder & Clara Vance
  - Metric 1: 38 Active Enquiries (↑ 14% vs last month)
  - Metric 2: 14 Active Projects (↑ 4% vs last month)
  - Metric 3: £1.85M Pipeline Fee Revenue
  - Metric 4: 31% Conversion Rate
  - Projects: Canonbury Regency Villa, Richmond Green Pavilion, Highbury Townhouse Retrofit
* **Loft Mode (`demo-loft` - Kensington Loft Studio)**:
  - Lead: Harrison Cole
  - Metric 1: 52 Active Enquiries (↑ 18% vs last month)
  - Metric 2: 24 Lofts On-Site (↑ 6% vs last month)
  - Metric 3: £2.45M Construction Pipeline
  - Metric 4: 36% Survey-to-Build Ratio
  - Projects: Kensington Mansard Loft, Islington Rear Extension, Hampstead Hip-to-Gable

---

### Phase 5: Initial State & Entry Choreography
* Bento cards stagger-mount with smooth `opacity: 0 -> 1` and `y: 12px -> 0px` over 300ms.
* Bar chart and donut segments initialize smoothly with CSS transitions.

---

### Phase 6: Interactive State Machine
* **Metric Card Menus**: Interactive 3-dot options menu for exporting and filtering.
* **Timeframe Switcher**: `Daily`, `Monthly` (default), `Yearly` toggling.
* **Bar Chart Tooltip**: Hovering any month bar reveals interactive popover with detailed financial breakdown.
* **Table Search & Filter**: Real-time filtering by project title, client name, or stage status.

---

### Phase 7: Responsive Breakpoints
* **Desktop (>=1280px)**: Full FlowDesk layout: fixed sidebar + 4-column KPI grid + 65/35 chart split + full table.
* **Tablet (768px - 1279px)**: Compact sidebar or collapsible drawer + 2-column KPI grid + stacked charts.
* **Mobile (<768px)**: Off-canvas hamburger menu + 1-column cards + horizontally scrollable table.

---

### Phase 8: Accessibility & Sound Design
* Semantic HTML5 elements (`<aside>`, `<header>`, `<main>`, `<table>`).
* Strict WCAG AA contrast compliance across all text and status pills.
* Keyboard navigable tab orders and accessible ARIA labels for icon-only buttons.

---

### Phase 9: Verification Checklist
* [x] No text jamming: generous padding (`p-6` to `p-8`, `gap-8`).
* [x] Pure white bento cards on `#FAF9F5` alabaster canvas with `#E5E3DC` borders.
* [x] Strictly zero AI clichés (no sparkles, no blinking dots, no chatbot sidebars).
* [x] High visual hierarchy with bold numbers (32px–40px) and clean status pills.
* [x] Seamless switching between `demo-architect` and `demo-loft`.
* [x] 100% test pass on `npm test` and zero errors on `npm run build`.
