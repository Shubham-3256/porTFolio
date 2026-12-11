import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import { getGitHubPortfolioData } from '@/lib/github/client';
import {
  deleteFeaturedGitHubRepo, getAdminGitHubConfigData, updateAdminGitHubSettings, upsertFeaturedGitHubRepo,
} from '@/lib/services/admin-overview';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { featuredGitHubRepoSchema, githubSettingsSchema } from '@/lib/validation/schemas';

export async function GET(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const config = await getAdminGitHubConfigData(supabase);
    if (request.nextUrl.searchParams.get('verify') !== 'true') return NextResponse.json(config);
    const diagnostic = await getGitHubPortfolioData({
      username: config.settings.githubUsername, bypassCache: true, repositoryLimit: 100,
    });
    return NextResponse.json({ diagnostic });
  } catch (error) {
    return jsonAdminError(error);
  }
}

const githubWrite = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('repo'), data: featuredGitHubRepoSchema }),
  z.object({ kind: z.literal('settings'), data: githubSettingsSchema }),
]);

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const input = githubWrite.parse(await request.json());
    if (input.kind === 'repo') {
      const repository = await upsertFeaturedGitHubRepo(supabase, input.data);
      return NextResponse.json({ ok: true, repository });
    }
    await updateAdminGitHubSettings(supabase, input.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const id = z.string().uuid().parse(request.nextUrl.searchParams.get('id') ?? '');
    await deleteFeaturedGitHubRepo(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
