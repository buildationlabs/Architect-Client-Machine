# Architectural Image Asset Manifest (`IMAGE_ASSET_MANIFEST.md`)

This document records every local architectural image asset used across the website, its local file path inside `public/images/`, its original source/attribution, and instructions for replacing stock/reference photography with the practice's own commissioned project photography.

## How to Replace Any Image Asset

All public-facing architectural photography is stored locally under `public/images/` and registered in a single centralized manifest (`/packages/config/image-manifest.ts`).

To replace any image with your own photography:
1. Locate the target image in the table below by **Page** and **Section**.
2. Overwrite the file at `public<Local Path>` using the exact same **Image Filename** (recommended aspect ratios: `16:9` for hero/portfolio banners, `4:3` or `3:4` for studio/editorial split plates).
3. No component code changes are required when replacing the file in place. If you wish to change the filename or alt text, update the corresponding entry in `/packages/config/image-manifest.ts`.

> **Important Note on Team Portraits & Attribution**:
> - **Principal Architects / Team Section**: In accordance with brand guardrails, genuine team credentials and architectural monogram plates are retained and never replaced with generic stock headshots.
> - **Portfolio Attribution**: Until replaced with the practice's own commissioned photography, stock/reference architectural photographs are used strictly as illustrative architectural design studies under their respective royalty-free licenses.

---

## Permanent Codebase Rule: Dribbble Architectural Image & Visual Presentation Standard

All photography, plates, and visual cards across the codebase must adhere to the **Dribbble Editorial Architectural Standard**:

1. **Zero Text or Pill Badges on Photography**: Never overlay text labels, category pills, floating text cards, or watermarks directly on top of project or studio photographs (`ArchitecturalPlate`). Let the architectural photography stand unobstructed; place titles, metadata, and actions cleanly below or beside the image frame.
2. **Zero-Pill Clutter Discipline**: Do not stack rows of decorative pill tags above headlines or inside filter cards. Reserve rounded buttons strictly for primary interactive actions (`Book Consultation`, `Explore Projects`, `Details`).
3. **Sculpted Rounded Framing & Generous Whitespace**: Frame primary hero banners in `rounded-[32px]` containers and portfolio/editorial plates in `rounded-[24px]` to `rounded-[28px]` frames on the warm alabaster stone canvas (`#FAF9F5` / `#F4F2EC`), maintaining at least 25% open canvas whitespace per viewport.
4. **Dusk & Natural Daylight Architectural Composition**: Select or generate photography featuring strong one-point or two-point perspective, warm interior tungsten glow against dusk blue-hour skies, and tactile natural materials (Portland stone, London stock brick, bronze mullions, Douglas fir).

---

## Complete Image Asset Inventory

| Page | Section | Image Filename | Local Path | Source | Replacement Notes |
|---|---|---|---|---|---|
| Home | Hero (Primary Banner) | `home-hero-main-building.jpg` | `/images/home/hero/home-hero-main-building.jpg` | AI Studio Architectural Render (`/src/assets/images/home_hero_main_building_1793777236957.jpg`) | Replace with company's flagship project dusk exterior photograph (`16:9`, min `1920x1080`) |
| Home | Hero (Secondary Detail Plate) | `home-hero-secondary-pavilion.jpg` | `/images/home/hero/home-hero-secondary-pavilion.jpg` | Unsplash (`https://unsplash.com/photos/1600585154340-be6161a56a0c`) | Replace with secondary detail elevation or courtyard terrace photograph (`4:3`) |
| Home | About (Studio Interior) | `home-about-studio.jpg` | `/images/home/about/home-about-studio.jpg` | AI Studio Architectural Render (`/src/assets/images/home_about_studio_1793777238451.jpg`) | Replace with actual Clerkenwell office & drafting studio photography (`4:3`) |
| Home | About (Secondary Courtyard Plate) | `home-about-courtyard-elevation.jpg` | `/images/home/about/home-about-courtyard-elevation.jpg` | Unsplash (`https://unsplash.com/photos/1600607687939-ce8a6c25118c`) | Replace with vertical architectural detail of a completed townhouse (`3:4`) |
| Home & Services | Services 01 (Full Architectural Commission) | `home-services-architecture.jpg` | `/images/home/services/home-services-architecture.jpg` | AI Studio Architectural Render (`/src/assets/images/home_services_architecture_1793777239867.jpg`) | Replace with relevant RIBA Stage 1–6 completed architectural project (`16:9`) |
| Home & Services | Services 02 (Listed Buildings & Conservation) | `home-services-heritage-conservation.jpg` | `/images/home/services/home-services-heritage-conservation.jpg` | Unsplash (`https://unsplash.com/photos/1600566753376-12c8ab7fb75b`) | Replace with Grade II listed heritage restoration project photograph (`16:9`) |
| Home & Services | Services 03 (Bespoke New-Build & Infill) | `home-services-urban-infill.jpg` | `/images/home/services/home-services-urban-infill.jpg` | Unsplash (`https://unsplash.com/photos/1600585154526-990dced4db0d`) | Replace with bespoke urban infill or contemporary new-build project (`16:9`) |
| Home & Services | Services (Interior Architecture & Joinery) | `home-services-interior-design.jpg` | `/images/home/services/home-services-interior-design.jpg` | Unsplash (`https://unsplash.com/photos/1600210492486-724fe5c67fb0`) | Replace with bespoke interior joinery and kitchen/living space photograph (`16:9`) |
| Home & Projects | Portfolio 01 (Canonbury Courtyard House) | `home-portfolio-project-01.jpg` | `/images/home/portfolio/home-portfolio-project-01.jpg` | Unsplash (`https://unsplash.com/photos/1600596542815-ffad4c1539a9`) | Replace with actual Canonbury Courtyard House photography (`16:9`) |
| Home & Projects | Portfolio 02 (Belsize Park Timber Pavilion) | `home-portfolio-project-02.jpg` | `/images/home/portfolio/home-portfolio-project-02.jpg` | Unsplash (`https://unsplash.com/photos/1600585152220-90363fe7e115`) | Replace with actual Belsize Park Timber Pavilion photography (`16:9`) |
| Home & Projects | Portfolio 03 (De Beauvoir Infill Mews) | `home-portfolio-project-03.jpg` | `/images/home/portfolio/home-portfolio-project-03.jpg` | AI Studio Architectural Render (`/src/assets/images/home_portfolio_project_01_1793777240617.jpg`) | Replace with actual De Beauvoir Infill Mews courtyard photography (`16:9`) |
| Home & Projects | Portfolio 04 (Richmond Green Orangerie) | `home-portfolio-project-04.jpg` | `/images/home/portfolio/home-portfolio-project-04.jpg` | Unsplash (`https://unsplash.com/photos/1512917774080-9991f1c4c750`) | Replace with actual Richmond Green Orangerie & Coach House photography (`16:9`) |
| Home & Process | Process (Design, Drawings & Planning) | `home-process-design-planning.jpg` | `/images/home/process/home-process-design-planning.jpg` | AI Studio Architectural Render (`/src/assets/images/home_process_design_planning_1793777257305.jpg`) | Replace with photograph of the practice's 1:50 drawings & material samples (`16:9`) |
| Home | Testimonials (Featured Residence) | `home-testimonials-residence.jpg` | `/images/home/testimonials/home-testimonials-residence.jpg` | Unsplash (`https://unsplash.com/photos/1600047509807-ba8f99d2cdde`) | Replace with completed client residence exterior/interior photograph (`16:9`) |
| Home & Contact | Contact (Studio Building Exterior) | `home-contact-studio-exterior.jpg` | `/images/home/contact/home-contact-studio-exterior.jpg` | Unsplash (`https://unsplash.com/photos/1486406146926-c627a92ad1ab`) | Replace with actual street elevation of 14 Clerkenwell Green studio (`16:9`) |
| Home | News / Insights (Planning & Building Regs) | `home-news-article-01.jpg` | `/images/home/news/home-news-article-01.jpg` | Unsplash (`https://unsplash.com/photos/1503387762-592deb58ef4e`) | Replace with studio journal or on-site contract administration photograph (`16:9`) |
| Shared | Architectural Details (Stone & Joinery) | `shared-detail-stone-joinery.jpg` | `/images/shared/architectural-details/shared-detail-stone-joinery.jpg` | Unsplash (`https://unsplash.com/photos/1513694203232-719a280e022f`) | Replace with close-up craftsmanship detail of stone/timber junction |
| Shared | Backgrounds (Studio Workspace) | `shared-bg-studio-workspace.jpg` | `/images/shared/backgrounds/shared-bg-studio-workspace.jpg` | Unsplash (`https://unsplash.com/photos/1497366216548-37526070297c`) | Replace with wide studio environment background photograph |
| Home & About | Team (Principal Architects) | *Retained Existing Monogram & Technical Plates* | `packages/ui/architectural-plates.tsx` | Native Practice Data (`clients/*/content.json`) | Replace only with genuine studio portraits of Julian Alder, Clara Vance & Marcus Thorne |
