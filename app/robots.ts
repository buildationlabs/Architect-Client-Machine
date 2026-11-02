import type { MetadataRoute } from 'next';
import { loadClientDeployment } from '../packages/config/loader';

export default function robots(): MetadataRoute.Robots {
  const { isPreviewStaging } = loadClientDeployment();
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';

  if (isPreviewStaging) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
