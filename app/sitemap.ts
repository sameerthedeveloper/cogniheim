import type { MetadataRoute } from 'next';
import { LAST_UPDATED, PAGES, SITE_URL, WORK, projectPath } from './lib/site.js';

export default function sitemap(): MetadataRoute.Sitemap {
  const projects: MetadataRoute.Sitemap = WORK.map((p: { slug: string; image?: string }) => ({
    url: `${SITE_URL}${projectPath(p)}`,
    lastModified: LAST_UPDATED,
    changeFrequency: 'monthly',
    priority: 0.7,
    ...(p.image ? { images: [`${SITE_URL}${p.image}`] } : {}),
  }));

  const pages: MetadataRoute.Sitemap = PAGES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    lastModified: LAST_UPDATED,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority,
    // Project screenshots are indexable assets of the products page.
    ...(path === '/products' ? { images: WORK.map((p: { image: string }) => `${SITE_URL}${p.image}`) } : {}),
  }));

  return [...pages, ...projects];
}
