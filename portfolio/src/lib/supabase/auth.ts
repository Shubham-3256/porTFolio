import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import {
  getOwnerIdentityConfig,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from './config';
import { createSupabaseAdminClient, createSupabaseServerClient } from './server';

export class UnauthorizedError extends Error {
  readonly statusCode: number;

  constructor(message = 'Unauthorized', statusCode = 401) {
    super(message);
    this.name = 'UnauthorizedError';
    this.statusCode = statusCode;
  }
}

export interface OwnerSession {
  readonly user: User;
  readonly supabase: SupabaseClient;
}

/**
 * Verifies whether an authenticated Supabase user matches the authorized portfolio owner.
 * Rejects other authenticated Supabase accounts by default.
 */
export async function checkIsAuthorizedOwner(
  user: User | null,
  supabase: SupabaseClient,
): Promise<boolean> {
  if (!user) return false;

  const { ownerEmail, ownerUserId } = getOwnerIdentityConfig();
  const normalizedUserEmail = (user.email ?? '').trim().toLowerCase();

  if (ownerUserId) {
    if (user.id !== ownerUserId) {
      return false;
    }
    if (ownerEmail && normalizedUserEmail !== ownerEmail) {
      return false;
    }
    return true;
  }

  if (ownerEmail) {
    return Boolean(normalizedUserEmail && normalizedUserEmail === ownerEmail);
  }

  // Fallback check: verify PostgreSQL admin_owners registry if env identity is not set
  try {
    const client = isServiceRoleConfigured()
      ? createSupabaseAdminClient()
      : supabase;
    const { data, error } = await client
      .from('admin_owners')
      .select('user_id, email, role')
      .eq('role', 'owner')
      .limit(5);

    if (error || !data) return false;
    return data.some(
      (row: { user_id?: string; email?: string }) =>
        row.user_id === user.id ||
        (normalizedUserEmail &&
          (row.email ?? '').trim().toLowerCase() === normalizedUserEmail),
    );
  } catch {
    return false;
  }
}

/**
 * Pure identity predicate useful for unit tests without network calls.
 */
export function matchesConfiguredOwnerIdentity(
  user: { id: string; email?: string | null } | null,
  config: { ownerEmail?: string; ownerUserId?: string },
): boolean {
  if (!user) return false;
  const ownerId = (config.ownerUserId ?? '').trim();
  const ownerEmail = (config.ownerEmail ?? '').trim().toLowerCase();
  const userEmail = (user.email ?? '').trim().toLowerCase();

  if (!ownerId && !ownerEmail) return false;
  if (ownerId && user.id !== ownerId) return false;
  if (ownerEmail && userEmail !== ownerEmail) return false;
  return true;
}

export async function getOwnerSession(): Promise<OwnerSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    const isOwner = await checkIsAuthorizedOwner(user, supabase);
    if (!isOwner) {
      return null;
    }

    return { user, supabase };
  } catch {
    return null;
  }
}

async function readOwnerSession(): Promise<OwnerSession> {
  if (!isSupabaseConfigured()) {
    redirect('/admin/login?reason=unconfigured');
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/admin/login');
  }

  const isOwner = await checkIsAuthorizedOwner(user, supabase);
  if (!isOwner) {
    redirect('/admin/login?error=unauthorized');
  }

  return { user, supabase };
}

export const requireOwnerSession = typeof cache === 'function' ? cache(readOwnerSession) : readOwnerSession;

export async function assertOwnerApiSession(): Promise<OwnerSession> {
  if (!isSupabaseConfigured()) {
    throw new UnauthorizedError('Supabase is not configured.', 503);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new UnauthorizedError('Authentication required.', 401);
  }

  const isOwner = await checkIsAuthorizedOwner(user, supabase);
  if (!isOwner) {
    throw new UnauthorizedError(
      'Forbidden: account does not have owner privileges.',
      403,
    );
  }

  return { user, supabase };
}
