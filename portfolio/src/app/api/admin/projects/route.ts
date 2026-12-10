import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  deleteAdminProject,
  listAdminProjects,
  setAdminProjectPublicationStatus,
  upsertAdminProject,
} from '@/lib/services/admin-projects';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { projectUpsertSchema } from '@/lib/validation/schemas';

const patchSchema = z.object({
  id: z.string().uuid(),
  publicationStatus: z.enum(['draft', 'published', 'archived']),
});

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const projects = await listAdminProjects(supabase);
    return NextResponse.json({ projects });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = projectUpsertSchema.parse(raw);
    const saved = await upsertAdminProject(supabase, input);
    return NextResponse.json({ ok: true, project: saved });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = patchSchema.parse(raw);
    await setAdminProjectPublicationStatus(
      supabase,
      input.id,
      input.publicationStatus,
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const id = request.nextUrl.searchParams.get('id') ?? '';
    const validId = z.string().uuid().parse(id);
    await deleteAdminProject(supabase, validId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
