import { canonicalizeTechnology, getPublishedProjectsOnly } from '@/lib/technologyRelationships';
import type { ProjectItem } from '@/types/portfolio';

/**
 * Computes deterministically ranked related published projects by comparing shared
 * categories, normalized technologies, and tags while excluding drafts and self.
 */
export function findRelatedPublishedProjects(
  currentProject: ProjectItem,
  allProjects: readonly ProjectItem[],
  limit = 3,
): readonly ProjectItem[] {
  const published = getPublishedProjectsOnly(allProjects);
  const currentCats = new Set(currentProject.categories);
  const currentTechs = new Set(
    currentProject.techStack.map(canonicalizeTechnology).filter(Boolean),
  );
  const currentTags = new Set(
    (currentProject.tags ?? []).map(canonicalizeTechnology).filter(Boolean),
  );

  const scored = published
    .filter(
      (candidate) =>
        candidate.id !== currentProject.id &&
        candidate.slug !== currentProject.slug,
    )
    .map((candidate) => {
      let score = 0;

      for (const cat of candidate.categories) {
        if (currentCats.has(cat)) score += 3;
      }
      if (candidate.category === currentProject.category) {
        score += 2;
      }
      for (const tech of candidate.techStack) {
        const key = canonicalizeTechnology(tech);
        if (key && currentTechs.has(key)) score += 2;
      }
      for (const tag of candidate.tags ?? []) {
        const key = canonicalizeTechnology(tag);
        if (key && currentTags.has(key)) score += 1;
      }

      return { candidate, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.order - b.candidate.order);

  return scored.slice(0, Math.max(0, limit)).map((item) => item.candidate);
}
