import type { MetadataRoute } from 'next';
import { isRadarPwaMode } from '../packages/config/console-mode';
import { resolvePracticeProfile } from '../packages/config/practice-profile';

export default function manifest(): MetadataRoute.Manifest {
  const radarPwa = isRadarPwaMode();
  const profile = resolvePracticeProfile();

  const startUrl = radarPwa ? '/admin/opportunities' : '/';

  return {
    id: startUrl,
    name: radarPwa
      ? `${profile.shortName} - Planning & Procurement Radar`
      : `${profile.practiceName} - Architect Client Machine`,
    short_name: radarPwa ? `${profile.shortName} Radar` : profile.shortName,
    description: radarPwa
      ? `Standalone Planning & Public Procurement Radar and UK Property Feasibility Console for ${profile.practiceName}.`
      : `Config-driven architecture practice portfolio, qualified lead engine, and executive console for ${profile.practiceName}.`,
    start_url: startUrl,
    scope: '/',
    display: 'standalone',
    background_color: '#FAF9F5',
    theme_color: '#1E3832',
    prefer_related_applications: false,
    categories: ['business', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-192-maskable.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
