import { ArrowUpRight, Github } from 'lucide-react';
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
    <div className="flex flex-col justify-between gap-5 rounded-sm border border-border bg-surface p-6 sm:flex-row sm:items-center">
      <div className="flex items-start gap-4 sm:items-center">
        {safeAvatarUrl ? (
          <SafeResponsiveImage
            src={safeAvatarUrl}
            alt={`${displayName} GitHub avatar`}
            width={64}
            height={64}
            sizes="64px"
            className="h-16 w-16 shrink-0 rounded-sm border border-border object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-elevated font-mono text-sm text-text-muted">
            <Github className="h-6 w-6" aria-hidden="true" />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="font-headline text-xl font-semibold tracking-tight text-text-primary">
              {displayName}
            </h3>
            <span className="font-mono text-xs text-signal">@{profile.login}</span>
          </div>
          {profile.bio && (
            <p className="max-w-xl font-body text-sm leading-relaxed text-text-secondary">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      {safeProfileUrl && (
        <a
          href={safeProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-sm border border-border-strong bg-surface-elevated px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Github className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
          <span>View GitHub Profile</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
