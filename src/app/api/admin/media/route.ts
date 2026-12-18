import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  MediaReferencedError,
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
    const preview = request.nextUrl.searchParams.get('preview');
    const signedPath = preview ?? request.nextUrl.searchParams.get('signedPath');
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
      return preview ? NextResponse.redirect(signedUrl, 303) : NextResponse.json({ signedUrl });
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
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) {
      return NextResponse.json({ error: 'Upload an image or PDF.' }, { status: 415 });
    }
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
    const altText = z.string().trim().max(240).parse(formData.get('altText') ?? '');
    const isPublic = z.enum(['true', 'false']).parse(formData.get('isPublic') ?? 'true') === 'true';

    const replaces = z.string().uuid().nullable().parse(formData.get('replaces'));
    const bytes = new Uint8Array(await file.arrayBuffer());
    const asset = await uploadAdminMediaAsset({
      supabase,
      bytes,
      fileName: file.name,
      mimeType: file.type,
      category,
      altText,
      isPublic,
    });

    if (replaces) {
      try {
        await deleteAdminMediaAsset(supabase, replaces);
      } catch (error) {
        const detail = error instanceof MediaReferencedError ? error.message : 'The old file could not be deleted.';
        return NextResponse.json({ ok: true, asset, warning: `New file uploaded. ${detail}` }, { status: 201 });
      }
    }
    return NextResponse.json({ ok: true, asset, replaced: replaces }, { status: 201 });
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
    const result = await deleteAdminMediaAsset(supabase, id);
    return NextResponse.json({ ok: true, references: result.references });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to delete media asset.';
    if (error instanceof MediaReferencedError) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return jsonAdminError(error);
  }
}
