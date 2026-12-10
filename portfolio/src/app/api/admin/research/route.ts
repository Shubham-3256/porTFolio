import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  deleteAdminResearch,
  listAdminResearch,
  upsertAdminResearch,
} from '@/lib/services/admin-projects';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { researchUpsertSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const entries = await listAdminResearch(supabase);
    return NextResponse.json({ entries });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = researchUpsertSchema.parse(raw);
    const saved = await upsertAdminResearch(supabase, input);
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
    await deleteAdminResearch(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
