import assert from 'node:assert/strict';
import { PROJECTS_CONTENT } from '@/content/projects';
import { RESEARCH_CONTENT } from '@/content/research';
import { resolveProjectArchitectureSpec } from '@/lib/projects/architectureRegistry';
import {
  computeProjectCategoryFilterOptions,
  filterPublishedProjectsByCategory,
  resolveProjectPreviewKind,
  resolvePublicProjectAsset,
  splitFeaturedAndSupportingProjects,
} from '@/lib/projects/previewRegistry';
import { findRelatedPublishedProjects } from '@/lib/projects/relatedProjects';
import {
  filterPublicResearchScreenshots,
  getPublishedResearchEntries,
  isAcousticTrajectoryResearch,
  resolvePublicResearchPdfUrl,
} from '@/lib/projects/researchHelpers';
import {
  buildCaseStudySections,
  extractComparablePercentageMetrics,
  filterPublicGalleryItems,
  hasRenderableExperimentalResults,
  normalizeDatasetSplits,
} from '@/lib/projects/resultValidation';
import type { ProjectItem, ResearchEntry } from '@/types/portfolio';

export async function runPhase07_4Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. Stable preview registry resolution & unknown fallback
  assert.equal(resolveProjectPreviewKind(PROJECTS_CONTENT[0]), 'neural-engine');
  assert.equal(
    resolveProjectPreviewKind({ slug: 'uav-trajectory-estimation', diagramKey: 'uav-trajectory' }),
    'uav-trajectory',
  );
  assert.equal(
    resolveProjectPreviewKind({ slug: 'multi-agent-analyst', diagramKey: 'multi-agent' }),
    'multi-agent',
  );
  assert.equal(
    resolveProjectPreviewKind({ slug: 'ecotrack-ai', diagramKey: 'ecotrack' }),
    'ecotrack',
  );
  assert.equal(
    resolveProjectPreviewKind({ slug: 'aqi-prediction', diagramKey: 'aqi' }),
    'aqi',
  );
  assert.equal(
    resolveProjectPreviewKind({ slug: 'fastdrop', diagramKey: 'fastdrop' }),
    'fastdrop',
  );
  assert.equal(
    resolveProjectPreviewKind({ slug: 'custom-new-admin-project', diagramKey: 'custom' }),
    'generic',
  );
  checks.push('Stable preview registry resolution & unknown project slug fallback');

  // 2. Published-project filtering & accurate filter counts
  const draftProj: ProjectItem = {
    ...PROJECTS_CONTENT[0],
    id: 'draft-hidden-id',
    slug: 'draft-hidden',
    title: 'Internal Draft',
    published: false,
    publicationStatus: 'draft',
  };
  const archivedProj: ProjectItem = {
    ...PROJECTS_CONTENT[4],
    id: 'archived-hidden-id',
    slug: 'archived-hidden',
    title: 'Archived System',
    published: false,
    publicationStatus: 'archived',
  };
  const combinedProjects = [...PROJECTS_CONTENT, draftProj, archivedProj];

  const allFilterOptions = computeProjectCategoryFilterOptions(combinedProjects);
  const allEntry = allFilterOptions.find((o) => o.category === 'All');
  assert.equal(allEntry?.count, 6, 'Only 6 published projects should count toward All');
  const mlEntry = allFilterOptions.find((o) => o.category === 'Machine Learning');
  assert.equal(mlEntry?.count, 3, 'Neural Engine, EcoTrack AI, AQI Prediction are published ML projects');

  const filteredResearch = filterPublishedProjectsByCategory(combinedProjects, 'Research');
  assert.deepEqual(
    filteredResearch.map((p) => p.slug),
    ['uav-trajectory-estimation'],
  );

  const split = splitFeaturedAndSupportingProjects(combinedProjects);
  assert.equal(split.featured.length, 4);
  assert.equal(split.supporting.length, 2);
  checks.push('Published-project filtering, featured split & accurate category counts');

  // 3. Related-project matching & strict draft/archived exclusion
  const multiAgent = PROJECTS_CONTENT.find((p) => p.slug === 'multi-agent-analyst')!;
  const relatedToMultiAgent = findRelatedPublishedProjects(multiAgent, combinedProjects, 3);
  assert.ok(
    relatedToMultiAgent.length > 0,
    'Multi-Agent Analyst should link related published Python systems even without identical category labels',
  );
  assert.ok(
    !relatedToMultiAgent.some((p) => p.slug === 'draft-hidden' || p.slug === 'archived-hidden'),
    'Related projects must never include draft or archived items',
  );
  checks.push('Related published project ranking & draft exclusion');

  // 4. Architecture component selection & runtime container distinction
  const multiAgentArch = resolveProjectArchitectureSpec(multiAgent);
  assert.equal(multiAgentArch.isGenericFallback, false);
  const stagesOnly = multiAgentArch.components.filter((c) => c.role === 'stage');
  const dockerEnv = multiAgentArch.components.find((c) => c.id === 'docker-environment');
  assert.ok(dockerEnv, 'Docker must be present in Multi-Agent Analyst architecture');
  assert.equal(dockerEnv.role, 'environment', 'Docker must be typed as runtime environment, not final pipeline stage');
  assert.equal(
    stagesOnly[stagesOnly.length - 1].id,
    'response-synthesis',
    'Terminal pipeline stage must be structured response synthesis',
  );

  const unknownProj: ProjectItem = {
    ...multiAgent,
    id: 'unknown-proj',
    slug: 'brand-new-robotics-system',
    title: 'Robotics Controller',
    techStack: ['Python', 'ROS2'],
  };
  const fallbackArch = resolveProjectArchitectureSpec(unknownProj);
  assert.equal(fallbackArch.isGenericFallback, true);
  assert.ok(fallbackArch.components.length >= 2);
  checks.push('Interactive architecture component registry & Docker environment distinction');

  // 5. Conditional experimental-result rendering & synthetic disclosure checks
  const neuralEngine = PROJECTS_CONTENT.find((p) => p.slug === 'neural-engine')!;
  assert.equal(hasRenderableExperimentalResults(neuralEngine.experimentalResults), true);
  assert.equal(neuralEngine.experimentalResults?.isSynthetic, true);
  assert.ok(neuralEngine.experimentalResults?.disclaimer.includes('seed 1337'));

  const splits = normalizeDatasetSplits(neuralEngine.experimentalResults);
  assert.ok(splits);
  assert.equal(splits.total, 1000);
  assert.equal(splits.trainPct, 70);
  assert.equal(splits.validationPct, 14.8);
  assert.equal(splits.testPct, 15.2);

  const comparableBars = extractComparablePercentageMetrics(neuralEngine.experimentalResults);
  assert.equal(comparableBars.length, 3);
  assert.equal(comparableBars[0].percentage, 99.6);

  assert.equal(hasRenderableExperimentalResults(undefined), false);
  assert.equal(
    hasRenderableExperimentalResults({ isSynthetic: true, disclaimer: '', metrics: [] }),
    false,
  );
  const navWithoutResults = buildCaseStudySections(multiAgent, relatedToMultiAgent);
  assert.ok(
    !navWithoutResults.some((s) => s.id === 'results'),
    'Projects without experimental results must omit Results section from navigation',
  );
  checks.push('Conditional experimental results, split ratios & synthetic disclosure');

  // 6. Public vs private Supabase Storage asset isolation + empty research handling
  assert.equal(
    resolvePublicProjectAsset('https://proj.supabase.co/storage/v1/object/sign/portfolio-private/secret.png'),
    '',
  );
  assert.equal(
    resolvePublicResearchPdfUrl('portfolio-private/manuscripts/draft.pdf'),
    '',
  );
  const mixedGallery = [
    { src: '/projects/neural-engine/experience-dark.png', alt: 'Valid', caption: 'Valid' },
    { src: 'https://proj.supabase.co/storage/v1/object/sign/portfolio-private/private.png', alt: 'Priv', caption: 'Priv' },
  ];
  assert.equal(filterPublicGalleryItems(mixedGallery).length, 1);

  assert.deepEqual(getPublishedResearchEntries([], true), []);
  assert.deepEqual(getPublishedResearchEntries(RESEARCH_CONTENT, false), []);

  const draftResearch: ResearchEntry = {
    ...RESEARCH_CONTENT[0],
    id: 'draft-res',
    title: 'Draft Research',
    published: false,
    publicationStatus: 'draft',
  };
  const visibleResearch = getPublishedResearchEntries([RESEARCH_CONTENT[0], draftResearch], true);
  assert.equal(visibleResearch.length, 1);
  assert.equal(isAcousticTrajectoryResearch(visibleResearch[0]), true);
  assert.equal(
    filterPublicResearchScreenshots([
      { src: '/projects/neural-engine/experience-dark.png', alt: 'ok', caption: 'ok' },
      { src: '/portfolio-private/x.png', alt: 'bad', caption: 'bad' },
    ]).length,
    1,
  );
  checks.push('Private Storage asset blocking & empty/draft research handling');

  return { passed: checks.length, checks };
}
