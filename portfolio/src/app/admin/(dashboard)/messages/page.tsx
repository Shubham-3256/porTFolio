import { MessagesInbox } from '@/components/admin/MessagesInbox';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminContactMessages } from '@/lib/services/admin-messages';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const { supabase } = await requireOwnerSession();
  const messages = await listAdminContactMessages(supabase);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Contact Message Inbox"
        description="Private correspondence submitted through your public inquiry endpoint."
      />
      <MessagesInbox initialMessages={messages} />
    </div>
  );
}
