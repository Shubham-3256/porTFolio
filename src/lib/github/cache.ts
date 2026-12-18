import type { GitHubPortfolioResult } from './types';

interface CacheEntry {
  readonly expiresAt: number;
  readonly data: GitHubPortfolioResult;
}

const memoryCache = new Map<string, CacheEntry>();

export function getCachedGitHubData(
  username: string,
  now = Date.now(),
): GitHubPortfolioResult | null {
  const entry = memoryCache.get(username);
  if (!entry) return null;
  if (now >= entry.expiresAt) {
    memoryCache.delete(username);
    return null;
  }
  return entry.data;
}

export function setCachedGitHubData(
  username: string,
  data: GitHubPortfolioResult,
  ttlSeconds: number,
  now = Date.now(),
): void {
  memoryCache.set(username, {
    expiresAt: now + ttlSeconds * 1000,
    data,
  });
}

export function clearGitHubCache(): void {
  memoryCache.clear();
}
