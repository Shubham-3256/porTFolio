import { isSafeHttpOrLocalAssetPath } from '@/lib/validation/contact';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAnonClient } from '@/lib/supabase/server';
import type {
  PortfolioDataBundle,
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
  mapSiteSettingsRow,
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
    settings,
    profileRes,
    socialRes,
    disciplinesRes,
    educationRes,
    experienceRes,
    certsRes,
    achievementsRes,
    reposRes,
    hiddenRes,
  ] = await Promise.all([
    getPublicSiteSettings(),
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
      .order('display_order').order('repo_name'),
    supabase.from('hidden_github_repository_names').select('repo_name'),
  ]);

  assertNoError(profileRes.error, 'profile');
  assertNoError(socialRes.error, 'social_links');
  assertNoError(disciplinesRes.error, 'disciplines');
  assertNoError(educationRes.error, 'education');
  assertNoError(experienceRes.error, 'experience');
  assertNoError(certsRes.error, 'certifications');
  assertNoError(achievementsRes.error, 'achievements');
  assertNoError(reposRes.error, 'featured_github_repos');

  const socialLinks = mapSocialLinksRows(socialRes.data ?? []);
  if (hiddenRes.error && !['42P01', 'PGRST205'].includes(hiddenRes.error.code)) {
    assertNoError(hiddenRes.error, 'hidden GitHub repositories');
  }
  const profile = mapProfileRow(profileRes.data, socialLinks);
  // The synchronization migration copies legacy account fields into site settings.
  const hasCanonicalGitHubSettings = Boolean(settings.id && !hiddenRes.error);
  const githubUsername = (hasCanonicalGitHubSettings
    ? settings.githubUsername
    : settings.githubUsername || profile.githubUsername || process.env.GITHUB_USERNAME || '').trim();
  const githubProfileUrl = hasCanonicalGitHubSettings
    ? settings.githubProfileUrl
    : profile.githubProfileUrl || settings.githubProfileUrl;

  return {
    source: 'supabase',
    settings: { ...settings, githubUsername, githubProfileUrl },
    profile: { ...profile, githubUsername, githubProfileUrl, resumePath: isSafeHttpOrLocalAssetPath(profile.resumePath) ? profile.resumePath : '' },
    hiddenGitHubRepositories: (hiddenRes.data ?? []).map((row) => String(row.repo_name)),
    disciplines: (disciplinesRes.data ?? []).map(mapDisciplineRow),
    skillGroups: [],
    education: (educationRes.data ?? []).map(mapEducationRow),
    experience: (experienceRes.data ?? []).map(mapExperienceRow),
    projects: [],
    research: [],
    certifications: (certsRes.data ?? []).map(mapCertificationRow),
    achievements: (achievementsRes.data ?? []).map(mapAchievementRow),
    featuredGitHubRepos: (reposRes.data ?? []).map(mapFeaturedRepoRow),
  };
}
