import type { ReactNode } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import type { ProfileContent } from '@/types/portfolio';
import { PROFILE_CONTENT } from '@/content/profile';
import { cn } from '@/lib/cn';
import { resolveSocialPlatform } from '@/lib/socialPlatforms';
import { isValidEmail, isValidHttpUrl } from '@/lib/validation/contact';
import { SocialPlatformIcon } from './SocialPlatformIcon';

export type SocialLinksVariant = 'icons' | 'labeled' | 'inline';
export type SocialLinksTone = 'default' | 'on-accent';

interface ResolvedSocialLink {
  key: string;
  label: string;
  href: string;
  external: boolean;
  icon: ReactNode;
}

interface SocialLinksProps {
  profile?: ProfileContent;
  variant?: SocialLinksVariant;
  tone?: SocialLinksTone;
  includeEmail?: boolean;
  className?: string;
}

function resolveSocialLinks(
  profile: ProfileContent,
  includeEmail: boolean,
): ResolvedSocialLink[] {
  const resolved: ResolvedSocialLink[] = [];
  const seenHrefs = new Set<string>();

  const explicitGithub = profile.githubProfileUrl.trim();
  const githubFromUsername = profile.githubUsername.trim()
    ? `https://github.com/${encodeURIComponent(profile.githubUsername.trim())}`
    : '';
  const githubHref = explicitGithub || githubFromUsername;

  if (githubHref && isValidHttpUrl(githubHref)) {
    seenHrefs.add(githubHref.toLowerCase());
    resolved.push({
      key: 'github',
      label: 'GitHub',
      href: githubHref,
      external: true,
      icon: <SocialPlatformIcon platform="github" />,
    });
  }

  const linkedinHref = profile.linkedinUrl.trim();
  if (linkedinHref && isValidHttpUrl(linkedinHref)) {
    seenHrefs.add(linkedinHref.toLowerCase());
    resolved.push({
      key: 'linkedin',
      label: 'LinkedIn',
      href: linkedinHref,
      external: true,
      icon: <SocialPlatformIcon platform="linkedin" />,
    });
  }

  const email = profile.email.trim();
  if (includeEmail && email && isValidEmail(email)) {
    const mailHref = `mailto:${email}`;
    seenHrefs.add(mailHref.toLowerCase());
    resolved.push({
      key: 'email',
      label: email,
      href: mailHref,
      external: false,
      icon: <Mail className="h-4 w-4" aria-hidden="true" />,
    });
  }

  for (const entry of profile.socialLinks) {
    const trimmedUrl = entry.url.trim();
    if (
      entry.published === false ||
      entry.isPlaceholder ||
      !trimmedUrl ||
      !isValidHttpUrl(trimmedUrl) ||
      seenHrefs.has(trimmedUrl.toLowerCase())
    ) {
      continue;
    }
    seenHrefs.add(trimmedUrl.toLowerCase());
    const platformId = resolveSocialPlatform(
      entry.platform,
      entry.label,
      trimmedUrl,
    );
    resolved.push({
      key: entry.id ?? entry.slug ?? trimmedUrl,
      label: entry.label,
      href: trimmedUrl,
      external: true,
      icon: <SocialPlatformIcon platform={platformId} />,
    });
  }

  return resolved;
}

export function SocialLinks({
  profile = PROFILE_CONTENT,
  variant = 'icons',
  tone = 'default',
  includeEmail = true,
  className,
}: SocialLinksProps) {
  const links = resolveSocialLinks(profile, includeEmail);

  if (links.length === 0) {
    return null;
  }

  if (variant === 'inline') {
    const inlineClass =
      tone === 'on-accent'
        ? 'group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#EEECE9] transition-colors hover:text-[#FFFFFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]'
        : 'group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--vi-ink-variant)] transition-colors hover:text-[var(--vi-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent)]';

    return (
      <div className={cn('flex flex-col gap-2.5', className)}>
        {links.map((item) => (
          <a
            key={item.key}
            href={item.href}
            {...(item.external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
            className={inlineClass}
          >
            <span className="shrink-0 opacity-85" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
            {item.external && (
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] motion-reduce:transition-none"
                aria-hidden="true"
              />
            )}
          </a>
        ))}
      </div>
    );
  }

  if (variant === 'labeled') {
    return (
      <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
        {links.map((item) => (
          <a
            key={item.key}
            href={item.href}
            {...(item.external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
            className="group inline-flex min-h-[40px] items-center gap-2 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)] px-3.5 py-2 font-mono text-xs text-[var(--vi-ink-variant)] transition-colors hover:border-[var(--vi-accent)] hover:text-[var(--vi-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent)]"
          >
            {item.icon}
            <span>{item.label}</span>
            {item.external && (
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] motion-reduce:transition-none"
                aria-hidden="true"
              />
            )}
          </a>
        ))}
      </div>
    );
  }

  const iconBoxClass =
    tone === 'on-accent'
      ? 'inline-flex h-10 w-10 items-center justify-center border border-[#EEECE9]/40 text-[#EEECE9] transition-colors hover:border-[#FFFFFF] hover:text-[#FFFFFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]'
      : 'inline-flex h-10 w-10 items-center justify-center border border-[var(--vi-outline-variant)] text-[var(--vi-ink-variant)] transition-colors hover:border-[var(--vi-accent)] hover:text-[var(--vi-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent)]';

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {links.map((item) => (
        <a
          key={item.key}
          href={item.href}
          {...(item.external
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {})}
          aria-label={item.external ? `${item.label} profile` : `Email ${item.label}`}
          className={iconBoxClass}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}
