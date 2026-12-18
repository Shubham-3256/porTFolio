'use client';

import { GridLineDraw, MaskedTextReveal } from '@/components/motion';
import { ResumeLink, SocialLinks } from '@/components/ui';
import { StructuralContainer } from '@/components/ui/brutalist';
import { NAVIGATION_CONFIG, type NavItem } from '@/config/navigation.config';
import { SITE_CONFIG } from '@/config/site.config';
import { PROFILE_CONTENT } from '@/content/profile';
import type { ProfileContent, SiteSettings } from '@/types/portfolio';

interface SiteFooterProps {
  profile?: ProfileContent;
  settings?: SiteSettings;
  navigation?: readonly NavItem[];
}

export function SiteFooter({
  profile = PROFILE_CONTENT,
  settings,
  navigation = NAVIGATION_CONFIG,
}: SiteFooterProps = {}) {
  const ownerWordmark = (
    profile.fullName ||
    profile.displayName ||
    settings?.brandName ||
    SITE_CONFIG.brand
  ).toUpperCase();
  const siteIdentity = settings?.brandName || SITE_CONFIG.brand;

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="bg-[var(--vi-surface)] text-[var(--vi-ink)]">
      <StructuralContainer className="pb-10 pt-10 lg:pb-14 lg:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 font-mono text-[11px] tracking-[0.12em] text-[var(--vi-ink-variant)]">
          <span>
            <span className="uppercase">© {new Date().getFullYear()} {ownerWordmark} — </span>
            <span>{siteIdentity}</span>
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <SocialLinks
              profile={profile}
              variant="icons"
              includeEmail={false}
            />
            <ResumeLink profile={profile} variant="inline" />
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="group inline-flex items-center gap-1.5 border border-[var(--vi-outline-variant)] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink)] transition-colors hover:border-[var(--vi-accent)] hover:text-[var(--vi-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent)]"
            >
              <span>Back to Top</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                ↑
              </span>
            </button>
          </div>
        </div>

        <GridLineDraw />

        {navigation.length > 0 && (
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink-variant)]"
          >
            {navigation.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="transition-colors hover:text-[var(--vi-accent)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        <div className="overflow-hidden pt-6 lg:pt-8">
          <MaskedTextReveal delayMs={50}>
            <p className="select-none font-display text-[clamp(2.5rem,10.5vw,9.5rem)] font-medium uppercase leading-[0.88] tracking-[-0.04em] text-[var(--vi-ink)]">
              {ownerWordmark}
            </p>
          </MaskedTextReveal>
        </div>
      </StructuralContainer>
    </footer>
  );
}
