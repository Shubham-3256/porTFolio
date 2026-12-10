import type { MetadataRoute } from 'next';
import { getCanonicalSiteUrl } from '@/config/site.config';
import { getPublishedProjectSlugs } from '@/lib/services/public-content';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getCanonicalSiteUrl() || '';
  const now = new Date();
  let slugs: string[] = [];
  try {
    slugs = await getPublishedProjectSlugs();
  } catch {
    slugs = [];
  }

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl ? `${baseUrl}/` : '/',
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...slugs.map((slug) => ({
      url: baseUrl ? `${baseUrl}/projects/${slug}` : `/projects/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  return routes;
}
