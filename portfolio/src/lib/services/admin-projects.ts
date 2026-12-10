import type { SupabaseClient } from '@supabase/supabase-js';
import type { z } from 'zod';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type {
  projectUpsertSchema,
  researchUpsertSchema,
} from '@/lib/validation/schemas';
import type {
  ProjectItem,
  PublicationStatus,
  ResearchEntry,
} from '@/types/portfolio';
import { mapProjectRow, mapResearchRow } from './mappers';
import { revalidatePublicPortfolio } from './revalidate';

type ProjectUpsertInput = z.infer<typeof projectUpsertSchema>;
type ResearchUpsertInput = z.infer<typeof researchUpsertSchema>;

function assertOk(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`${action}: ${error.message}`);
  }
}

export async function listAdminProjects(
  existingClient?: SupabaseClient,
): Promise<readonly ProjectItem[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;

  const [projectsRes, assetsRes] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('updated_at', { ascending: false }),
    supabase
      .from('project_assets')
      .select('*')
      .order('display_order', { ascending: true }),
  ]);

  assertOk(projectsRes.error, 'List projects');
  assertOk(assetsRes.error, 'List project assets');

  const assets = assetsRes.data ?? [];
  return (projectsRes.data ?? []).map((p) => mapProjectRow(p, assets));
}

export async function getAdminProjectById(
  id: string,
  existingClient?: SupabaseClient,
): Promise<ProjectItem | null> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;

  const { data: projectRow, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  assertOk(error, 'Load project');
  if (!projectRow) return null;

  const { data: assets, error: assetErr } = await supabase
    .from('project_assets')
    .select('*')
    .eq('project_id', id)
    .order('display_order', { ascending: true });

  assertOk(assetErr, 'Load project assets');
  return mapProjectRow(projectRow, assets ?? []);
}

export async function upsertAdminProject(
  supabase: SupabaseClient,
  input: ProjectUpsertInput,
): Promise<ProjectItem> {
  let previousSlug = '';
  if (input.id) {
    const { data: prev } = await supabase
      .from('projects')
      .select('slug')
      .eq('id', input.id)
      .maybeSingle();
    previousSlug = (prev?.slug as string) ?? '';
  }

  const dbPayload = {
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle,
    summary: input.summary,
    category: input.category,
    categories: input.categories,
    tags: input.tags,
    tech_stack: input.techStack,
    featured: input.featured,
    publication_status: input.publicationStatus,
    development_status: input.status,
    project_date: input.date,
    cover_image: input.coverImage ?? '',
    cover_alt: input.coverAlt ?? '',
    video_url: input.videoUrl ?? '',
    diagram_key: input.diagramKey,
    custom_diagram_url: input.customDiagramUrl ?? '',
    highlights: input.highlights,
    problem_statement: input.problemStatement,
    objectives: input.objectives,
    system_architecture: input.systemArchitecture,
    methodology: input.methodology,
    implementation_details: input.implementationDetails,
    experimental_results: input.experimentalResults ?? null,
    metric_definitions: input.metricDefinitions ?? [],
    dataset_info: input.datasetInfo ?? '',
    challenges: input.challenges,
    lessons_learned: input.lessonsLearned,
    limitations: input.limitations,
    github_url: input.githubUrl ?? '',
    live_demo_url: input.liveDemoUrl ?? '',
    docs_url: input.docsUrl ?? '',
    paper_url: input.paperUrl ?? '',
    display_order: input.order,
  };

  const { data: savedRow, error: saveErr } = input.id
    ? await supabase
        .from('projects')
        .update(dbPayload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase.from('projects').insert(dbPayload).select('*').single();

  assertOk(saveErr, 'Save project');

  const projectId = savedRow.id as string;

  // Replace gallery assets idempotently for this project
  const { error: delAssetsErr } = await supabase
    .from('project_assets')
    .delete()
    .eq('project_id', projectId);
  assertOk(delAssetsErr, 'Clear existing project assets');

  let savedAssets: Record<string, unknown>[] = [];
  if (input.gallery.length > 0) {
    const assetRows = input.gallery.map((g, idx) => ({
      project_id: projectId,
      media_asset_id: g.mediaAssetId ?? null,
      asset_type: g.assetType ?? 'screenshot',
      url: g.src,
      alt: g.alt,
      caption: g.caption,
      display_order: idx + 1,
    }));
    const { data: insertedAssets, error: insAssetsErr } = await supabase
      .from('project_assets')
      .insert(assetRows)
      .select('*');
    assertOk(insAssetsErr, 'Save project gallery assets');
    savedAssets = insertedAssets ?? [];
  }

  const invalidationPaths = [`/projects/${savedRow.slug}`];
  if (previousSlug && previousSlug !== savedRow.slug) {
    invalidationPaths.push(`/projects/${previousSlug}`);
  }
  revalidatePublicPortfolio(invalidationPaths);

  return mapProjectRow(savedRow, savedAssets);
}

export async function setAdminProjectPublicationStatus(
  supabase: SupabaseClient,
  id: string,
  status: PublicationStatus,
): Promise<void> {
  const { data, error } = await supabase
    .from('projects')
    .update({ publication_status: status })
    .eq('id', id)
    .select('slug')
    .single();
  assertOk(error, 'Update project publication status');
  revalidatePublicPortfolio(data?.slug ? [`/projects/${data.slug}`] : []);
}

export async function deleteAdminProject(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { data: prev } = await supabase
    .from('projects')
    .select('slug')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase.from('projects').delete().eq('id', id);
  assertOk(error, 'Delete project');

  revalidatePublicPortfolio(prev?.slug ? [`/projects/${prev.slug}`] : []);
}

export async function listAdminResearch(
  existingClient?: SupabaseClient,
): Promise<readonly ResearchEntry[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('research_entries')
    .select('*')
    .order('display_order', { ascending: true })
    .order('updated_at', { ascending: false });
  assertOk(error, 'List research entries');
  return (data ?? []).map(mapResearchRow);
}

export async function upsertAdminResearch(
  supabase: SupabaseClient,
  input: ResearchUpsertInput,
): Promise<ResearchEntry> {
  const payload = {
    slug: input.slug,
    title: input.title,
    research_area: input.domain,
    research_status: input.status,
    summary: input.summary,
    methodology: input.methodology,
    dataset_info: input.datasetInfo ?? '',
    experimental_results_summary: input.experimentalResultsSummary ?? '',
    concepts: input.concepts,
    authors: input.authors ?? [],
    publication_venue: input.venue ?? '',
    doi: input.doi ?? '',
    paper_url: input.paperUrl ?? '',
    paper_pdf_url: input.paperPdfUrl ?? '',
    supporting_screenshots: input.supportingScreenshots ?? [],
    repo_url: input.repoUrl ?? '',
    related_project_slug: input.relatedProjectSlug ?? '',
    publication_date: input.publicationDate ?? '',
    publication_status: input.publicationStatus,
    display_order: input.displayOrder,
  };

  const { data, error } = input.id
    ? await supabase
        .from('research_entries')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase
        .from('research_entries')
        .insert(payload)
        .select('*')
        .single();

  assertOk(error, 'Save research entry');
  revalidatePublicPortfolio();
  return mapResearchRow(data);
}

export async function deleteAdminResearch(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from('research_entries')
    .delete()
    .eq('id', id);
  assertOk(error, 'Delete research entry');
  revalidatePublicPortfolio();
}
