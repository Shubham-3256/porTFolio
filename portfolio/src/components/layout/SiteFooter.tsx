import Link from 'next/link';
import { Container, ResumeLink, SocialLinks } from '@/components/ui';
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
  const brandLabel =
    profile.displayName || settings?.brandName || SITE_CONFIG.brand;
  const roleLabel =
    settings?.footerText || profile.title || SITE_CONFIG.roleIdentity;

  return (
    <footer className="border-t border-border bg-bg/95 py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-text-muted">
            <span className="uppercase tracking-wider text-text-primary">
              {brandLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{roleLabel}</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-4 font-mono text-xs text-text-secondary"
          >
            {navigation.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="transition-colors hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <SocialLinks profile={profile} variant="icons" includeEmail={false} />
          <ResumeLink profile={profile} variant="inline" />

          <Link
            href="/#top"
            className="font-mono text-xs text-accent hover:underline underline-offset-4"
          >
            Back to top ↑
          </Link>
        </div>
      </Container>
    </footer>
  );
}
