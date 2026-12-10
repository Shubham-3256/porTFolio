import { NextResponse, type NextRequest } from 'next/server';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  getAdminProfileData,
  updateAdminProfile,
} from '@/lib/services/admin-overview';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { profileUpdateSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const data = await getAdminProfileData(supabase);
    return NextResponse.json(data);
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = profileUpdateSchema.parse(raw);
    await updateAdminProfile(supabase, input);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
