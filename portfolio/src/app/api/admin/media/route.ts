import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  MediaValidationError,
  deleteAdminMediaAsset,
  getPrivateMediaSignedUrl,
  listAdminMediaAssets,
  uploadAdminMediaAsset,
} from '@/lib/services/admin-media';
import { MAX_PDF_UPLOAD_BYTES } from '@/lib/storage/validation';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import type { MediaCategory } from '@/types/portfolio';

const CATEGORY_ENUM = z.enum([
  'project-screenshot',
  'portrait',
  'architecture-diagram',
  'certificate',
  'research-pdf',
  'resume-pdf',
  'other',
]);

export async function GET(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const signedPath = request.nextUrl.searchParams.get('signedPath');
    if (signedPath) {
      if (
        signedPath.includes('..') ||
        signedPath.startsWith('/') ||
        !/^[a-z0-9/_-]+\.[a-z0-9]+$/i.test(signedPath)
      ) {
        return NextResponse.json(
          { error: 'Invalid private asset storage path.' },
          { status: 400 },
        );
      }
      const signedUrl = await getPrivateMediaSignedUrl(supabase, signedPath);
      return NextResponse.json({ signedUrl });
    }
    const assets = await listAdminMediaAssets(supabase);
    return NextResponse.json({ assets });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'File attachment is required.' },
        { status: 400 },
      );
    }
    if (file.size > MAX_PDF_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Uploaded file exceeds the 15 MB maximum limit.' },
        { status: 413 },
      );
    }

    const category = CATEGORY_ENUM.parse(
      formData.get('category') ?? 'other',
    ) as MediaCategory;
    const altText = String(formData.get('altText') ?? '');
    const caption = String(formData.get('caption') ?? '');
    const isPublic = String(formData.get('isPublic') ?? 'true') !== 'false';

    const bytes = new Uint8Array(await file.arrayBuffer());
    const asset = await uploadAdminMediaAsset({
      supabase,
      bytes,
      fileName: file.name,
      mimeType: file.type,
      category,
      altText,
      caption,
      isPublic,
    });

    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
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
    const allowForce = request.nextUrl.searchParams.get('force') === 'true';
    const result = await deleteAdminMediaAsset(supabase, id, allowForce);
    return NextResponse.json({ ok: true, references: result.references });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to delete media asset.';
    if (message.startsWith('Cannot delete asset while referenced')) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return jsonAdminError(error);
  }
}
