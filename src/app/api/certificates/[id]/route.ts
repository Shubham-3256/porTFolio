import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/config';
import {
  createSupabaseAdminClient,
  createSupabaseAnonClient,
} from '@/lib/supabase/server';

const PRIVATE_BUCKET = 'portfolio-private';
const PUBLIC_BUCKET = 'portfolio-media';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    }

    const { id } = await context.params;
    const parsedId = z.string().uuid().safeParse(id);
    if (!parsedId.success) {
      return NextResponse.json({ error: 'Invalid certificate id.' }, { status: 400 });
    }

    const reader = isServiceRoleConfigured()
      ? createSupabaseAdminClient()
      : createSupabaseAnonClient();

    const { data, error } = await reader
      .from('certifications')
      .select('id, published, document_storage_path, document_mime_type, document_public')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (
      error ||
      !data ||
      data.published !== true ||
      data.document_public !== true ||
      !data.document_storage_path
    ) {
      return NextResponse.json({ error: 'Certificate document not found.' }, { status: 404 });
    }

    const storagePath = String(data.document_storage_path);
    if (
      storagePath.includes('..') ||
      storagePath.startsWith('/') ||
      !/^[a-z0-9/_-]+\.(pdf|png|jpg|jpeg|webp)$/i.test(storagePath)
    ) {
      return NextResponse.json({ error: 'Invalid storage path.' }, { status: 404 });
    }

    const serviceClient = isServiceRoleConfigured()
      ? createSupabaseAdminClient()
      : null;

    if (serviceClient) {
      const { data: blob, error: dlErr } = await serviceClient.storage
        .from(PRIVATE_BUCKET)
        .download(storagePath);

      if (!dlErr && blob) {
        const buffer = await blob.arrayBuffer();
        const contentType =
          data.document_mime_type || blob.type || 'application/octet-stream';
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Content-Disposition': 'inline',
            'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      // Fallback: check public bucket if an existing Media Library asset was attached
      const { data: pubBlob, error: pubErr } = await serviceClient.storage
        .from(PUBLIC_BUCKET)
        .download(storagePath);

      if (!pubErr && pubBlob) {
        const buffer = await pubBlob.arrayBuffer();
        const contentType =
          data.document_mime_type || pubBlob.type || 'application/octet-stream';
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Content-Disposition': 'inline',
            'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }
    }

    return NextResponse.json({ error: 'Certificate file unavailable.' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Unable to serve certificate.' }, { status: 500 });
  }
}
