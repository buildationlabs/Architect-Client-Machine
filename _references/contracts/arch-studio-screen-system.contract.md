# Section Implementation Contract: Arch Studio Screen System (New Screens)

> **Document**: `_references/contracts/arch-studio-screen-system.contract.md`  
> **Source Mode**: `Static Inspiration Image` (`New Screens/*.png`)  
> **Target Framework**: Next.js 15 App Router + React 19 + Tailwind CSS + Framer Motion  
> **Dual Services**: Alder & Vance (RIBA Architecture) ↔ Kensington Studio (Loft & Extension Specialists)

---

### Phase 0: Ground-Truth Evidence & Archetype Classification
* **Source Files**: `New Screens/home.png`, `New Screens/service page.png`, `New Screens/projects page.png`, `New Screens/before & after design page.png`.
* **Visual Focal Hierarchy**:
  1. **Utility & Brand Header**: Top utility contact bar (phone/email left, social pill right in mustard-gold) + sticky nav bar with pill CTA.
  2. **Hero Stage**: Asymmetric split on deep forest green (`#1E3832`). Left: Kicker line, dual-typography headline (Geometric Sans + Italic Gold Serif highlight), pill CTA with circular arrow. Right: Asymmetric rounded photo frame with circular `EST · IN 2005` badge and bottom room pill tags.
  3. **Marquee Ticker Tape**: High-energy mustard-gold ticker band (`Residential Design ☀ Commercial Design ☀ Hospitality Design ☀ Educational Architecture`).
  4. **Bento / About Stage**: Large "18 Years" dimensional card with stats (250+ Projects, 35+ Awards, 99% Satisfaction) and executive signature.
  5. **Services Grid**: 3-column cards with dark forest headers, thumbnail photos, and circular diagonal arrow buttons (`ArrowUpRight`).
  6. **Interactive Before & After Stage**: Split before/after transformation slider with central drag handle `< >`.
  7. **Process & FAQ Stages**: 4-step horizontal connected roadmap + clean deep green accordion.

---

### Phase 1: Spatial Architecture & Viewport Geometry
* **Containers**: Full-width max-w-[1360px] with responsive padding (`px-4 sm:px-6 lg:px-8`).
* **Asymmetric Radii & Cut-Corner Shapes**:
  - Hero image frame: `rounded-tl-[64px] rounded-br-[64px] rounded-tr-[16px] rounded-bl-[16px]`.
  - Feature badges: `rounded-tl-[40px] rounded-br-[40px]`.
  - Action pills: `rounded-full`.
* **Z-Index Stratification**:
  - `z-0`: Background deep forest canvas (`#1E3832`).
  - `z-10`: Structural architectural photography and cards.
  - `z-20`: Floating circular badges, before/after handles, and marquee banners.
  - `z-30`: Sticky navigation and sales demo switcher.

---

### Phase 2: DOM Hierarchy & Component Blueprint
```text
SiteShell (Utility Bar + Nav + Sales Switcher)
├── HeroSection (Deep Forest Green, Dual-Typo Headline, Asymmetric Photo Frame, Room Tags)
├── FeatureCardsStrip (3 Horizontal Value Pillars: Reasonable Prices, Timely Delivery, Expert Team)
├── AboutBentoSection (18 Years Cut-Corner Badge, Narrative, Metrics & Signature)
├── ServicesSection (3x3 Service Cards with Photo Previews & Diagonal Arrow Links)
├── MarqueeTicker (Infinite Smooth Horizontal Scroll with Starburst Separators)
├── ProcessRoadmap (4-Stage Connected Workflow: Survey -> Design -> Construct -> Handover)
├── ProjectsPortfolio (Filter Pills + 2 Flagship Showcase Cards with Spec Tags)
├── AwardsRecognition (4 Laurel Wreath Historic Milestone Badges)
├── BeforeAfterSlider (Interactive Split Image Slider with Draggable Handle)
├── TestimonialsCarousel (Client Portrait in Cut-Corner Frame + Star Rating + Quote)
├── ContactQuoteSection (Split Form & Dark Forest Studio Details Card)
├── TeamSection (Arched Portrait Frames with Social Hover Pills)
└── FaqAccordion (Deep Forest Green Expanded States)
```

---

### Phase 3: Design Tokens, Surface Craft & Local Brand Mapping
* **Palette Tokens**:
  - Deep Forest Green: `#1E3832` / `#233F38`
  - Warm Honey Gold: `#E2A03F` / `#DCA035`
  - Honey Gold Background: `#FBF3E2` (Soft Gold Pill Background)
  - Surface White: `#FFFFFF`
  - Surface Light Warm Stone: `#F9F8F5`
  - Text Primary: `#141413`
  - Text Muted: `#57554F`
  - Border Subtle: `#E5E3DC`
* **Typography Pairing**:
  - Structural Headlines & Body: `Plus Jakarta Sans` (weights 400, 500, 600, 700).
  - Editorial Emphasized Phrases: `Cormorant Garamond` (weight 500, *italic*, color `#E2A03F`).
  - Monospace Labels & Numbers: `JetBrains Mono`.

---

### Phase 4: Parameterized Content & Dual-Niche Schema Binding
1. **Architecture Mode (`demo-architect` - Alder & Vance)**:
   - Kicker: `— SINCE 2014`
   - Hero: `Experience ` + *`Modern Luxury`* + ` in Architecture`
   - Marquee: `Heritage Conservation ☀ Townhouse Extensions ☀ Listed Buildings ☀ Low-Carbon Architecture`
   - Services: Architectural Design, Heritage & Listed Consents, Urban Infill, Interior Architecture.
2. **Loft Specialist Mode (`demo-loft` - Kensington Studio)**:
   - Kicker: `— SINCE 2016`
   - Hero: `Transform Your Space with ` + *`Expert Loft Engineering`*
   - Marquee: `Mansard Lofts ☀ Wrap-Around Extensions ☀ Structural Steel Framing ☀ Permitted Development`
   - Services: Mansard Loft Conversions, Rear Kitchen Extensions, Structural Engineering, Party Wall Agreements.

---

### Phase 5: Initial State & Entry Choreography
* Section reveal on scroll with `opacity: 0 -> 1` and `y: 20px -> 0px`.
* Before/After slider initial split locked at 50% width.
* Marquee animation: continuous linear CSS `transform: translateX(0) -> translateX(-50%)` over 25 seconds.

---

### Phase 6: Interactive State Machine
* **Before/After Slider**: Mouse/Touch move updates drag percentage [0%..100%] with smooth clamping.
* **Filter Pills**: Active pill receives `#E2A03F` background with dark text; inactive pills receive white background with hairline border.
* **Card Hover**: Image scales `1.03x` with smooth cubic-bezier easing; circular diagonal arrow rotates 45deg on hover.

---

### Phase 7: Responsive Breakpoints
* **Desktop (>=1024px)**: Full asymmetric layout, dual column hero, 3-column services and team grid.
* **Tablet (768px - 1023px)**: 2-column service cards, stacked hero with centered copy.
* **Mobile (<768px)**: Single column stack, scrollable marquee preserved, touch-optimized before/after drag slider.

---

### Phase 8: Verification Checklist
* [ ] Zero AI clichés (no sparkles, no blinking dots, no shimmer overlines).
* [ ] Dual-typography in all headings (bold sans + italic gold serif).
* [ ] Full before & after interactive slider functional.
* [ ] Infinite marquee tickers operational.
* [ ] Instant hot-swap between `demo-architect` and `demo-loft` niches.
