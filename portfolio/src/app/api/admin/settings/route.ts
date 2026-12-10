import { NextResponse, type NextRequest } from 'next/server';
import { jsonAdminError } from '@/lib/api/admin-route';
import {
  getAdminSiteSettings,
  updateAdminSiteSettings,
} from '@/lib/services/admin-overview';
import { assertOwnerApiSession } from '@/lib/supabase/auth';
import { siteSettingsUpdateSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    const { supabase } = await assertOwnerApiSession();
    const settings = await getAdminSiteSettings(supabase);
    return NextResponse.json({ settings });
  } catch (error) {
    return jsonAdminError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await assertOwnerApiSession();
    const raw = await request.json();
    const input = siteSettingsUpdateSchema.parse(raw);
    await updateAdminSiteSettings(supabase, input);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonAdminError(error);
  }
}
