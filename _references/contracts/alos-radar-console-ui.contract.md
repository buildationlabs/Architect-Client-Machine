# Section Implementation Contract: ALOS-Inspired Radar Console & Minimal Executive Login

## Phase 0: Ground-Truth Evidence & Archetype Classification
- **Source Mode:** `Static Inspiration Image` (3 ALOS UI screenshots + 1 live Planning Radar screenshot showing desktop search bar horizontal overflow).
- **Section Archetype:** Minimalist SaaS Legal/Architectural Executive Console (Focused Auth Card + Compact Top Bar + Flat Page Header + Structured Filter Strip + Table-Fixed Dossier List).
- **Visual Evidence Log:**
  - *Live Bug Screenshot (Image 1):* Inside Desktop Planning Radar (`packages/ui/planning-radar-view.tsx`), the top filter row places 3 nowrap category tabs (`Live Public Tenders`, `London Planning Submissions`, `Saved`), a nowrap 3-option timeframe control, and a `w-64` search `<input>` inside a single un-wrapped flex container (`flex items-center justify-between gap-4`), causing the Search input to clip outside the right card border (`Search project title, authorit`) and forcing page horizontal scroll. Additionally, the top banner wraps the page title in a bulky padded card, reducing above-the-fold table density.
  - *ALOS Login Reference (Image 2):* Pure, tranquil off-white backdrop, crisp centered mark + uppercase wide-tracked wordmark + concise subtitle above a clean white card (`rounded-2xl`, `max-w-[410px]`, soft elevation shadow), minimal rectangular (`rounded-xl`, `h-11`) labeled inputs with inline eye toggle, solid full-width dark primary CTA, and single quiet footer line. Zero distracting concentric rings or heavy pill frames.
  - *ALOS Console & Filter Bar References (Images 3 & 4):* Clean white top header bar (`h-16`) with inline left search (`max-w-md`) + right notification bell & compact user pill (`Practice Name` + tiny uppercase `PRINCIPAL` / `RIBA` dark tag); flat page header row (`Title + subtitle` left, dark primary action CTA right — no extra card chrome around the page title); structured `rounded-2xl` white filter bar with clean `FILTERS:` chip alignment (`flex-wrap`, zero edge clipping) and subtle card-wrapped data tables.

## Phase 1: Spatial Architecture & Viewport Geometry
- **Auth Viewport (`AdminLoginScreen`):** Centered `min-h-screen` flex column on `#F6F6F2`, `max-w-[410px]` centered card (`p-7 sm:p-8`), comfortable breathing room (`gap-6`) between brand lockup and card.
- **Console Layout (`FlowdeskAdminShell`):** Desktop (`lg+`) fixed/sticky sidebar (`w-[252px]` expanded / `w-[78px]` collapsed), `flex-1 min-w-0` main viewport (`overflow-x-hidden` on outer shell so nothing forces page horizontal scroll), `h-16` sticky header (`flex items-center justify-between gap-4`), main container `max-w-[1440px] mx-auto w-full`.
- **Filter Card & Table Container (`PlanningRadarView`):** Flat page header (`flex items-center justify-between gap-4`), unified filter card (`rounded-2xl border-[#E5E3DC] bg-white p-4 sm:p-5`), Row 1 splits cleanly with `flex-wrap items-center justify-between gap-3` (tabs on left, timeframe + fluid `flex-1 sm:flex-initial min-w-[210px] sm:w-64 lg:w-72` search bar on right — or full-width search cleanly below tabs when constrained, preventing overflow at `1024px–1440px`).
- **Z-Index Stratification:** Sidebar/Sticky Topbar (`z-20`/`z-30`), Notifications Popover (`z-50`), Mobile Bottom Bar (`z-40`), Contract Dossier Drawer (`z-50`), Full-Screen EOI Canvas (`z-[60]`).

## Phase 2: DOM Hierarchy & Component Blueprint
1. `AdminLoginScreen` (`packages/ui/admin-auth-guard.tsx`):
   - Outer clean canvas -> Brand Crest (Forest circle SVG emblem + wide-tracked serif/sans practice lockup + subtitle) -> Card (`rounded-2xl`) -> Labelled inputs (`Staff Email`, `Password`) + right-aligned `Forgot password?` + full-width `#1E3832` `Sign In` button -> Minimal footer.
2. `FlowdeskAdminShell` (`packages/ui/flowdesk-admin-shell.tsx`):
   - Sidebar (`#FFFFFF` clean border-r or calm neutral `#FAF9F5` / `#1E3832` active pills preserved to practice palette) -> Header (`h-16 bg-white border-b`) with left global quick-search input (syncing live into Radar via `acm:radar-search-sync` or navigating `/admin/opportunities?q=...`) + right Bell & compact Principal chip -> `<main>` (`overflow-x-hidden`).
3. `PlanningRadarView` (`packages/ui/planning-radar-view.tsx`):
   - Flat Executive Page Title Row (`Title + Live status + Refresh Live Feeds` CTA button) -> Filter Bar Card (`Tabs + Responsive Search Row` + `Filter Pills Row` with `flex-wrap` and `overflow-hidden`) -> `table-fixed` Data Table (`rounded-2xl`) / Mobile WhatsApp Inbox -> Numbered Pagination.

## Phase 3: Design Tokens, Surface Craft & Local Brand Mapping
- **Canvas & Surfaces:** Primary canvas `#F7F6F1` (`#FAF9F5` warm architectural tint), cards `#FFFFFF`, hairline border `1px solid #E5E3DC`.
- **Authority Primary & Accent:** Forest Green `#1E3832` (`hover:#152A25`) replaces ALOS dark navy `#0F172A` to maintain studio brand equity; Honey Gold `#E2A03F` reserved strictly for high-signal badges (`Under £30k`, bookmarks, subtle ring highlights).
- **Typography:** Headings `Cormorant Garamond` / `Plus Jakarta Sans` (`font-extrabold tracking-tight`), metadata monospace `JetBrains Mono`.
- **Inputs & Buttons:** Clean rectangular `rounded-xl` inputs (`border-[#E5E3DC] bg-white focus:border-[#1E3832] focus:ring-2 focus:ring-[#1E3832]/10`) replacing bubbly `#EBF1FA` pill inputs on login.

## Phase 4: Parameterized Content & Local Asset Binding
- Keep 100% bound to `resolvePracticeProfile(clientId)` (`practiceName`, `shortName`, `principalName`), `signedInEmail`, `RADAR_PWA_ALLOWED_ROUTES`, and live GOV.UK/GLA `Opportunity[]` feeds.
- Preserve all `data-testid` attributes (`admin-login-screen`, `admin-login-email-input`, `admin-login-password-input`, `admin-login-submit-btn`, `admin-login-error`) so auth tests continue passing 100%.

## Phase 5: Initial State & Entry Choreography (`onLoad` / `onEnter`)
- Calm instant first paint with subtle `transition-all duration-200` on interactive hover/focus states (`border-color`, `background-color`, `shadow`), zero jarring bounce/pop delay on enterprise workspace load.

## Phase 6: Interactive State Machine (`onClick`, `onHover`, `onDrag`)
- **Login Inputs:** Crisp `#1E3832` ring glow on focus; instant show/hide password toggle; loading state on submit (`Signing In...`).
- **Top Search & Filter Sync:** Typing in top bar search filters live opportunities seamlessly across desktop widths (`1024px+`) without shifting layout or clipping card edges.
- **Filter Chips:** Instant visual active fill (`#1E3832` / `#E2A03F`) + hover border highlight; row hover subtly tints `#FAF9F5` and elevates action cue cleanly.

## Phase 7: Scroll-Driven & Timeline Choreography (`onScroll`)
- Sticky `52px` mobile bar & `h-16` desktop bar (`sticky top-0`) remain anchored cleanly while dossier lists scroll smoothly underneath (`pb-24 lg:pb-10`).

## Phase 8: Ambient Loops, Decorative Craft & Shaders
- Static subtle live emerald status indicator dot (`#10B981`) beside `Live UK Planning & Procurement Feeds` — zero pulsing/blinking animations or floating AI widgets.

## Phase 9: Responsive Breakpoints & Touch Adaptation
- **Desktop (`>=1024px`):** Clean `flex-wrap` filter row ensures zero clipping at `1024px`, `1280px`, `1366px`, and `1440px+`; `min-w-0` on flex children guarantees search never overflows white card borders.
- **Tablet & Mobile (`<1024px`):** Standalone PWA sticky `52px` top bar, WhatsApp-style inbox rows, horizontal pill strip, fixed 4-tab bottom bar, and compact ALOS-styled Login card (`px-5`).

## Phase 10: Accessibility, Performance & Motion Safety
- Preserve `data-testid` hooks, `aria-label`s, `aria-pressed` states, contrast `>= 4.5:1` (`#FFFFFF` on `#1E3832` & `#141413` on `#FFFFFF`/`#E2A03F`), and zero horizontal document overflow (`overflow-x-hidden`).

## Phase 11: Verification & Visual Parity Checklist
- [ ] Search input never overflows right edge of white card or creates horizontal page scroll on Desktop (`1024px–1440px+`).
- [ ] Login screen matches ALOS calm minimalist structure (`rounded-2xl` centered card, `rounded-xl` crisp inputs, forest-green full-width Sign In button, zero clutter) while keeping all auth & audit features intact.
- [ ] Shell header and Radar page header adopt ALOS executive clarity (flat page title + action CTA, compact user badge, clean whitespace) with ZERO AI chatbot clutter.
- [ ] All `npm test` (including Admin Login Gate tests) and `npm run build` pass cleanly.

## Phase 12: Project Change Impact & Execution Plan
- **New File Created:** `_references/contracts/alos-radar-console-ui.contract.md`
- **Modified Files:**
  - `packages/ui/admin-auth-guard.tsx` (ALOS-inspired minimalist Login screen)
  - `packages/ui/flowdesk-admin-shell.tsx` (Executive top header search + compact Principal badge + `overflow-x-hidden` shell lock)
  - `packages/ui/planning-radar-view.tsx` (Fix overflowing Search bar with `flex-wrap` / `min-w-0`, ALOS flat page header row + compact filter card + clean table spacing)
- **Dependencies:** Zero new npm packages needed (`lucide-react` & Tailwind CSS v4 already installed).
