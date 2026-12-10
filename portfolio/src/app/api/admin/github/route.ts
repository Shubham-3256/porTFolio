import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import { getGitHubPortfolioData } from '@/lib/github/client';
import {
  deleteFeaturedGitHubRepo,
  getAdminGitHubConfigData,
  upsertFeaturedGitHubRepo,
} from '@/lib/services/admin-overview';
import { revalidatePublicPortfolio } from '@/lib/services/revalidate';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import {
  featuredGitHubRepoSchema,
  optionalHttpUrlSchema,
} from '@/lib/validation/schemas';

const githubSettingsSchema = z.object({
  githubUsername: z
    .string()
    .trim()
    .max(39)
    .refine(
      (v) => v === '' || /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(v),
      { message: 'Invalid GitHub username format.' },
    ),
  githubProfileUrl: optionalHttpUrlSchema,
  showGitHubSection: z.boolean(),
});

export async function GET(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const verify = request.nextUrl.searchParams.get('verify') === 'true';
    const config = await getAdminGitHubConfigData(supabase);

    if (verify) {
      const probe = await getGitHubPortfolioData({
        username: config.settings.githubUsername || undefined,
        bypassCache: true,
      });
      return NextResponse.json({ ...config, diagnostic: probe });
    }

    return NextResponse.json(config);
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = (await request.json()) as { kind?: string; data?: unknown };

    if (raw.kind === 'repo') {
      const input = featuredGitHubRepoSchema.parse(raw.data);
      const saved = await upsertFeaturedGitHubRepo(supabase, input);
      return NextResponse.json({ ok: true, repository: saved });
    }

    const input = githubSettingsSchema.parse(raw.data ?? raw);
    const [settingsErr, profileErr] = await Promise.all([
      supabase
        .from('site_settings')
        .update({
          github_username: input.githubUsername,
          github_profile_url: input.githubProfileUrl,
          show_github_section: input.showGitHubSection,
        })
        .eq('setting_key', 'default'),
      supabase
        .from('profile')
        .update({
          github_username: input.githubUsername,
          github_profile_url: input.githubProfileUrl,
        })
        .eq('profile_key', 'default'),
    ]);

    if (settingsErr.error) throw new Error(settingsErr.error.message);
    if (profileErr.error) throw new Error(profileErr.error.message);

    revalidatePublicPortfolio();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const id = z
      .string()
      .uuid()
      .parse(request.nextUrl.searchParams.get('id') ?? '');
    await deleteFeaturedGitHubRepo(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
