import type { MetadataRoute } from 'next';
import { loadClientDeployment } from '../packages/config/loader';

export default function sitemap(): MetadataRoute.Sitemap {
  const { content } = loadClientDeployment();
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/projects',
    '/services',
    '/process',
    '/about',
    '/faq',
    '/contact',
    '/legal',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const projectRoutes: MetadataRoute.Sitemap = content.projects
    .filter((p) => p.published)
    .map((proj) => ({
      url: `${baseUrl}/projects/${proj.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    }));

  return [...staticRoutes, ...projectRoutes];
}
