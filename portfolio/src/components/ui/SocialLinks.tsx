import type { ReactNode } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import type { ProfileContent } from '@/types/portfolio';
import { PROFILE_CONTENT } from '@/content/profile';
import { cn } from '@/lib/cn';
import { resolveSocialPlatform } from '@/lib/socialPlatforms';
import { isValidEmail, isValidHttpUrl } from '@/lib/validation/contact';
import { SocialPlatformIcon } from './SocialPlatformIcon';

export type SocialLinksVariant = 'icons' | 'labeled';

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
  includeEmail = true,
  className,
}: SocialLinksProps) {
  const links = resolveSocialLinks(profile, includeEmail);

  if (links.length === 0) {
    return null;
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
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-3.5 py-2 font-mono text-xs text-text-secondary transition-colors hover:border-accent hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {item.icon}
            <span>{item.label}</span>
            {item.external && (
              <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
            )}
          </a>
        ))}
      </div>
    );
  }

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
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border text-text-secondary transition-colors hover:border-accent hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}
