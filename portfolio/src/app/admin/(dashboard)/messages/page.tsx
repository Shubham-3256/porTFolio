import { MessagesInbox } from '@/components/admin/MessagesInbox';
import { listAdminContactMessages } from '@/lib/services/admin-messages';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const { supabase } = await requireOwnerSession();
  const messages = await listAdminContactMessages(supabase);

  return (
    <div>
      <MessagesInbox initialMessages={messages} />
    </div>
  );
}
