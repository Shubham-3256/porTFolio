import { resolvePublicSupportingAssetUrl } from '@/lib/identityAndJourney';
import type {
  ExperimentalResultsData,
  ProjectGalleryItem,
  ProjectItem,
} from '@/types/portfolio';

export interface ValidatedDatasetSplits {
  readonly total: number;
  readonly train: number;
  readonly validation: number;
  readonly test: number;
  readonly trainPct: number;
  readonly validationPct: number;
  readonly testPct: number;
  readonly note: string;
}

export function normalizeDatasetSplits(
  results?: ExperimentalResultsData,
): ValidatedDatasetSplits | null {
  const splits = results?.datasetSplits;
  if (!splits) return null;
  const total =
    splits.total > 0
      ? splits.total
      : splits.train + splits.validation + splits.test;
  if (total <= 0) return null;

  return {
    total,
    train: splits.train,
    validation: splits.validation,
    test: splits.test,
    trainPct: Number(((splits.train / total) * 100).toFixed(1)),
    validationPct: Number(((splits.validation / total) * 100).toFixed(1)),
    testPct: Number(((splits.test / total) * 100).toFixed(1)),
    note: splits.note,
  };
}

export interface PercentageMetricBar {
  readonly label: string;
  readonly percentage: number;
  readonly displayValue: string;
  readonly note?: string;
}

/**
 * Extracts strictly bounded percentage metrics (e.g. 99.6% accuracy) from
 * verified/configured metrics without inventing missing epoch histories.
 */
export function extractComparablePercentageMetrics(
  results?: ExperimentalResultsData,
): readonly PercentageMetricBar[] {
  if (!results || results.metrics.length === 0) return [];
  const bars: PercentageMetricBar[] = [];

  for (const m of results.metrics) {
    const match = m.value.trim().match(/^(\d+(?:\.\d+)?)%$/);
    if (!match) continue;
    const pct = Number(match[1]);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) continue;
    bars.push({
      label: m.label,
      percentage: pct,
      displayValue: m.value,
      note: m.note,
    });
  }

  return bars;
}

export function hasRenderableExperimentalResults(
  results?: ExperimentalResultsData,
): results is ExperimentalResultsData {
  if (!results) return false;
  return (
    results.metrics.length > 0 ||
    Boolean(results.datasetSplits && results.datasetSplits.total > 0) ||
    Boolean(
      results.confusionMatrix &&
        results.confusionMatrix.labels.length > 0 &&
        results.confusionMatrix.matrix.length > 0,
    )
  );
}

/**
 * Filters gallery items to ensure private Supabase Storage paths and invalid URLs
 * never render publicly on case study or research galleries.
 */
export function filterPublicGalleryItems(
  items: readonly ProjectGalleryItem[],
): readonly ProjectGalleryItem[] {
  return [...items]
    .filter((item) => Boolean(resolvePublicSupportingAssetUrl(item.src)))
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export interface CaseStudySectionNavItem {
  readonly id: string;
  readonly label: string;
}

export function buildCaseStudySections(
  project: ProjectItem,
  relatedProjects: readonly ProjectItem[],
): readonly CaseStudySectionNavItem[] {
  const sections: CaseStudySectionNavItem[] = [
    { id: 'overview', label: 'Overview & Experience' },
    { id: 'architecture', label: 'Architecture' },
  ];

  if (project.methodology || project.implementationDetails.length > 0) {
    sections.push({ id: 'methodology', label: 'Methodology' });
  }
  if (project.datasetInfo || (project.metricDefinitions?.length ?? 0) > 0) {
    sections.push({ id: 'dataset-metrics', label: 'Dataset & Definitions' });
  }
  if (hasRenderableExperimentalResults(project.experimentalResults)) {
    sections.push({ id: 'results', label: 'Experimental Results' });
  }
  if (
    project.challenges.length > 0 ||
    project.lessonsLearned.length > 0 ||
    project.limitations.length > 0
  ) {
    sections.push({ id: 'decisions', label: 'Engineering Decisions' });
  }
  if (filterPublicGalleryItems(project.gallery).length > 0) {
    sections.push({ id: 'gallery', label: 'Application Gallery' });
  }
  if (relatedProjects.length > 0) {
    sections.push({ id: 'related', label: 'Related Systems' });
  }

  return sections;
}
