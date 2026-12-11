import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getSupabaseUrl,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/config';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type {
  AdminOverviewSummary,
  AdminProfilePrivate,
  FeaturedGitHubRepoRecord,
  ProfileContent,
  SiteSettings,
} from '@/types/portfolio';
import {
  mapFeaturedRepoRow,
  mapMediaAssetRow,
  mapProfileRow,
  mapSiteSettingsRow,
  mapSocialLinksRows,
} from './mappers';
import { revalidatePublicPortfolio } from './revalidate';
import type {
  featuredGitHubRepoSchema,
  profileUpdateSchema,
  siteSettingsUpdateSchema,
} from '@/lib/validation/schemas';
import type { z } from 'zod';

type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
type SiteSettingsUpdateInput = z.infer<typeof siteSettingsUpdateSchema>;
type FeaturedRepoInput = z.infer<typeof featuredGitHubRepoSchema>;

function assertOk(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`${action}: ${error.message}`);
  }
}

export async function getAdminOverviewSummary(
  existingClient?: SupabaseClient,
): Promise<AdminOverviewSummary> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;

  const [
    pubProjects,
    draftProjects,
    researchCount,
    skillsCount,
    unreadCount,
    recentProjects,
    recentResearch,
    recentMedia,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('publication_status', 'published'),
    supabase
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('publication_status', 'draft'),
    supabase
      .from('research_entries')
      .select('id', { count: 'exact', head: true }),
    supabase.from('skills').select('id', { count: 'exact', head: true }),
    supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'unread'),
    supabase
      .from('projects')
      .select('id, title, updated_at')
      .order('updated_at', { ascending: false })
      .limit(5),
    supabase
      .from('research_entries')
      .select('id, title, updated_at')
      .order('updated_at', { ascending: false })
      .limit(3),
    supabase
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('site_settings')
      .select('github_username, contact_enabled')
      .eq('setting_key', 'default')
      .maybeSingle(),
  ]);

  const recentlyUpdated = [
    ...(recentProjects.data ?? []).map((p) => ({
      id: p.id as string,
      type: 'project' as const,
      title: p.title as string,
      updatedAt: p.updated_at as string,
      href: `/admin/projects/${p.id}/edit`,
    })),
    ...(recentResearch.data ?? []).map((r) => ({
      id: r.id as string,
      type: 'research' as const,
      title: r.title as string,
      updatedAt: r.updated_at as string,
      href: '/admin/research',
    })),
  ]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 6);

  const githubUsername =
    (settingsRes.data?.github_username as string | undefined) ||
    (process.env.GITHUB_USERNAME ?? '');

  return {
    publishedProjects: pubProjects.count ?? 0,
    draftProjects: draftProjects.count ?? 0,
    researchEntries: researchCount.count ?? 0,
    totalSkills: skillsCount.count ?? 0,
    unreadMessages: unreadCount.count ?? 0,
    recentlyUpdated,
    recentMedia: (recentMedia.data ?? []).map(mapMediaAssetRow),
    supabaseConfigured: isSupabaseConfigured() && Boolean(getSupabaseUrl()),
    serviceRoleConfigured: isServiceRoleConfigured(),
    contactBackendActive:
      isServiceRoleConfigured() && Boolean(settingsRes.data?.contact_enabled),
    githubConfigured: Boolean(githubUsername.trim()),
  };
}

export async function getAdminProfileData(
  existingClient?: SupabaseClient,
): Promise<{ profile: ProfileContent; privateData: AdminProfilePrivate }> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;

  const [profileRes, socialRes] = await Promise.all([
    supabase
      .from('profile')
      .select('*')
      .eq('profile_key', 'default')
      .maybeSingle(),
    supabase
      .from('social_links')
      .select('*')
      .order('display_order', { ascending: true }),
  ]);

  assertOk(profileRes.error, 'Load profile');
  assertOk(socialRes.error, 'Load social links');

  let privateData: AdminProfilePrivate = {
    privateNotes: '',
    notificationEmail: '',
  };

  if (profileRes.data?.id) {
    const privRes = await supabase
      .from('profile_private')
      .select('private_notes, notification_email')
      .eq('profile_id', profileRes.data.id)
      .maybeSingle();

    if (privRes.data) {
      privateData = {
        privateNotes: privRes.data.private_notes ?? '',
        notificationEmail: privRes.data.notification_email ?? '',
      };
    }
  }

  return {
    profile: mapProfileRow(
      profileRes.data,
      mapSocialLinksRows(socialRes.data ?? []),
    ),
    privateData,
  };
}

export async function updateAdminProfile(
  supabase: SupabaseClient,
  input: ProfileUpdateInput,
): Promise<void> {
  const { data: existing, error: fetchErr } = await supabase
    .from('profile')
    .select('id')
    .eq('profile_key', 'default')
    .maybeSingle();
  assertOk(fetchErr, 'Fetch profile record');

  const profilePayload = {
    profile_key: 'default',
    full_name: input.fullName,
    display_name: input.displayName,
    title: input.title,
    hero_headline: input.heroHeadline,
    hero_description: input.heroDescription,
    bio: input.bio,
    ...(input.extendedBio !== undefined
      ? { extended_bio: input.extendedBio }
      : {}),
    ...(input.researchFocus !== undefined
      ? { research_focus: input.researchFocus }
      : {}),
    qualification: input.qualification,
    cgpa: input.cgpa,
    ...(input.interests !== undefined ? { interests: input.interests } : {}),
    portrait_url: input.portraitUrl,
    location: input.location,
    public_email: input.email,
    github_username: input.githubUsername,
    github_profile_url: input.githubProfileUrl,
    linkedin_url: input.linkedinUrl,
    availability_status: input.availabilityStatus,
    contact_headline: input.contactHeadline,
    contact_subtext: input.contactSubtext,
    ...(input.resumePath !== undefined ? { resume_url: input.resumePath } : {}),
    ...(input.resumeVersion !== undefined
      ? { resume_version: input.resumeVersion }
      : {}),
    ...(input.resumeLastUpdated !== undefined
      ? { resume_last_updated: input.resumeLastUpdated }
      : {}),
  };

  let profileId = existing?.id as string | undefined;

  if (profileId) {
    const { error } = await supabase
      .from('profile')
      .update(profilePayload)
      .eq('id', profileId);
    assertOk(error, 'Update profile');
  } else {
    const { data: inserted, error } = await supabase
      .from('profile')
      .insert(profilePayload)
      .select('id')
      .single();
    assertOk(error, 'Insert profile');
    if (!inserted) {
      throw new Error('Profile insertion returned no record.');
    }
    profileId = inserted.id as string;
  }

  if (profileId && (input.privateNotes !== undefined || input.notificationEmail !== undefined)) {
    const { error: privErr } = await supabase.from('profile_private').upsert(
      {
        profile_id: profileId,
        private_notes: input.privateNotes ?? '',
        notification_email: input.notificationEmail ?? '',
      },
      { onConflict: 'profile_id' },
    );
    assertOk(privErr, 'Update private profile metadata');
  }

  if (input.socialLinks) {
    const { error: delErr } = await supabase
      .from('social_links')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    assertOk(delErr, 'Sync social links');

    if (input.socialLinks.length > 0) {
      const rows = input.socialLinks.map((link, idx) => ({
        slug:
          link.slug ||
          `${link.label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'link'}-${idx + 1}`,
        label: link.label,
        url: link.url,
        platform: link.platform,
        display_order: link.displayOrder ?? idx,
        published: link.published ?? true,
      }));
      const { error: insErr } = await supabase.from('social_links').insert(rows);
      assertOk(insErr, 'Insert social links');
    }
  }

  revalidatePublicPortfolio();
}

export async function getAdminSiteSettings(
  existingClient?: SupabaseClient,
): Promise<SiteSettings> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('setting_key', 'default')
    .maybeSingle();
  assertOk(error, 'Load site settings');
  return mapSiteSettingsRow(data);
}

export async function updateAdminSiteSettings(
  supabase: SupabaseClient,
  input: SiteSettingsUpdateInput,
): Promise<void> {
  const payload = {
    setting_key: 'default',
    brand_name: input.brandName,
    monogram: input.monogram,
    role_identity: input.roleIdentity,
    hero_headline: input.heroHeadline,
    hero_description: input.heroDescription,
    neural_model_summary: input.neuralModelSummary,
    default_theme: input.defaultTheme,
    footer_text: input.footerText,
    seo_title: input.seoTitle,
    seo_description: input.seoDescription,
    social_preview_image: input.socialPreviewImage ?? '',
    availability_status: input.availabilityStatus,
    contact_enabled: input.contactEnabled,
    github_username: input.githubUsername,
    github_profile_url: input.githubProfileUrl,
    show_github_section: input.showGitHubSection,
    show_research_section: input.showResearchSection,
    show_certifications_section: input.showCertificationsSection,
    show_achievements_section: input.showAchievementsSection,
    section_order: input.sectionOrder,
  };

  const { error } = await supabase
    .from('site_settings')
    .upsert(payload, { onConflict: 'setting_key' });
  assertOk(error, 'Update site settings');

  revalidatePublicPortfolio();
}

export async function getAdminGitHubConfigData(
  existingClient?: SupabaseClient,
): Promise<{
  settings: SiteSettings;
  repositories: readonly FeaturedGitHubRepoRecord[];
  hasServerToken: boolean;
}> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const [settingsRes, reposRes] = await Promise.all([
    supabase
      .from('site_settings')
      .select('*')
      .eq('setting_key', 'default')
      .maybeSingle(),
    supabase
      .from('featured_github_repos')
      .select('*')
      .order('display_order', { ascending: true }),
  ]);
  assertOk(settingsRes.error, 'Load GitHub settings');
  assertOk(reposRes.error, 'Load featured GitHub repositories');

  return {
    settings: mapSiteSettingsRow(settingsRes.data),
    repositories: (reposRes.data ?? []).map(mapFeaturedRepoRow),
    hasServerToken: Boolean((process.env.GITHUB_TOKEN ?? '').trim()),
  };
}

export async function upsertFeaturedGitHubRepo(
  supabase: SupabaseClient,
  input: FeaturedRepoInput,
): Promise<FeaturedGitHubRepoRecord> {
  const payload = {
    repo_name: input.repoName,
    custom_description: input.customDescription,
    related_project_slug: input.relatedProjectSlug,
    cover_image: input.coverImage ?? '',
    display_order: input.displayOrder,
    featured: input.featured,
    visible: input.visible,
  };

  const query = input.id
    ? supabase
        .from('featured_github_repos')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : supabase
        .from('featured_github_repos')
        .insert(payload)
        .select('*')
        .single();

  const { data, error } = await query;
  assertOk(error, 'Save featured GitHub repository');
  revalidatePublicPortfolio();
  return mapFeaturedRepoRow(data);
}

export async function deleteFeaturedGitHubRepo(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from('featured_github_repos')
    .delete()
    .eq('id', id);
  assertOk(error, 'Delete featured GitHub repository');
  revalidatePublicPortfolio();
}
