import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  deleteAdminSkill,
  deleteAdminSkillCategory,
  listAdminSkillGroups,
  upsertAdminSkill,
  upsertAdminSkillCategory,
} from '@/lib/services/admin-catalog';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import {
  skillCategoryUpsertSchema,
  skillUpsertSchema,
} from '@/lib/validation/schemas';

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const groups = await listAdminSkillGroups(supabase);
    return NextResponse.json({ groups });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = (await request.json()) as { kind?: string; data?: unknown };
    if (raw.kind === 'category') {
      const parsed = skillCategoryUpsertSchema.parse(raw.data);
      const saved = await upsertAdminSkillCategory(supabase, parsed);
      return NextResponse.json({ ok: true, id: saved.id });
    }
    if (raw.kind === 'skill') {
      const parsed = skillUpsertSchema.parse(raw.data);
      const saved = await upsertAdminSkill(supabase, parsed);
      return NextResponse.json({ ok: true, skill: saved });
    }
    return NextResponse.json(
      { error: 'Unknown skills operation kind.' },
      { status: 400 },
    );
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const kind = request.nextUrl.searchParams.get('kind') ?? 'skill';
    const id = z
      .string()
      .uuid()
      .parse(request.nextUrl.searchParams.get('id') ?? '');
    if (kind === 'category') {
      await deleteAdminSkillCategory(supabase, id);
    } else {
      await deleteAdminSkill(supabase, id);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
