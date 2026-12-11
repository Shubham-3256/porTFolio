import {
  GITHUB_CONFIG,
  type FeaturedRepositoryConfig,
} from '@/config/github.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { isValidHttpUrl } from '@/lib/validation/contact';
import { getCachedGitHubData, setCachedGitHubData } from './cache';
import { GITHUB_CONTRIBUTION_CALENDAR_QUERY } from './queries';
import type {
  ContributionDay,
  ContributionWeek,
  GitHubContributionCalendar,
  GitHubPortfolioResult,
  GitHubProfileData,
  GitHubRepository,
} from './types';

type FetchFn = typeof fetch;

interface GitHubRestUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
}

interface GitHubRestRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  html_url: string;
  fork: boolean;
}

interface GitHubGraphqlResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: Array<{
            contributionDays: Array<{
              date: string;
              contributionCount: number;
              contributionLevel:
                | 'NONE'
                | 'FIRST_QUARTILE'
                | 'SECOND_QUARTILE'
                | 'THIRD_QUARTILE'
                | 'FOURTH_QUARTILE';
            }>;
          }>;
        };
      };
    };
  };
}

function mapLevel(
  lvl:
    | 'NONE'
    | 'FIRST_QUARTILE'
    | 'SECOND_QUARTILE'
    | 'THIRD_QUARTILE'
    | 'FOURTH_QUARTILE',
): 0 | 1 | 2 | 3 | 4 {
  switch (lvl) {
    case 'FIRST_QUARTILE':
      return 1;
    case 'SECOND_QUARTILE':
      return 2;
    case 'THIRD_QUARTILE':
      return 3;
    case 'FOURTH_QUARTILE':
      return 4;
    default:
      return 0;
  }
}

export async function getGitHubPortfolioData(options?: {
  username?: string;
  token?: string;
  fetchImpl?: FetchFn;
  bypassCache?: boolean;
  repositoryLimit?: number;
  hiddenRepositories?: readonly string[];
  featuredRepositories?: readonly FeaturedRepositoryConfig[];
}): Promise<GitHubPortfolioResult> {
  const username = (
    options?.username ??
    process.env.GITHUB_USERNAME ??
    PROFILE_CONTENT.githubUsername ??
    ''
  ).trim();

  if (!username) {
    return {
      status: 'unconfigured',
      profile: null,
      repositories: [],
      totalFetchedRepoStars: 0,
      calendar: null,
    };
  }

  const useResultCache = !options?.bypassCache && options?.featuredRepositories === undefined && options?.repositoryLimit === undefined && options?.hiddenRepositories === undefined;
  if (useResultCache) {
    const cached = getCachedGitHubData(username);
    if (cached) return cached;
  }

  const token = (options?.token ?? process.env.GITHUB_TOKEN ?? '').trim();
  const fetchFn = options?.fetchImpl ?? fetch;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Visible-Intelligence-Portfolio',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetchFn(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        next: { revalidate: GITHUB_CONFIG.revalidateSeconds },
      }),
      fetchFn(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
        {
          headers,
          next: { revalidate: GITHUB_CONFIG.revalidateSeconds },
        },
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      const code = !userRes.ok ? userRes.status : reposRes.status;
      return {
        status: 'error',
        profile: null,
        repositories: [],
        totalFetchedRepoStars: 0,
        calendar: null,
        errorMessage:
          code === 403 || code === 429
            ? 'GitHub API rate limit reached. Try again later.'
            : `Unable to load GitHub profile (HTTP ${code}).`,
      };
    }

    const userJson = (await userRes.json()) as GitHubRestUser;
    const reposJson = (await reposRes.json()) as GitHubRestRepo[];

    const profile: GitHubProfileData = {
      login: userJson.login,
      name: userJson.name,
      avatarUrl: isValidHttpUrl(userJson.avatar_url) ? userJson.avatar_url : '',
      bio: userJson.bio,
      htmlUrl: isValidHttpUrl(userJson.html_url)
        ? userJson.html_url
        : `https://github.com/${encodeURIComponent(userJson.login)}`,
      publicRepos: userJson.public_repos,
      followers: userJson.followers,
    };

    const configuredFeatured = options?.featuredRepositories ?? GITHUB_CONFIG.featuredRepositories;

    const curatedMap = new Map(
      configuredFeatured.map((c) => [c.name.toLowerCase(), c]),
    );

    const nonForkRepos = reposJson.filter((r) => !r.fork);
    const totalFetchedRepoStars = nonForkRepos.reduce(
      (sum, r) => sum + (r.stargazers_count ?? 0),
      0,
    );

    const hidden = new Set(options?.hiddenRepositories?.map((name) => name.toLowerCase()));
    const mappedRepos: GitHubRepository[] = nonForkRepos.filter((repo) => !hidden.has(repo.name.toLowerCase())).map((r) => {
      const curated = curatedMap.get(r.name.toLowerCase());
      return {
        id: r.id,
        name: r.name,
        description:
          curated?.customDescription?.trim() || r.description,
        language: r.language,
        stargazersCount: r.stargazers_count ?? 0,
        forksCount: r.forks_count ?? 0,
        updatedAt: r.updated_at,
        htmlUrl: isValidHttpUrl(r.html_url) ? r.html_url : profile.htmlUrl,
        liveWebsiteUrl:
          curated?.liveWebsiteUrl && isValidHttpUrl(curated.liveWebsiteUrl)
            ? curated.liveWebsiteUrl
            : undefined,
        featured: Boolean(curated?.featured),
      };
    });

    // Sort featured curated repos first by displayOrder, then by stars/updatedAt
    mappedRepos.sort((a, b) => {
      const ca = curatedMap.get(a.name.toLowerCase());
      const cb = curatedMap.get(b.name.toLowerCase());
      if (ca && cb) return ca.displayOrder - cb.displayOrder;
      if (ca) return -1;
      if (cb) return 1;
      return b.stargazersCount - a.stargazersCount;
    });

    const selectedRepos = mappedRepos.slice(0, options?.repositoryLimit ?? GITHUB_CONFIG.maxRepositories);

    // Optional GraphQL contribution calendar (requires server-side token)
    let calendar: GitHubContributionCalendar | null = null;
    if (token && options?.repositoryLimit === undefined) {
      try {
        const gqlRes = await fetchFn('https://api.github.com/graphql', {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: GITHUB_CONTRIBUTION_CALENDAR_QUERY,
            variables: { login: username },
          }),
          next: { revalidate: GITHUB_CONFIG.revalidateSeconds },
        });
        if (gqlRes.ok) {
          const gqlJson = (await gqlRes.json()) as GitHubGraphqlResponse;
          const cal =
            gqlJson.data?.user?.contributionsCollection?.contributionCalendar;
          if (cal) {
            const weeks: ContributionWeek[] = cal.weeks.map((w) => ({
              days: w.contributionDays.map(
                (d): ContributionDay => ({
                  date: d.date,
                  count: d.contributionCount,
                  level: mapLevel(d.contributionLevel),
                }),
              ),
            }));
            calendar = {
              totalContributions: cal.totalContributions,
              weeks,
            };
          }
        }
      } catch {
        // Gracefully omit calendar if GraphQL fails while keeping REST profile/repos
      }
    }

    const result: GitHubPortfolioResult = {
      status: 'ok',
      profile,
      repositories: selectedRepos,
      totalFetchedRepoStars,
      calendar,
    };

    if (useResultCache) {
      setCachedGitHubData(username, result, GITHUB_CONFIG.revalidateSeconds);
    }

    return result;
  } catch {
    return {
      status: 'error',
      profile: null,
      repositories: [],
      totalFetchedRepoStars: 0,
      calendar: null,
      errorMessage: 'Unable to reach GitHub API.',
    };
  }
}
