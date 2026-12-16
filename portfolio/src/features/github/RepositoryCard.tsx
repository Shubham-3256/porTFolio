import { ArrowUpRight, GitFork, Star } from 'lucide-react';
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
    <article className="motion-surface-theme flex flex-col justify-between gap-5 rounded-sm border border-border bg-surface p-5 hover:-translate-y-[2px] hover:border-border-strong motion-reduce:hover:translate-y-0">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-headline text-base font-semibold tracking-tight text-text-primary break-all">
            {repository.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {repository.featured && (
              <span className="rounded-sm border border-accent bg-surface-elevated px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                Featured
              </span>
            )}
            {repository.language && (
              <span className="rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[10px] text-text-secondary">
                {repository.language}
              </span>
            )}
          </div>
        </div>

        <p
          className={
            repository.description
              ? 'font-body text-sm leading-relaxed text-text-secondary line-clamp-3'
              : 'font-body text-sm italic leading-relaxed text-text-muted'
          }
        >
          {repository.description || 'No repository summary provided.'}
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t border-border pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-text-muted">
          <div className="flex items-center gap-3.5 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              <span>{repository.stargazersCount.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{repository.forksCount.toLocaleString()}</span>
            </span>
          </div>
          <span>Updated {formatUpdatedDate(repository.updatedAt)}</span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-4">
          {safeRepoUrl && (
            <a
              href={safeRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/src inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors duration-[180ms] hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>Source</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-[180ms] group-hover/src:translate-x-[2px] group-hover/src:-translate-y-[2px] motion-reduce:transition-none"
                aria-hidden="true"
              />
            </a>
          )}

          {safeLiveUrl && (
            <a
              href={safeLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/live inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-signal transition-colors duration-[180ms] hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>Live Site</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-[180ms] group-hover/live:translate-x-[2px] group-hover/live:-translate-y-[2px] motion-reduce:transition-none"
                aria-hidden="true"
              />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
