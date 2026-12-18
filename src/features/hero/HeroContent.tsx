'use client';

import { ScrollHighlightText } from '@/components/motion';
import {
  DirectionalLink,
  EditorialHeading,
  TechnicalIndex,
} from '@/components/ui/brutalist';
import { SITE_CONFIG } from '@/config/site.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { ProfileContent, SiteSettings } from '@/types/portfolio';

interface HeroContentProps {
  profile?: ProfileContent;
  settings?: SiteSettings;
  expertiseHref?: string;
}

function isSafeAssetOrHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  return isValidHttpUrl(trimmed);
}

function resolveGithubHref(
  profile: ProfileContent,
  settings?: SiteSettings,
): string {
  const explicit = profile.githubProfileUrl.trim();
  if (explicit && isValidHttpUrl(explicit)) return explicit;
  const user = (profile.githubUsername || settings?.githubUsername || '').trim();
  if (user) return `https://github.com/${encodeURIComponent(user)}`;
  return '';
}

export function HeroContent({
  profile = PROFILE_CONTENT,
  settings,
  expertiseHref = '#skills',
}: HeroContentProps = {}) {
  const heroHeadline =
    settings?.heroHeadline && settings.heroHeadline.length > 0
      ? settings.heroHeadline
      : profile.heroHeadline && profile.heroHeadline.length > 0
        ? profile.heroHeadline
        : SITE_CONFIG.heroHeadline;

  const heroIntro =
    settings?.heroDescription ||
    profile.heroDescription ||
    SITE_CONFIG.heroIntro;

  const githubHref = resolveGithubHref(profile, settings);
  const resumeHref = isSafeAssetOrHttpUrl(profile.resumePath)
    ? profile.resumePath.trim()
    : '';
  const linkedinHref = isValidHttpUrl(profile.linkedinUrl.trim())
    ? profile.linkedinUrl.trim()
    : '';

  const secondaryLinks = [
    githubHref ? { key: 'github', label: 'GitHub', href: githubHref } : null,
    resumeHref ? { key: 'resume', label: 'Résumé', href: resumeHref } : null,
    linkedinHref
      ? { key: 'linkedin', label: 'LinkedIn', href: linkedinHref }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="flex h-full flex-col justify-between gap-8">
      <div className="flex flex-col gap-4">
        <TechnicalIndex>00 — ENGINEERING BY DESIGN</TechnicalIndex>

        <EditorialHeading as="h2" variant="headline-lg" className="text-balance">
          {heroHeadline.join(' ')}
        </EditorialHeading>

        <p className="max-w-prose font-body text-[15px] leading-relaxed text-[var(--vi-ink-variant,var(--color-text-secondary))] sm:text-lg sm:leading-[1.5]">
          <ScrollHighlightText>{heroIntro}</ScrollHighlightText>
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <DirectionalLink
            href="#contact"
            variant="primary"
            showArrow={false}
            className="flex-1 justify-center sm:flex-none"
          >
            <span className="inline-flex items-center gap-2">
              <span>Initiate Inquiry</span>
              <span className="vi-arrow-glyph" aria-hidden="true">
                →
              </span>
            </span>
          </DirectionalLink>

          <DirectionalLink
            href={expertiseHref}
            variant="secondary"
            showArrow={false}
            className="flex-1 justify-center sm:flex-none"
          >
            Inspect Systems
          </DirectionalLink>
        </div>

        {secondaryLinks.length > 0 && (
          <nav
            aria-label="Primary external profiles"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1"
          >
            {secondaryLinks.map((item) => (
              <DirectionalLink key={item.key} href={item.href} external>
                {item.label}
              </DirectionalLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
