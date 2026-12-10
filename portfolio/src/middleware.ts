import type { NextRequest } from 'next/server';
import { handleSupabaseSessionMiddleware } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return handleSupabaseSessionMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|pdf)$).*)',
  ],
};
