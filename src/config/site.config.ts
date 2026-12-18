export const SITE_NAME = 'porTFolio';

export const SITE_CONFIG = {
  brand: SITE_NAME,
  monogram: './',
  title: `${SITE_NAME} — AI/ML & Data Science Portfolio`,
  description:
    'Building intelligent systems through machine learning, research and data-driven engineering.',
  roleIdentity: 'AI / ML / DATA SCIENCE',
  heroHeadline: ['Engineering', 'Intelligence', 'from Data.'] as const,
  heroIntro:
    'Building intelligent systems through machine learning, research and data-driven engineering.',
  neuralModelSummary: '5 Layers · 58 Neurons · 672 Connections',
  // The old key also stored defaults automatically. This key stores explicit choices.
  themeStorageKey: 'vi-theme-preference',
  defaultTheme: 'dark' as const,
} as const;

export function getCanonicalSiteUrl(): string | null {
  const explicit = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
  const vercelHost = (
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const raw = explicit || (vercelHost ? `https://${vercelHost}` : '');
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '0.0.0.0'
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}
