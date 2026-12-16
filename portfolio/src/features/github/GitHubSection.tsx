import { ContributionCalendar } from './ContributionCalendar';
import { GitHubProfile } from './GitHubProfile';
import { GitHubStats } from './GitHubStats';
import { RepositoryCard } from './RepositoryCard';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import type { GitHubPortfolioResult } from '@/lib/github/types';
export function GitHubSection({ data }: { data: GitHubPortfolioResult }) {
  if (data.status !== 'ok' || !data.profile) {
    return null;
  }

  return (
    <Section id="open-source" aria-labelledby="heading-open-source" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <div className="flex flex-col gap-10">
            <SectionHeading
              id="heading-open-source"
              eyebrow="03 / OPEN SOURCE"
              title="Github"
            />

            <div className="flex flex-col gap-6">
              <GitHubProfile profile={data.profile} />

              <GitHubStats
                publicRepos={data.profile.publicRepos}
                totalStars={data.totalFetchedRepoStars}
                followers={data.profile.followers}
              />

              {data.calendar && (
                <ContributionCalendar calendar={data.calendar} />
              )}

              {data.repositories.length > 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                      Public Repositories
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">
                      Showing {data.repositories.length} repositories
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {data.repositories.map((repo) => (
                      <RepositoryCard key={repo.id} repository={repo} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </MotionReveal>
      </Container>
    </Section>
  );
}
