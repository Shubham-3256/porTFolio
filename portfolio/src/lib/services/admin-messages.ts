import type { SupabaseClient } from '@supabase/supabase-js';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type { ContactMessageRecord } from '@/types/portfolio';
import { mapContactMessageRow } from './mappers';

function assertOk(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`${action}: ${error.message}`);
  }
}

export async function listAdminContactMessages(
  existingClient?: SupabaseClient,
): Promise<readonly ContactMessageRecord[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  assertOk(error, 'List contact messages');
  return (data ?? []).map(mapContactMessageRow);
}

export async function updateAdminContactMessageStatus(
  supabase: SupabaseClient,
  id: string,
  status: 'unread' | 'read' | 'archived',
): Promise<void> {
  const now = new Date().toISOString();
  const updatePayload =
    status === 'read'
      ? { status, read_at: now }
      : status === 'archived'
        ? { status, archived_at: now }
        : { status, read_at: null, archived_at: null };

  const { error } = await supabase
    .from('contact_messages')
    .update(updatePayload)
    .eq('id', id)
    .select('id').single();

  assertOk(error, 'Update contact message status');
}

export async function deleteAdminContactMessage(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from('contact_messages')
    .delete()
    .eq('id', id)
    .select('id').single();
  assertOk(error, 'Delete contact message');
}
