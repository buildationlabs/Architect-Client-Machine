export interface ImageAssetEntry {
  key: string;
  page: string;
  section: string;
  filename: string;
  localPath: string;
  sourcePlatform: string;
  sourceUrl: string;
  licenseNote: string;
  replacementNotes: string;
  defaultAlt: string;
}

/**
 * Centralised Architectural Image Asset Registry.
 * To replace any stock or studio reference image with the practice's own photography,
 * simply overwrite the file at `public<localPath>` using the same filename, or update `localPath` here.
 */
export const ARCHITECTURAL_IMAGE_MANIFEST: Record<string, ImageAssetEntry> = {
  // HOME — HERO
  'home-hero-main': {
    key: 'home-hero-main',
    page: 'Home',
    section: 'Hero (Primary Banner)',
    filename: 'home-hero-main-building.jpg',
    localPath: '/images/home/hero/home-hero-main-building.jpg',
    sourcePlatform: 'AI Studio Architectural Render / Local Asset',
    sourceUrl: '/src/assets/images/home_hero_main_building_1793777236957.jpg',
    licenseNote: 'Royalty-free first-party generated architectural photography for studio preview',
    replacementNotes: 'Replace with the practice’s flagship completed courtyard extension dusk photograph (16:9).',
    defaultAlt: 'Contemporary Portland stone and bronze-framed courtyard pavilion extension at dusk',
  },
  'home-hero-secondary': {
    key: 'home-hero-secondary',
    page: 'Home',
    section: 'Hero (Secondary Detail Plate)',
    filename: 'home-hero-secondary-pavilion.jpg',
    localPath: '/images/home/hero/home-hero-secondary-pavilion.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600585154340-be6161a56a0c',
    licenseNote: 'Unsplash License (free for commercial and non-commercial use)',
    replacementNotes: 'Replace with a detail elevation or garden terrace view of a featured residential project (4:3).',
    defaultAlt: 'Contemporary residential garden pavilion and limestone terrace elevation',
  },

  // HOME — ABOUT
  'home-about-studio': {
    key: 'home-about-studio',
    page: 'Home & Studio',
    section: 'About Practice (Studio Interior)',
    filename: 'home-about-studio.jpg',
    localPath: '/images/home/about/home-about-studio.jpg',
    sourcePlatform: 'AI Studio Architectural Render / Local Asset',
    sourceUrl: '/src/assets/images/home_about_studio_1793777238451.jpg',
    licenseNote: 'Royalty-free first-party generated studio interior asset',
    replacementNotes: 'Replace with actual photography of the Clerkenwell architectural studio, drafting tables, and material library.',
    defaultAlt: 'Architectural studio workspace with material sample boards and scale models',
  },
  'home-about-courtyard': {
    key: 'home-about-courtyard',
    page: 'Home & Studio',
    section: 'About Practice (Secondary Exterior Plate)',
    filename: 'home-about-courtyard-elevation.jpg',
    localPath: '/images/home/about/home-about-courtyard-elevation.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600607687939-ce8a6c25118c',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with vertical exterior detail photograph of a completed townhouse commission (3:4).',
    defaultAlt: 'Minimalist architectural courtyard and glazed residential facade',
  },

  // HOME & SERVICES — SERVICES
  'home-services-architecture': {
    key: 'home-services-architecture',
    page: 'Home & Services',
    section: 'Services 01 (Full Architectural Commission)',
    filename: 'home-services-architecture.jpg',
    localPath: '/images/home/services/home-services-architecture.jpg',
    sourcePlatform: 'AI Studio Architectural Render / Local Asset',
    sourceUrl: '/src/assets/images/home_services_architecture_1793777239867.jpg',
    licenseNote: 'Royalty-free first-party generated architectural interior asset',
    replacementNotes: 'Replace with RIBA Stage 1–6 completed interior/exterior threshold photograph.',
    defaultAlt: 'Exposed Douglas fir diagrid ceiling and bronze-mullioned garden room',
  },
  'home-services-heritage': {
    key: 'home-services-heritage',
    page: 'Home & Services',
    section: 'Services 02 (Listed Buildings & Conservation)',
    filename: 'home-services-heritage-conservation.jpg',
    localPath: '/images/home/services/home-services-heritage-conservation.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600566753376-12c8ab7fb75b',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with Grade II listed heritage restoration or conservation area townhouse photograph.',
    defaultAlt: 'Sensitive heritage refurbishment and contemporary masonry extension',
  },
  'home-services-interior': {
    key: 'home-services-interior',
    page: 'Home & Services',
    section: 'Services (Bespoke Interior Architecture & Joinery)',
    filename: 'home-services-interior-design.jpg',
    localPath: '/images/home/services/home-services-interior-design.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600210492486-724fe5c67fb0',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with bespoke interior joinery and natural stone kitchen/living space photograph.',
    defaultAlt: 'Bespoke architectural interior with natural oak joinery and daylighting',
  },
  'home-services-infill': {
    key: 'home-services-infill',
    page: 'Home & Services',
    section: 'Services 03 (Bespoke New-Build & Urban Infill)',
    filename: 'home-services-urban-infill.jpg',
    localPath: '/images/home/services/home-services-urban-infill.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600585154526-990dced4db0d',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with bespoke urban infill dwelling or contemporary new-build exterior photograph.',
    defaultAlt: 'Contemporary architectural new-build house on constrained urban plot',
  },

  // HOME & PROJECTS — PORTFOLIO CASE STUDIES
  'portfolio-project-01': {
    key: 'portfolio-project-01',
    page: 'Home & Projects',
    section: 'Portfolio 01 (Canonbury Courtyard House)',
    filename: 'home-portfolio-project-01.jpg',
    localPath: '/images/home/portfolio/home-portfolio-project-01.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600596542815-ffad4c1539a9',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with actual Canonbury Courtyard House rear elevation photograph.',
    defaultAlt: 'Canonbury Courtyard House rear stone pavilion and landscaped courtyard',
  },
  'portfolio-project-02': {
    key: 'portfolio-project-02',
    page: 'Home & Projects',
    section: 'Portfolio 02 (Belsize Park Timber Pavilion)',
    filename: 'home-portfolio-project-02.jpg',
    localPath: '/images/home/portfolio/home-portfolio-project-02.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600585152220-90363fe7e115',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with actual Belsize Park Timber Pavilion garden elevation photograph.',
    defaultAlt: 'Belsize Park Timber Pavilion cantilevered timber and brick extension',
  },
  'portfolio-project-03': {
    key: 'portfolio-project-03',
    page: 'Home & Projects',
    section: 'Portfolio 03 (De Beauvoir Infill Mews)',
    filename: 'home-portfolio-project-03.jpg',
    localPath: '/images/home/portfolio/home-portfolio-project-03.jpg',
    sourcePlatform: 'AI Studio Architectural Render / Local Asset',
    sourceUrl: '/src/assets/images/home_portfolio_project_01_1793777240617.jpg',
    licenseNote: 'Royalty-free first-party generated architectural mews photograph',
    replacementNotes: 'Replace with actual De Beauvoir Infill Mews sawtooth brick courtyard photograph.',
    defaultAlt: 'De Beauvoir Infill Mews sawtooth brick roofline and central birch courtyard',
  },
  'portfolio-project-04': {
    key: 'portfolio-project-04',
    page: 'Home & Projects',
    section: 'Portfolio 04 (Richmond Green Orangerie & Coach House)',
    filename: 'home-portfolio-project-04.jpg',
    localPath: '/images/home/portfolio/home-portfolio-project-04.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1512917774080-9991f1c4c750',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with actual Richmond Green Orangerie & Coach House twilight elevation photograph.',
    defaultAlt: 'Richmond Green Orangerie limestone colonnade and structural glass link',
  },

  // HOME & PROCESS — DESIGN & PLANNING
  'home-process-planning': {
    key: 'home-process-planning',
    page: 'Home & Process',
    section: 'Process (Architectural Drawings & Material Board)',
    filename: 'home-process-design-planning.jpg',
    localPath: '/images/home/process/home-process-design-planning.jpg',
    sourcePlatform: 'AI Studio Architectural Render / Local Asset',
    sourceUrl: '/src/assets/images/home_process_design_planning_1793777257305.jpg',
    licenseNote: 'Royalty-free first-party generated studio flat-lay asset',
    replacementNotes: 'Replace with photograph of the studio’s own 1:50 planning drawings and material samples.',
    defaultAlt: 'Architectural 1:50 elevation drawings with Portland stone, brick, and Douglas fir samples',
  },

  // HOME — TESTIMONIALS
  'home-testimonials-residence': {
    key: 'home-testimonials-residence',
    page: 'Home',
    section: 'Testimonials & Track Record',
    filename: 'home-testimonials-residence.jpg',
    localPath: '/images/home/testimonials/home-testimonials-residence.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1600047509807-ba8f99d2cdde',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with completed residential interior/exterior photograph accompanying client testimonials.',
    defaultAlt: 'Completed architectural residence featured in client endorsement',
  },

  // HOME & CONTACT — STUDIO EXTERIOR
  'home-contact-studio': {
    key: 'home-contact-studio',
    page: 'Home & Contact',
    section: 'Contact & Consultation Callout',
    filename: 'home-contact-studio-exterior.jpg',
    localPath: '/images/home/contact/home-contact-studio-exterior.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1486406146926-c627a92ad1ab',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with exterior street elevation of 14 Clerkenwell Green studio building.',
    defaultAlt: 'Architectural facade and studio building exterior in London',
  },

  // HOME — NEWS / JOURNAL
  'home-news-article-01': {
    key: 'home-news-article-01',
    page: 'Home',
    section: 'Architectural Insights & Planning Updates',
    filename: 'home-news-article-01.jpg',
    localPath: '/images/home/news/home-news-article-01.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1503387762-592deb58ef4e',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with studio journal or planning committee case study photograph.',
    defaultAlt: 'Architectural blueprint review and construction detailing study',
  },

  // SHARED — ARCHITECTURAL DETAILS & BACKGROUNDS
  'shared-detail-stone': {
    key: 'shared-detail-stone',
    page: 'Shared',
    section: 'Architectural Details (Stone & Joinery)',
    filename: 'shared-detail-stone-joinery.jpg',
    localPath: '/images/shared/architectural-details/shared-detail-stone-joinery.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1513694203232-719a280e022f',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with close-up joinery or masonry junction photograph.',
    defaultAlt: 'Architectural daylight and bespoke interior joinery detail',
  },
  'shared-bg-studio': {
    key: 'shared-bg-studio',
    page: 'Shared',
    section: 'Backgrounds (Studio Environment)',
    filename: 'shared-bg-studio-workspace.jpg',
    localPath: '/images/shared/backgrounds/shared-bg-studio-workspace.jpg',
    sourcePlatform: 'Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1497366216548-37526070297c',
    licenseNote: 'Unsplash License (free for commercial use)',
    replacementNotes: 'Replace with wide studio environment background photograph.',
    defaultAlt: 'Contemporary architectural studio environment',
  },
};

/**
 * Resolves a semantic plate key or project slug (e.g. 'canonbury', 'belsize', 'debeauvoir',
 * 'richmond', 'home-hero-main', 'home-about-studio', etc.) to its local ImageAssetEntry.
 */
export function resolveArchitecturalImage(plateOrKey = 'canonbury'): ImageAssetEntry {
  const trimmed = plateOrKey.trim();
  if (trimmed.startsWith('/images/')) {
    const filename = trimmed.split('/').pop() || 'architectural-study.jpg';
    return {
      key: trimmed,
      page: 'Project Detail',
      section: 'Architectural Photography',
      filename,
      localPath: trimmed,
      sourcePlatform: 'Local Architectural Archive',
      sourceUrl: trimmed,
      licenseNote: 'Practice photography',
      replacementNotes: 'Local asset path',
      defaultAlt: 'Architectural case study photography',
    };
  }

  const normalized = trimmed.toLowerCase();

  if (ARCHITECTURAL_IMAGE_MANIFEST[normalized]) {
    return ARCHITECTURAL_IMAGE_MANIFEST[normalized];
  }

  if (normalized.includes('hero-main')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-hero-main'];
  }
  if (normalized.includes('hero-secondary') || normalized.includes('mews-house')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-hero-secondary'];
  }
  if (normalized.includes('about-studio')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-about-studio'];
  }
  if (normalized.includes('about-courtyard')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-about-courtyard'];
  }
  if (normalized.includes('service-01') || normalized.includes('services-architecture')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-services-architecture'];
  }
  if (normalized.includes('service-02') || normalized.includes('services-heritage')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-services-heritage'];
  }
  if (normalized.includes('service-03') || normalized.includes('services-infill')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-services-infill'];
  }
  if (normalized.includes('service-04') || normalized.includes('services-interior')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-services-interior'];
  }
  if (normalized.includes('process')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-process-planning'];
  }
  if (normalized.includes('testimonial')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-testimonials-residence'];
  }
  if (normalized.includes('contact')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['home-contact-studio'];
  }
  if (normalized.includes('belsize')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['portfolio-project-02'];
  }
  if (normalized.includes('debeauvoir') || normalized.includes('de-beauvoir')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['portfolio-project-03'];
  }
  if (normalized.includes('richmond') || normalized.includes('fulham') || normalized.includes('kensington')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['portfolio-project-04'];
  }
  if (normalized.includes('canonbury')) {
    return ARCHITECTURAL_IMAGE_MANIFEST['portfolio-project-01'];
  }

  return ARCHITECTURAL_IMAGE_MANIFEST['home-hero-main'];
}
