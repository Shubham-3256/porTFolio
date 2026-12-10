import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  publishActiveResume,
  removeActiveResume,
} from '@/lib/services/admin-media';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { safeAssetPathSchema } from '@/lib/validation/schemas';

const publishResumeSchema = z.object({
  mediaAssetId: z.string().uuid().nullable().optional(),
  resumeUrl: safeAssetPathSchema.refine(
    (v) => v.length > 0,
    'Published résumé URL is required.',
  ),
  version: z.string().trim().max(40).default(''),
  lastUpdated: z.string().trim().max(60).default(''),
});

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = publishResumeSchema.parse(raw);
    await publishActiveResume(supabase, input);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const deleteAsset =
      request.nextUrl.searchParams.get('deleteAsset') === 'true';
    const result = await removeActiveResume(supabase, {
      deletePublicAsset: deleteAsset,
    });
    return NextResponse.json({
      ok: true,
      deletedStorageAsset: result.deletedStorageAsset,
    });
  } catch (error) {
    return jsonAdminError(error);
  }
}
