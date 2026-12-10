import {
  ContributionCalendar,
  GitHubProfile,
  GitHubStats,
  RepositoryCard,
} from '@/components/github';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import { getGitHubPortfolioData } from '@/lib/github/client';
import type {
  FeaturedGitHubRepoRecord,
  ProfileContent,
  SiteSettings,
} from '@/types/portfolio';

interface GitHubSectionProps {
  profile?: ProfileContent;
  settings?: SiteSettings;
  featuredRepos?: readonly FeaturedGitHubRepoRecord[];
}

export async function GitHubSection({
  profile,
  settings,
  featuredRepos = [],
}: GitHubSectionProps = {}) {
  if (settings && !settings.showGitHubSection) {
    return null;
  }

  const configuredUsername = (
    settings?.githubUsername ||
    profile?.githubUsername ||
    process.env.GITHUB_USERNAME ||
    ''
  ).trim();

  if (!configuredUsername) {
    // Do not show internal setup / unconfigured notices to public visitors
    return null;
  }

  const data = await getGitHubPortfolioData({
    username: configuredUsername,
    featuredRepositories: featuredRepos
      .filter((r) => r.visible)
      .map((r) => ({
        name: r.repoName,
        displayOrder: r.displayOrder,
        featured: r.featured,
        customDescription: r.customDescription || undefined,
        relatedProjectSlug: r.relatedProjectSlug || undefined,
        coverImage: r.coverImage || undefined,
      })),
  });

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
              eyebrow="07 / OPEN SOURCE"
              title="Beyond the portfolio."
              description="Live public engineering activity, standalone repositories, and open-source codebases synchronized via GitHub."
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
                      Selected Public Repositories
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
