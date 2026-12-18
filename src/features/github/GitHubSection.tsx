import { GridLineDraw, MaskedTextReveal } from '@/components/motion';
import {
  EditorialHeading,
  StructuralContainer,
  TechnicalIndex,
} from '@/components/ui/brutalist';
import type { GitHubPortfolioResult } from '@/lib/github/types';
import { ContributionCalendar } from './ContributionCalendar';
import { FeaturedRepoShowcases } from './FeaturedRepoShowcases';
import { GitHubProfile } from './GitHubProfile';
import { GitHubStats } from './GitHubStats';
import { RepositoryArchive } from './RepositoryArchive';

export function GitHubSection({ data }: { data: GitHubPortfolioResult }) {
  if (data.status !== 'ok' || !data.profile) {
    return null;
  }

  const showcasedRepos = data.repositories.slice(0, 4);
  const showcasedIds = new Set(showcasedRepos.map((r) => r.id));
  const archiveRepos = data.repositories.filter((r) => !showcasedIds.has(r.id));

  return (
    <section
      id="open-source"
      aria-labelledby="heading-open-source"
      className="scroll-mt-20 border-b border-[var(--vi-outline-variant)] bg-[var(--vi-surface)]"
    >
      <StructuralContainer className="py-16 lg:py-24">
        <div className="flex flex-col gap-10 lg:gap-12">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-6 pb-8">
            <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <TechnicalIndex className="mb-3">03 — OPEN SOURCE WORK</TechnicalIndex>
                <MaskedTextReveal>
                  <EditorialHeading id="heading-open-source" as="h2" variant="display-lg">
                    SELECTED ENGINEERING
                  </EditorialHeading>
                </MaskedTextReveal>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--vi-ink-variant)] tabular-nums">
                  LIVE GITHUB REPOSITORIES · NON-FORK SYSTEMS
                </p>
              </div>
            </div>
            <GridLineDraw />
          </div>

          {/* Alternating Prominent Project Showcases */}
          <FeaturedRepoShowcases repositories={showcasedRepos} />

          {/* Repository Archive + Contribution Activity */}
          <div className="grid grid-cols-1 gap-10 pt-4 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <RepositoryArchive
                repositories={archiveRepos}
                allRepositoriesCount={data.repositories.length}
                allRepositories={data.repositories}
              />
            </div>

            <div className="flex flex-col gap-6 lg:col-span-6 lg:border-l lg:border-[var(--vi-outline-variant)] lg:pl-10">
              {data.calendar && <ContributionCalendar calendar={data.calendar} />}
              <GitHubStats
                publicRepos={data.profile.publicRepos}
                totalStars={data.totalFetchedRepoStars}
                followers={data.profile.followers}
              />
              <GitHubProfile profile={data.profile} />
            </div>
          </div>
        </div>
      </StructuralContainer>
    </section>
  );
}
