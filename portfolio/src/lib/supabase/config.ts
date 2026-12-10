import { isValidHttpUrl } from '@/lib/validation/contact';

export interface SupabasePublicConfig {
  readonly url: string;
  readonly anonKey: string;
}

export interface OwnerIdentityConfig {
  readonly ownerEmail: string;
  readonly ownerUserId: string;
}

export function getSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
}

export function getSupabaseAnonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    ''
  ).trim();
}

export function getSupabaseServiceRoleKey(): string {
  if (typeof window !== 'undefined') {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY must never be accessed in browser code.');
  }
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  return Boolean(url && anonKey && isValidHttpUrl(url));
}

export function isServiceRoleConfigured(): boolean {
  if (typeof window !== 'undefined') return false;
  return Boolean(isSupabaseConfigured() && getSupabaseServiceRoleKey());
}

export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  if (!isSupabaseConfigured()) return null;
  return {
    url: getSupabaseUrl(),
    anonKey: getSupabaseAnonKey(),
  };
}

export function getOwnerIdentityConfig(): OwnerIdentityConfig {
  if (typeof window !== 'undefined') {
    return { ownerEmail: '', ownerUserId: '' };
  }
  return {
    ownerEmail: (process.env.PORTFOLIO_OWNER_EMAIL ?? '').trim().toLowerCase(),
    ownerUserId: (process.env.PORTFOLIO_OWNER_USER_ID ?? '').trim(),
  };
}
