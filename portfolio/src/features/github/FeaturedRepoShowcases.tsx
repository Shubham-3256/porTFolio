import {
  DirectionalImageReveal,
  MaskedTextReveal,
  MotionGroupItem,
} from '@/components/motion';
import { DirectionalLink } from '@/components/ui/brutalist';
import type { GitHubRepository } from '@/lib/github/types';
import { isValidHttpUrl } from '@/lib/validation/contact';
import { ProjectVisualPreview } from './ProjectVisualPreview';

interface FeaturedRepoShowcasesProps {
  repositories: readonly GitHubRepository[];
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

export function FeaturedRepoShowcases({
  repositories,
}: FeaturedRepoShowcasesProps) {
  if (repositories.length === 0) return null;

  return (
    <div className="divide-y divide-[var(--vi-outline-variant)] border-b border-[var(--vi-outline-variant)]">
      {repositories.map((repo, index) => {
        const isReversed = index % 2 === 1;
        const safeRepoUrl = isValidHttpUrl(repo.htmlUrl) ? repo.htmlUrl : '';
        const safeLiveUrl = isValidHttpUrl(repo.liveWebsiteUrl ?? '')
          ? repo.liveWebsiteUrl!
          : '';

        return (
          <article
            key={repo.id}
            className="grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-12 lg:gap-10 lg:py-14"
          >
            <div
              className={
                isReversed
                  ? 'lg:order-2 lg:col-span-7'
                  : 'lg:order-1 lg:col-span-7'
              }
            >
              <DirectionalImageReveal>
                <ProjectVisualPreview repository={repo} index={index} />
              </DirectionalImageReveal>
            </div>

            <div
              className={
                isReversed
                  ? 'flex flex-col gap-5 lg:order-1 lg:col-span-5 lg:pr-4'
                  : 'flex flex-col gap-5 lg:order-2 lg:col-span-5 lg:pl-4'
              }
            >
              <MotionGroupItem index={index}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--vi-outline-variant)] pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--vi-accent)]">
                    {String(index + 1).padStart(2, '0')} /{' '}
                    {repo.featured ? 'FEATURED SYSTEM' : 'PUBLIC SYSTEM'}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--vi-ink-variant)] tabular-nums">
                    {repo.stargazersCount.toLocaleString()} ★ ·{' '}
                    {repo.forksCount.toLocaleString()} FORKS ·{' '}
                    {formatUpdatedDate(repo.updatedAt)}
                  </span>
                </div>
              </MotionGroupItem>

              <MaskedTextReveal delayMs={50}>
                <h3 className="font-display text-2xl font-medium tracking-tight text-[var(--vi-ink)] sm:text-3xl break-words">
                  {repo.name}
                </h3>
              </MaskedTextReveal>

              <p className="font-body text-base leading-relaxed text-[var(--vi-ink-variant)] text-pretty">
                {repo.description || 'Public non-fork engineering repository synchronized from GitHub.'}
              </p>

              <div className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                {repo.language && (
                  <span className="border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] px-2.5 py-1 text-[var(--vi-ink)]">
                    {repo.language}
                  </span>
                )}
                {repo.featured && (
                  <span className="border border-[var(--vi-accent)] px-2.5 py-1 text-[var(--vi-accent)]">
                    Curated
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {safeRepoUrl && (
                  <DirectionalLink
                    href={safeRepoUrl}
                    external
                    className="border border-[var(--vi-ink)] px-4 py-2.5 text-[var(--vi-ink)] hover:border-[var(--vi-accent)] hover:text-[var(--vi-accent)]"
                  >
                    GitHub
                  </DirectionalLink>
                )}

                {safeLiveUrl && (
                  <DirectionalLink
                    href={safeLiveUrl}
                    external
                    className="border border-[var(--vi-accent-fill,#0009F2)] bg-[var(--vi-accent-fill,#0009F2)] px-4 py-2.5 text-[#FFFFFF] hover:bg-[var(--vi-ink)] hover:border-[var(--vi-ink)]"
                  >
                    Live Site
                  </DirectionalLink>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
