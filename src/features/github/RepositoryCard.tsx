import { DirectionalLink } from '@/components/ui/brutalist';
import type { GitHubRepository } from '@/lib/github/types';
import { isValidHttpUrl } from '@/lib/validation/contact';

interface RepositoryCardProps {
  repository: GitHubRepository;
}

function formatUpdatedDate(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(parsed));
}

export function RepositoryCard({ repository }: RepositoryCardProps) {
  const safeRepoUrl = isValidHttpUrl(repository.htmlUrl)
    ? repository.htmlUrl
    : '';
  const safeLiveUrl = isValidHttpUrl(repository.liveWebsiteUrl ?? '')
    ? repository.liveWebsiteUrl!
    : '';

  return (
    <article className="flex flex-col justify-between gap-5 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)] p-5 transition-colors hover:border-[var(--vi-ink)]">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-display text-base font-medium tracking-tight text-[var(--vi-ink)] break-all">
            {repository.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em]">
            {repository.featured && (
              <span className="border border-[var(--vi-accent)] px-2 py-0.5 text-[var(--vi-accent)]">
                Featured
              </span>
            )}
            {repository.language && (
              <span className="border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] px-2 py-0.5 text-[var(--vi-ink-variant)]">
                {repository.language}
              </span>
            )}
          </div>
        </div>

        <p
          className={
            repository.description
              ? 'font-body text-sm leading-relaxed text-[var(--vi-ink-variant)] line-clamp-3'
              : 'font-body text-sm italic leading-relaxed text-[var(--vi-ink-variant)]'
          }
        >
          {repository.description || 'No repository summary provided.'}
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t border-[var(--vi-outline-variant)] pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--vi-ink-variant)] tabular-nums">
          <span>
            {repository.stargazersCount.toLocaleString()} ★ ·{' '}
            {repository.forksCount.toLocaleString()} FORKS
          </span>
          <span>Updated {formatUpdatedDate(repository.updatedAt)}</span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-4">
          {safeRepoUrl && (
            <DirectionalLink href={safeRepoUrl} external>
              Source
            </DirectionalLink>
          )}
          {safeLiveUrl && (
            <DirectionalLink
              href={safeLiveUrl}
              external
              className="text-[var(--vi-accent)]"
            >
              Live Site
            </DirectionalLink>
          )}
        </div>
      </div>
    </article>
  );
}
