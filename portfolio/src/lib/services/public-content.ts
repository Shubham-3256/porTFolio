import { findRelatedPublishedProjects } from '@/lib/projects/relatedProjects';
import { PROJECTS_CONTENT } from '@/content/projects';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAnonClient } from '@/lib/supabase/server';
import type {
  PortfolioDataBundle,
  ProfileContent,
  ProjectItem,
  SiteSettings,
} from '@/types/portfolio';
import {
  buildStaticFallbackBundle,
  getDefaultStaticSiteSettings,
  mapAchievementRow,
  mapCertificationRow,
  mapDisciplineRow,
  mapEducationRow,
  mapExperienceRow,
  mapFeaturedRepoRow,
  mapProfileRow,
  mapProjectRow,
  mapResearchRow,
  mapSiteSettingsRow,
  mapSkillGroups,
  mapSocialLinksRows,
} from './mappers';

export class DatabaseQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseQueryError';
  }
}

function assertNoError(
  error: { message: string } | null,
  context: string,
): void {
  if (error) {
    throw new DatabaseQueryError(`Failed loading ${context}: ${error.message}`);
  }
}

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return getDefaultStaticSiteSettings();
  }

  const supabase = createSupabaseAnonClient();
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('setting_key', 'default')
    .maybeSingle();

  assertNoError(error, 'site settings');
  return mapSiteSettingsRow(data);
}

export async function getPublicPortfolioBundle(): Promise<PortfolioDataBundle> {
  if (!isSupabaseConfigured()) {
    return buildStaticFallbackBundle();
  }

  const supabase = createSupabaseAnonClient();

  const [
    settingsRes,
    profileRes,
    socialRes,
    disciplinesRes,
    skillCatsRes,
    skillsRes,
    educationRes,
    experienceRes,
    projectsRes,
    researchRes,
    certsRes,
    achievementsRes,
    reposRes,
  ] = await Promise.all([
    supabase
      .from('site_settings')
      .select('*')
      .eq('setting_key', 'default')
      .maybeSingle(),
    supabase
      .from('profile')
      .select('*')
      .eq('profile_key', 'default')
      .eq('published', true)
      .maybeSingle(),
    supabase
      .from('social_links')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('disciplines')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('skill_categories')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('skills')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('education')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('experience')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('projects')
      .select('*')
      .eq('publication_status', 'published')
      .order('display_order', { ascending: true }),
    supabase
      .from('research_entries')
      .select('*')
      .eq('publication_status', 'published')
      .order('display_order', { ascending: true }),
    supabase
      .from('certifications')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('achievements')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('featured_github_repos')
      .select('*')
      .eq('visible', true)
      .order('display_order', { ascending: true }),
  ]);

  assertNoError(settingsRes.error, 'site_settings');
  assertNoError(profileRes.error, 'profile');
  assertNoError(socialRes.error, 'social_links');
  assertNoError(disciplinesRes.error, 'disciplines');
  assertNoError(skillCatsRes.error, 'skill_categories');
  assertNoError(skillsRes.error, 'skills');
  assertNoError(educationRes.error, 'education');
  assertNoError(experienceRes.error, 'experience');
  assertNoError(projectsRes.error, 'projects');
  assertNoError(researchRes.error, 'research_entries');
  assertNoError(certsRes.error, 'certifications');
  assertNoError(achievementsRes.error, 'achievements');
  assertNoError(reposRes.error, 'featured_github_repos');

  const projectRows = projectsRes.data ?? [];
  const publishedProjectIds = projectRows.map((p) => p.id);
  let assetRows: Record<string, unknown>[] = [];
  if (publishedProjectIds.length > 0) {
    const assetsRes = await supabase
      .from('project_assets')
      .select('*')
      .in('project_id', publishedProjectIds)
      .order('display_order', { ascending: true });
    assertNoError(assetsRes.error, 'project_assets');
    assetRows = assetsRes.data ?? [];
  }

  const socialLinks = mapSocialLinksRows(socialRes.data ?? []);
  const settings = mapSiteSettingsRow(settingsRes.data);
  const profile = mapProfileRow(profileRes.data, socialLinks);

  return {
    source: 'supabase',
    settings,
    profile,
    disciplines: (disciplinesRes.data ?? []).map(mapDisciplineRow),
    skillGroups: mapSkillGroups(skillCatsRes.data ?? [], skillsRes.data ?? []),
    education: (educationRes.data ?? []).map(mapEducationRow),
    experience: (experienceRes.data ?? []).map(mapExperienceRow),
    projects: projectRows.map((p) => mapProjectRow(p, assetRows)),
    research: (researchRes.data ?? []).map(mapResearchRow),
    certifications: (certsRes.data ?? []).map(mapCertificationRow),
    achievements: (achievementsRes.data ?? []).map(mapAchievementRow),
    featuredGitHubRepos: (reposRes.data ?? []).map(mapFeaturedRepoRow),
  };
}

export async function getPublishedProjectBySlug(
  slug: string,
): Promise<{
  project: ProjectItem | null;
  relatedProjects: readonly ProjectItem[];
  settings: SiteSettings;
  profile: ProfileContent;
}> {
  if (!isSupabaseConfigured()) {
    const bundle = buildStaticFallbackBundle();
    const project =
      PROJECTS_CONTENT.find((p) => p.published && p.slug === slug) ?? null;
    const relatedProjects = project
      ? findRelatedPublishedProjects(project, bundle.projects, 3)
      : [];
    return {
      project,
      relatedProjects,
      settings: bundle.settings,
      profile: bundle.profile,
    };
  }

  const supabase = createSupabaseAnonClient();
  const [settingsRes, profileRes, socialRes, projectRes, allPublishedRes] =
    await Promise.all([
      supabase
        .from('site_settings')
        .select('*')
        .eq('setting_key', 'default')
        .maybeSingle(),
      supabase
        .from('profile')
        .select('*')
        .eq('profile_key', 'default')
        .eq('published', true)
        .maybeSingle(),
      supabase
        .from('social_links')
        .select('*')
        .eq('published', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('projects')
        .select('*')
        .eq('slug', slug)
        .eq('publication_status', 'published')
        .maybeSingle(),
      supabase
        .from('projects')
        .select('*')
        .eq('publication_status', 'published')
        .order('display_order', { ascending: true }),
    ]);

  assertNoError(settingsRes.error, 'site_settings');
  assertNoError(profileRes.error, 'profile');
  assertNoError(socialRes.error, 'social_links');
  assertNoError(projectRes.error, 'project');
  assertNoError(allPublishedRes.error, 'related projects');

  const socialLinks = mapSocialLinksRows(socialRes.data ?? []);
  const settings = mapSiteSettingsRow(settingsRes.data);
  const profile = mapProfileRow(profileRes.data, socialLinks);

  if (!projectRes.data) {
    return {
      project: null,
      relatedProjects: [],
      settings,
      profile,
    };
  }

  const assetsRes = await supabase
    .from('project_assets')
    .select('*')
    .eq('project_id', projectRes.data.id)
    .order('display_order', { ascending: true });
  assertNoError(assetsRes.error, 'project_assets');

  const project = mapProjectRow(projectRes.data, assetsRes.data ?? []);
  const allPublished = (allPublishedRes.data ?? []).map((r) => mapProjectRow(r));
  const relatedProjects = findRelatedPublishedProjects(project, allPublished, 3);

  return { project, relatedProjects, settings, profile };
}

export async function getPublishedProjectSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) {
    return PROJECTS_CONTENT.filter((p) => p.published).map((p) => p.slug);
  }

  const supabase = createSupabaseAnonClient();
  const { data, error } = await supabase
    .from('projects')
    .select('slug')
    .eq('publication_status', 'published')
    .order('display_order', { ascending: true });

  assertNoError(error, 'published project slugs');
  return (data ?? []).map((r) => String(r.slug));
}
