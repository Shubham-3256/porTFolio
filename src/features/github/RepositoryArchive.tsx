'use client';

import { useState } from 'react';
import { DirectionalLink } from '@/components/ui/brutalist';
import type { GitHubRepository } from '@/lib/github/types';
import { isValidHttpUrl } from '@/lib/validation/contact';

interface RepositoryArchiveProps {
  repositories: readonly GitHubRepository[];
  allRepositoriesCount: number;
  allRepositories: readonly GitHubRepository[];
}

function formatUpdatedDate(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(parsed));
}

export function RepositoryArchive({
  repositories,
  allRepositoriesCount,
  allRepositories,
}: RepositoryArchiveProps) {
  const [showAllSynced, setShowAllSynced] = useState(repositories.length === 0);
  const [expandedCount, setExpandedCount] = useState(false);

  const sourceList = showAllSynced ? allRepositories : repositories;
  const visibleRepos = expandedCount ? sourceList : sourceList.slice(0, 6);
  const hasMore = sourceList.length > 6;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-3">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--vi-ink)]">
            Repository Archive
          </h3>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--vi-ink-variant)] tabular-nums">
            {sourceList.length} {showAllSynced ? 'SYNCED' : 'ARCHIVED'}
          </span>
        </div>

        {repositories.length > 0 && allRepositoriesCount > repositories.length && (
          <button
            type="button"
            onClick={() => setShowAllSynced((prev) => !prev)}
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent)]"
          >
            {showAllSynced
              ? `Archive Only (${repositories.length})`
              : `View All Synced (${allRepositoriesCount})`}
          </button>
        )}
      </div>

      {sourceList.length === 0 ? (
        <div className="border-t border-b border-[var(--vi-outline-variant)] py-6 font-mono text-xs text-[var(--vi-ink-variant)]">
          No additional public repositories in archive.
        </div>
      ) : (
        <div className="border-t border-[var(--vi-ink)]">
          <div className="divide-y divide-[var(--vi-outline-variant)] border-b border-[var(--vi-outline-variant)]">
            {visibleRepos.map((repo) => {
              const safeRepoUrl = isValidHttpUrl(repo.htmlUrl) ? repo.htmlUrl : '';
              const safeLiveUrl = isValidHttpUrl(repo.liveWebsiteUrl ?? '')
                ? repo.liveWebsiteUrl!
                : '';

              return (
                <div
                  key={repo.id}
                  className="flex flex-col gap-3 py-4 transition-colors duration-150 hover:bg-[var(--vi-surface-low)]/60 px-2 -mx-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-display text-base font-medium text-[var(--vi-ink)] break-all">
                        {repo.name}
                      </span>
                      {repo.language && (
                        <span className="border border-[var(--vi-outline-variant)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--vi-ink-variant)]">
                          {repo.language}
                        </span>
                      )}
                    </div>

                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--vi-ink-variant)] tabular-nums">
                      {repo.stargazersCount.toLocaleString()} ★ ·{' '}
                      {repo.forksCount.toLocaleString()} FORKS ·{' '}
                      {formatUpdatedDate(repo.updatedAt)}
                    </span>
                  </div>

                  <p className="font-body text-sm leading-relaxed text-[var(--vi-ink-variant)] line-clamp-2">
                    {repo.description || 'No repository description provided.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-4">
                    {safeRepoUrl && (
                      <DirectionalLink
                        href={safeRepoUrl}
                        external
                        className="text-[11px] text-[var(--vi-ink)] hover:text-[var(--vi-accent)]"
                      >
                        Source
                      </DirectionalLink>
                    )}
                    {safeLiveUrl && (
                      <DirectionalLink
                        href={safeLiveUrl}
                        external
                        className="text-[11px] text-[var(--vi-accent)]"
                      >
                        Live Site
                      </DirectionalLink>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <button
              type="button"
              onClick={() => setExpandedCount((prev) => !prev)}
              aria-expanded={expandedCount}
              className="mt-3 w-full border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--vi-ink)] transition-colors hover:border-[var(--vi-accent)] hover:text-[var(--vi-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent)]"
            >
              {expandedCount
                ? 'Collapse Archive [−]'
                : `Expand Full Archive (${sourceList.length}) [+]`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
