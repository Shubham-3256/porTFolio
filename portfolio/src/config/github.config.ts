export interface FeaturedRepositoryConfig {
  readonly name: string;
  readonly displayOrder: number;
  readonly featured: boolean;
  readonly customDescription?: string;
  readonly relatedProjectSlug?: string;
  readonly coverImage?: string;
}

export const GITHUB_CONFIG = {
  revalidateSeconds: 3600,
  maxRepositories: 6,
  featuredRepositories: [] as readonly FeaturedRepositoryConfig[],
} as const;
