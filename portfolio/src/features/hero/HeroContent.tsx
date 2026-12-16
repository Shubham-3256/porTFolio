'use client';

import { ArrowRight, ArrowUpRight, FileText, Github } from 'lucide-react';
import { TechnicalLabel } from '@/components/ui';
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
  const roleIdentity = settings?.roleIdentity || SITE_CONFIG.roleIdentity;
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
    githubHref
      ? {
          key: 'github',
          label: 'GitHub',
          href: githubHref,
          icon: <Github className="h-3.5 w-3.5 text-text-muted group-hover:text-signal transition-colors" aria-hidden="true" />,
        }
      : null,
    resumeHref
      ? {
          key: 'resume',
          label: 'Résumé',
          href: resumeHref,
          icon: <FileText className="h-3.5 w-3.5 text-text-muted group-hover:text-signal transition-colors" aria-hidden="true" />,
        }
      : null,
    linkedinHref
      ? {
          key: 'linkedin',
          label: 'LinkedIn',
          href: linkedinHref,
          icon: null,
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string;
    label: string;
    href: string;
    icon: React.ReactNode;
  }>;

  return (
    <div className="flex flex-col items-start gap-2.5 min-[375px]:gap-3.5 sm:gap-4 lg:gap-5">
      <div
        className="hero-settle-enter"
        style={{ '--hero-delay': '60ms' } as React.CSSProperties}
      >
        <TechnicalLabel tone="signal">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-signal"
            aria-hidden="true"
          />
          <span>{roleIdentity}</span>
        </TechnicalLabel>
      </div>

      <h1 className="font-display text-[clamp(1.72rem,7.2vw,2.05rem)] font-semibold leading-[1.01] tracking-[-0.03em] text-text-primary min-[375px]:text-[clamp(2.25rem,9.4vw,2.625rem)] sm:text-[clamp(2.85rem,5.2vw,3.75rem)] lg:text-[clamp(3.25rem,4.75vw,5.4rem)]">
        {heroHeadline.map((line, index) => (
          <span key={`${index}-${line}`} className="block">
            <span
              className="hero-line-enter block"
              style={
                {
                  '--hero-delay': `${100 + index * 115}ms`,
                } as React.CSSProperties
              }
            >
              {line}
            </span>
          </span>
        ))}
      </h1>

      <p
        className="hero-settle-enter max-w-[44ch] font-body text-[13.5px] leading-[1.48] text-text-secondary min-[375px]:text-[15px] min-[375px]:leading-[1.56] sm:text-base lg:text-[17.5px] min-[1900px]:max-w-[48ch] min-[1900px]:text-[19px]"
        style={{ '--hero-delay': '650ms' } as React.CSSProperties}
      >
        {heroIntro}
      </p>

      <div
        className="hero-settle-enter flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-0.5 sm:pt-1"
        style={{ '--hero-delay': '760ms' } as React.CSSProperties}
      >
        <a
          href={expertiseHref}
          className="group inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-accent-fill bg-accent-fill px-4 py-2 font-mono text-xs uppercase tracking-[0.11em] text-accent-foreground transition-[background-color,border-color,transform,filter] duration-150 hover:brightness-110 active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-[375px]:min-h-[44px] sm:px-5 sm:py-2.5"
        >
          <span>{expertiseHref === '#skills' ? 'Explore Work' : 'Explore Background'}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </a>

        {secondaryLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {secondaryLinks.map((item) => (
              <a
                key={item.key}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex min-h-[40px] items-center gap-1.5 py-1.5 font-mono text-xs uppercase tracking-wider text-text-secondary transition-colors hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-sm min-[375px]:min-h-[44px]"
              >
                {item.icon}
                <span>{item.label}</span>
                <ArrowUpRight
                  className="h-3 w-3 text-text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 h-[1px] origin-left scale-x-0 bg-accent transition-transform duration-200 group-hover:scale-x-100"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
