/** Generates sitemap.xml for NestUI routes. */
import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://nestui.emirhnnince.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/playground', '/contribute', '/changelog'];
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
