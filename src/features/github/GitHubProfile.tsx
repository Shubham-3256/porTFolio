import { Github } from 'lucide-react';
import { DirectionalLink } from '@/components/ui/brutalist';
import { SafeResponsiveImage } from '@/components/ui/SafeResponsiveImage';
import type { GitHubProfileData } from '@/lib/github/types';
import { isValidHttpUrl } from '@/lib/validation/contact';

interface GitHubProfileProps {
  profile: GitHubProfileData;
}

export function GitHubProfile({ profile }: GitHubProfileProps) {
  const safeAvatarUrl = isValidHttpUrl(profile.avatarUrl) ? profile.avatarUrl : '';
  const safeProfileUrl = isValidHttpUrl(profile.htmlUrl) ? profile.htmlUrl : '';
  const displayName = profile.name?.trim() || profile.login;

  return (
    <div className="flex flex-col justify-between gap-5 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)] p-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-4 sm:items-center">
        {safeAvatarUrl ? (
          <SafeResponsiveImage
            src={safeAvatarUrl}
            alt={`${displayName} GitHub avatar`}
            width={56}
            height={56}
            sizes="56px"
            className="h-14 w-14 shrink-0 border border-[var(--vi-outline-variant)] object-cover grayscale"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] font-mono text-sm text-[var(--vi-ink-variant)]">
            <Github className="h-5 w-5" aria-hidden="true" />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="font-display text-lg font-medium tracking-tight text-[var(--vi-ink)]">
              {displayName}
            </h3>
            <span className="font-mono text-xs text-[var(--vi-accent)]">
              @{profile.login}
            </span>
          </div>
          {profile.bio && (
            <p className="max-w-xl font-body text-sm leading-relaxed text-[var(--vi-ink-variant)]">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      {safeProfileUrl && (
        <DirectionalLink
          href={safeProfileUrl}
          external
          className="shrink-0 border border-[var(--vi-ink)] px-4 py-2.5 text-[var(--vi-ink)] hover:border-[var(--vi-accent)] hover:text-[var(--vi-accent)]"
        >
          View GitHub Profile
        </DirectionalLink>
      )}
    </div>
  );
}
