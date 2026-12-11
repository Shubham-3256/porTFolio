import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) return NextResponse.json({ error: 'Sign-out failed.' }, { status: 502 });
    } catch {
      return NextResponse.json({ error: 'Sign-out failed.' }, { status: 502 });
    }
  }
  return NextResponse.json({ ok: true });
}
