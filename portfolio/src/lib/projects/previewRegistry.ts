import { resolvePublicSupportingAssetUrl } from '@/lib/identityAndJourney';
import { getPublishedProjectsOnly } from '@/lib/technologyRelationships';
import type { ProjectCategory, ProjectItem } from '@/types/portfolio';

export type ProjectPreviewKind =
  | 'neural-engine'
  | 'uav-trajectory'
  | 'multi-agent'
  | 'ecotrack'
  | 'aqi'
  | 'fastdrop'
  | 'generic';

export const KNOWN_PROJECT_PREVIEW_MAP: Readonly<
  Record<string, Exclude<ProjectPreviewKind, 'generic'>>
> = {
  'neural-engine': 'neural-engine',
  'uav-trajectory-estimation': 'uav-trajectory',
  'multi-agent-analyst': 'multi-agent',
  'ecotrack-ai': 'ecotrack',
  'aqi-prediction': 'aqi',
  fastdrop: 'fastdrop',
};

export const PROJECT_CATEGORY_ORDER: readonly ProjectCategory[] = [
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Generative AI',
  'Agentic AI',
  'Research',
  'Software Engineering',
];

export function resolveProjectPreviewKind(
  project: Pick<ProjectItem, 'slug' | 'diagramKey'>,
): ProjectPreviewKind {
  const slugKey = (project.slug ?? '').trim().toLowerCase();
  if (slugKey && KNOWN_PROJECT_PREVIEW_MAP[slugKey]) {
    return KNOWN_PROJECT_PREVIEW_MAP[slugKey];
  }
  return 'generic';
}

export function resolvePublicProjectAsset(url?: string): string {
  return resolvePublicSupportingAssetUrl(url);
}

export interface CategoryFilterOption {
  readonly category: 'All' | ProjectCategory;
  readonly label: string;
  readonly count: number;
}

export function computeProjectCategoryFilterOptions(
  projects: readonly ProjectItem[],
): readonly CategoryFilterOption[] {
  const published = getPublishedProjectsOnly(projects);
  const counts = new Map<ProjectCategory, number>();

  for (const project of published) {
    const seenForProject = new Set<ProjectCategory>();
    for (const cat of project.categories) {
      if (seenForProject.has(cat)) continue;
      seenForProject.add(cat);
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
  }

  const options: CategoryFilterOption[] = [
    {
      category: 'All',
      label: 'All',
      count: published.length,
    },
  ];

  for (const cat of PROJECT_CATEGORY_ORDER) {
    const count = counts.get(cat) ?? 0;
    if (count > 0) {
      options.push({
        category: cat,
        label: cat,
        count,
      });
    }
  }

  return options;
}

export function filterPublishedProjectsByCategory(
  projects: readonly ProjectItem[],
  category: 'All' | ProjectCategory,
): readonly ProjectItem[] {
  const published = getPublishedProjectsOnly(projects);
  if (category === 'All') return published;
  return published.filter((p) => p.categories.includes(category));
}

export function splitFeaturedAndSupportingProjects(
  projects: readonly ProjectItem[],
): {
  readonly featured: readonly ProjectItem[];
  readonly supporting: readonly ProjectItem[];
} {
  const published = getPublishedProjectsOnly(projects);
  return {
    featured: published.filter((p) => p.featured),
    supporting: published.filter((p) => !p.featured),
  };
}
