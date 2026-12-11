import { NextResponse, type NextRequest } from 'next/server';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  listAdminDisciplines,
  upsertAdminDiscipline,
} from '@/lib/services/admin-catalog';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { disciplineUpsertSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const disciplines = await listAdminDisciplines(supabase);
    return NextResponse.json({ disciplines });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = disciplineUpsertSchema.parse(raw);
    const saved = await upsertAdminDiscipline(supabase, input);
    return NextResponse.json({ ok: true, discipline: saved });
  } catch (error) {
    return jsonAdminError(error);
  }
}
