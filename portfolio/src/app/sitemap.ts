import type { MetadataRoute } from 'next';
import { getCanonicalSiteUrl } from '@/config/site.config';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getCanonicalSiteUrl() || '';
  const now = new Date();

  return [
    {
      url: baseUrl ? `${baseUrl}/` : '/',
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
