export interface GitHubProfileData {
  readonly login: string;
  readonly name: string | null;
  readonly avatarUrl: string;
  readonly bio: string | null;
  readonly htmlUrl: string;
  readonly publicRepos: number;
  readonly followers: number;
}

export interface GitHubRepository {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly language: string | null;
  readonly stargazersCount: number;
  readonly forksCount: number;
  readonly updatedAt: string;
  readonly htmlUrl: string;
  readonly featured: boolean;
  readonly relatedProjectSlug?: string;
}

export interface ContributionDay {
  readonly date: string;
  readonly count: number;
  readonly level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionWeek {
  readonly days: readonly ContributionDay[];
}

export interface GitHubContributionCalendar {
  readonly totalContributions: number;
  readonly weeks: readonly ContributionWeek[];
}

export type GitHubDataStatus = 'unconfigured' | 'ok' | 'error';

export interface GitHubPortfolioResult {
  readonly status: GitHubDataStatus;
  readonly profile: GitHubProfileData | null;
  readonly repositories: readonly GitHubRepository[];
  readonly totalFetchedRepoStars: number;
  readonly calendar: GitHubContributionCalendar | null;
  readonly errorMessage?: string;
}
