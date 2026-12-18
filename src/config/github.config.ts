export interface FeaturedRepositoryConfig {
  readonly name: string;
  readonly displayOrder: number;
  readonly featured: boolean;
  readonly customDescription?: string;
  readonly liveWebsiteUrl?: string;
}

export const GITHUB_CONFIG = {
  revalidateSeconds: 3600,
  maxRepositories: 100,
  featuredRepositories: [] as readonly FeaturedRepositoryConfig[],
} as const;
