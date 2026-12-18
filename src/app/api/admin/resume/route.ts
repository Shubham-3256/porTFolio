import { NextResponse, type NextRequest } from 'next/server';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  MediaValidationError, publishActiveResume, removeActiveResume, uploadAdminMediaAsset,
} from '@/lib/services/admin-media';
import { MAX_PDF_UPLOAD_BYTES } from '@/lib/storage/validation';
import { assertOwnerApiSession } from '@/lib/supabase/auth';

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) {
      return NextResponse.json({ error: 'Upload a résumé PDF.' }, { status: 415 });
    }
    const file = (await request.formData()).get('file');
    if (!(file instanceof File)) throw new MediaValidationError('Choose a résumé PDF.');
    if (file.size > MAX_PDF_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'The PDF exceeds the 15 MB limit.' }, { status: 413 });
    }

    const asset = await uploadAdminMediaAsset({
      supabase, bytes: new Uint8Array(await file.arrayBuffer()), fileName: file.name,
      mimeType: file.type, category: 'resume-pdf',
    });
    const resume = await publishActiveResume(supabase, asset);
    return NextResponse.json({ ok: true, resume }, { status: 201 });
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return jsonAdminError(error);
  }
}

export async function DELETE() {
  try {
    const { supabase } = await assertOwnerApiSession();
    await removeActiveResume(supabase);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
