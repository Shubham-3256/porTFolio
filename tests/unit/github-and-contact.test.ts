import assert from 'node:assert/strict';
import { clearGitHubCache } from '@/lib/github/cache';
import { getGitHubPortfolioData } from '@/lib/github/client';
import {
  CONTACT_BACKEND_CONFIG,
  isValidEmail,
  isValidHttpUrl,
  validateContactInput,
} from '@/lib/validation/contact';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function runPhase05Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. URL validation
  assert.equal(isValidHttpUrl('https://github.com/example'), true);
  assert.equal(isValidHttpUrl('http://localhost:3000/demo'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('ftp://files.example.org'), false);
  assert.equal(isValidHttpUrl('/documents/resume.pdf'), false);
  assert.equal(isValidHttpUrl(''), false);
  checks.push('URL validation');

  // 2. Email validation
  assert.equal(isValidEmail('engineer@example.org'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('missing-domain@'), false);
  assert.equal(isValidEmail(''), false);
  checks.push('Email validation');

  // 3. Contact form validation & backend readiness flag
  assert.equal(typeof CONTACT_BACKEND_CONFIG.enabled, 'boolean');
  assert.ok(CONTACT_BACKEND_CONFIG.unavailableReason.length > 0);

  const emptyValidation = validateContactInput({
    name: '',
    email: 'not-an-email',
    subject: 'S'.repeat(161),
    message: 'Short',
  });
  assert.equal(emptyValidation.valid, false);
  assert.ok(emptyValidation.errors.name);
  assert.ok(emptyValidation.errors.email);
  assert.ok(emptyValidation.errors.subject);
  assert.ok(emptyValidation.errors.message);

  const validInput = validateContactInput({
    name: 'Ada Lovelace',
    email: 'ada@analyticalengine.org',
    subject: 'Research collaboration on neural interpretability',
    message:
      'Interested in discussing the phase portrait activation mechanics inside Neural Engine.',
  });
  assert.equal(validInput.valid, true);
  assert.deepEqual(validInput.errors, {});
  checks.push('Contact form validation');

  // 4. GitHub client — unconfigured username
  clearGitHubCache();
  const unconfigured = await getGitHubPortfolioData({
    username: '',
    token: '',
    bypassCache: true,
  });
  assert.equal(unconfigured.status, 'unconfigured');
  assert.equal(unconfigured.profile, null);
  assert.equal(unconfigured.repositories.length, 0);
  assert.equal(unconfigured.calendar, null);
  checks.push('GitHub unconfigured fallback');

  // 5. GitHub client — mocked REST profile & repos without token
  clearGitHubCache();
  let fetchCount = 0;
  const mockRestFetch = (async (input: string | URL | Request) => {
    fetchCount += 1;
    const url = typeof input === 'string' ? input : input.toString();

    if (url.endsWith('/users/octo-ml')) {
      return jsonResponse({
        login: 'octo-ml',
        name: 'Octo ML',
        avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
        bio: 'Machine Learning Systems',
        html_url: 'https://github.com/octo-ml',
        public_repos: 12,
        followers: 34,
      });
    }

    if (url.includes('/users/octo-ml/repos')) {
      return jsonResponse([
        {
          id: 101,
          name: 'neural-engine',
          description: 'Interactive neural network laboratory',
          language: 'TypeScript',
          stargazers_count: 15,
          forks_count: 3,
          updated_at: '2026-03-10T12:00:00Z',
          html_url: 'https://github.com/octo-ml/neural-engine',
          fork: false,
        },
        {
          id: 102,
          name: 'forked-sample',
          description: 'Should be filtered if fork handling excludes forks',
          language: 'Python',
          stargazers_count: 1,
          forks_count: 0,
          updated_at: '2026-03-01T12:00:00Z',
          html_url: 'https://github.com/octo-ml/forked-sample',
          fork: true,
        },
        {
          id: 103,
          name: 'tabular-bench',
          description: 'Benchmarking suite',
          language: 'Python',
          stargazers_count: 7,
          forks_count: 2,
          updated_at: '2026-02-15T09:30:00Z',
          html_url: 'https://github.com/octo-ml/tabular-bench',
          fork: false,
        },
      ]);
    }

    return jsonResponse({ message: 'Unexpected URL' }, 404);
  }) as typeof fetch;

  const restResult = await getGitHubPortfolioData({
    username: 'octo-ml',
    token: '',
    fetchImpl: mockRestFetch,
  });

  assert.equal(restResult.status, 'ok');
  assert.equal(restResult.profile?.login, 'octo-ml');
  assert.equal(restResult.profile?.publicRepos, 12);
  assert.equal(restResult.repositories.length, 2);
  assert.equal(restResult.totalFetchedRepoStars, 22);
  assert.equal(restResult.calendar, null);
  checks.push('GitHub mocked REST profile + repos');

  // 6. GitHub cache hit verification
  const countBeforeCacheHit = fetchCount;
  const cachedResult = await getGitHubPortfolioData({
    username: 'octo-ml',
    token: '',
    fetchImpl: mockRestFetch,
  });
  assert.equal(cachedResult.status, 'ok');
  assert.equal(fetchCount, countBeforeCacheHit);
  checks.push('GitHub in-memory cache reuse');

  // 7. GitHub client — mocked REST + GraphQL calendar with token
  clearGitHubCache();
  const mockGraphqlFetch = (async (input: string | URL | Request) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url === 'https://api.github.com/graphql') {
      return jsonResponse({
        data: {
          user: {
            contributionsCollection: {
              contributionCalendar: {
                totalContributions: 42,
                weeks: [
                  {
                    contributionDays: [
                      {
                        date: '2026-03-01',
                        contributionCount: 4,
                        contributionLevel: 'SECOND_QUARTILE',
                      },
                      {
                        date: '2026-03-02',
                        contributionCount: 0,
                        contributionLevel: 'NONE',
                      },
                    ],
                  },
                ],
              },
            },
          },
        },
      });
    }

    return mockRestFetch(input);
  }) as typeof fetch;

  const fullResult = await getGitHubPortfolioData({
    username: 'octo-ml',
    token: 'test-server-only-token',
    fetchImpl: mockGraphqlFetch,
    bypassCache: true,
  });

  assert.equal(fullResult.status, 'ok');
  assert.equal(fullResult.calendar?.totalContributions, 42);
  assert.equal(fullResult.calendar?.weeks.length, 1);
  assert.equal(fullResult.calendar?.weeks[0]?.days[0]?.level, 2);
  checks.push('GitHub mocked GraphQL contribution calendar');

  // 8. GitHub client — graceful rate limit / error fallback
  clearGitHubCache();
  const mockRateLimitedFetch = (async () =>
    jsonResponse({ message: 'API rate limit exceeded' }, 403)) as typeof fetch;

  const errorResult = await getGitHubPortfolioData({
    username: 'octo-ml',
    token: '',
    fetchImpl: mockRateLimitedFetch,
    bypassCache: true,
  });

  assert.equal(errorResult.status, 'error');
  assert.ok(errorResult.errorMessage && errorResult.errorMessage.length > 0);
  assert.equal(errorResult.profile, null);
  checks.push('GitHub graceful error / rate-limit fallback');

  return { passed: checks.length, checks };
}
