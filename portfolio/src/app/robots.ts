import type { MetadataRoute } from 'next';
import { getCanonicalSiteUrl } from '@/config/site.config';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getCanonicalSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/projects/'],
        disallow: ['/admin', '/admin/', '/api/', '/design-system'],
      },
    ],
    ...(siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
