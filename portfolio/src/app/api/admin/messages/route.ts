import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  deleteAdminContactMessage,
  listAdminContactMessages,
  updateAdminContactMessageStatus,
} from '@/lib/services/admin-messages';
import { assertOwnerApiSession } from '@/lib/supabase/auth';

const patchStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['unread', 'read', 'archived']),
});

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const messages = await listAdminContactMessages(supabase);
    return NextResponse.json({ messages });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = patchStatusSchema.parse(raw);
    await updateAdminContactMessageStatus(supabase, input.id, input.status);
    return NextResponse.json({ ok: true });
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
    await deleteAdminContactMessage(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
