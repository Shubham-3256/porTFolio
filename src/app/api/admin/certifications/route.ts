import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  deleteAdminCertification,
  listAdminCertifications,
  upsertAdminCertification,
} from '@/lib/services/admin-catalog';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { certificationUpsertSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const entries = await listAdminCertifications(supabase);
    return NextResponse.json({ entries });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = certificationUpsertSchema.parse(raw);
    const saved = await upsertAdminCertification(supabase, input);
    return NextResponse.json({ ok: true, entry: saved });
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
    await deleteAdminCertification(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
