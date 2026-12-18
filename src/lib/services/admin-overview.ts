import type { SupabaseClient } from '@supabase/supabase-js';
import type { z } from 'zod';
import { ACTIVE_DISCIPLINE_SLUGS } from '@/lib/experiments/active';
import { clearGitHubCache } from '@/lib/github/cache';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type {
  featuredGitHubRepoSchema, githubSettingsSchema, profileUpdateSchema, siteSettingsUpdateSchema,
} from '@/lib/validation/schemas';
import { mapFeaturedRepoRow, mapProfileRow, mapSiteSettingsRow, mapSocialLinksRows } from './mappers';
import { revalidatePublicPortfolio } from './revalidate';

function assertOk(error: { message: string; code?: string } | null, action: string): void {
  if (error) {
    if (error.code === 'PGRST202' || error.code === 'PGRST204' || error.code === '42703') {
      throw new Error('The portfolio database migrations must be applied before this change can be saved.');
    }
    throw new Error(`${action}: ${error.message}`);
  }
}

export async function getAdminOverviewSummary() {
  const { supabase } = await requireOwnerSession();
  const [settings, education, experience, certifications, achievements, disciplines, repositories, unread] = await Promise.all([
    getAdminSiteSettings(supabase),
    supabase.from('education').select('id', { count: 'exact', head: true }).eq('published', true),
    supabase.from('experience').select('id', { count: 'exact', head: true }).eq('published', true),
    supabase.from('certifications').select('id', { count: 'exact', head: true }).eq('published', true),
    supabase.from('achievements').select('id', { count: 'exact', head: true }).eq('published', true),
    supabase.from('disciplines').select('id', { count: 'exact', head: true }).in('slug', ACTIVE_DISCIPLINE_SLUGS).eq('published', true),
    supabase.from('featured_github_repos').select('id', { count: 'exact', head: true }).eq('visible', true).eq('featured', true),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
  ]);
  for (const result of [education, experience, certifications, achievements, disciplines, repositories, unread]) {
    assertOk(result.error, 'Load overview counts');
  }

  return {
    background: (education.count ?? 0) + (experience.count ?? 0)
      + (settings.showCertificationsSection ? (certifications.count ?? 0) : 0)
      + (settings.showAchievementsSection ? (achievements.count ?? 0) : 0),
    disciplines: disciplines.count ?? 0,
    repositories: settings.showGitHubSection && settings.githubUsername ? (repositories.count ?? 0) : 0,
    unread: unread.count ?? 0,
  };
}

export async function getAdminProfileData(existingClient?: SupabaseClient) {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const [profile, links] = await Promise.all([
    supabase.from('profile').select('*').eq('profile_key', 'default').maybeSingle(),
    supabase.from('social_links').select('*').order('display_order').order('slug'),
  ]);
  assertOk(profile.error, 'Load profile');
  assertOk(links.error, 'Load social links');
  return { profile: mapProfileRow(profile.data, mapSocialLinksRows(links.data ?? [])) };
}

export async function updateAdminProfile(supabase: SupabaseClient, input: z.infer<typeof profileUpdateSchema>) {
  const { error } = await supabase.rpc('save_portfolio_profile', {
    profile_patch: {
      full_name: input.fullName, display_name: input.displayName, title: input.title,
      portrait_url: input.portraitUrl, portrait_alt: input.portraitAlt,
      background_label: input.backgroundLabel, background_heading: input.backgroundHeading,
      location: input.location, public_email: input.email, linkedin_url: input.linkedinUrl,
      contact_headline: input.contactHeadline, contact_subtext: input.contactSubtext,
    },
    links: input.socialLinks?.map((link) => ({
      slug: link.slug ?? crypto.randomUUID(), label: link.label, url: link.url, platform: link.platform,
      display_order: link.displayOrder, published: link.published,
    })) ?? null,
  });
  assertOk(error, 'Save profile and social links');
  revalidatePublicPortfolio();
}

export async function getAdminSiteSettings(existingClient?: SupabaseClient) {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase.from('site_settings').select('*').eq('setting_key', 'default').maybeSingle();
  assertOk(error, 'Load site settings');
  return mapSiteSettingsRow(data);
}

export async function updateAdminSiteSettings(supabase: SupabaseClient, input: z.infer<typeof siteSettingsUpdateSchema>) {
  const { error } = await supabase.from('site_settings').upsert({
    setting_key: 'default', brand_name: input.brandName, role_identity: input.roleIdentity, hero_headline: input.heroHeadline,
    hero_description: input.heroDescription, neural_model_summary: input.neuralModelSummary, default_theme: input.defaultTheme,
    footer_text: input.footerText, seo_title: input.seoTitle, seo_description: input.seoDescription,
    social_preview_image: input.socialPreviewImage, availability_status: input.availabilityStatus,
    contact_enabled: input.contactEnabled, show_certifications_section: input.showCertificationsSection,
    show_achievements_section: input.showAchievementsSection, section_order: input.sectionOrder,
  }, { onConflict: 'setting_key' });
  assertOk(error, 'Save site settings');
  revalidatePublicPortfolio();
}

export async function getAdminGitHubConfigData(existingClient?: SupabaseClient) {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const [settings, repos] = await Promise.all([
    getAdminSiteSettings(supabase),
    supabase.from('featured_github_repos').select('*').order('display_order').order('repo_name'),
  ]);
  assertOk(repos.error, 'Load curated repositories');
  return { settings, repositories: (repos.data ?? []).map(mapFeaturedRepoRow) };
}

export async function updateAdminGitHubSettings(supabase: SupabaseClient, input: z.infer<typeof githubSettingsSchema>) {
  const { error } = await supabase.from('site_settings').upsert({
    setting_key: 'default', github_username: input.githubUsername,
    github_profile_url: input.githubProfileUrl, show_github_section: input.showGitHubSection,
  }, { onConflict: 'setting_key' });
  assertOk(error, 'Save GitHub account');
  clearGitHubCache();
  revalidatePublicPortfolio();
}

export async function upsertFeaturedGitHubRepo(supabase: SupabaseClient, input: z.infer<typeof featuredGitHubRepoSchema>) {
  const payload = {
    repo_name: input.repoName, custom_description: input.customDescription,
    live_website_url: input.liveWebsiteUrl || null, display_order: input.displayOrder,
    featured: input.featured, visible: input.visible,
  };
  const { data, error } = input.id
    ? await supabase.from('featured_github_repos').update(payload).eq('id', input.id).select('*').single()
    : await supabase.from('featured_github_repos').insert(payload).select('*').single();
  assertOk(error, 'Save repository');
  clearGitHubCache();
  revalidatePublicPortfolio();
  return mapFeaturedRepoRow(data);
}

export async function deleteFeaturedGitHubRepo(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from('featured_github_repos').delete().eq('id', id);
  assertOk(error, 'Remove repository');
  clearGitHubCache();
  revalidatePublicPortfolio();
}
