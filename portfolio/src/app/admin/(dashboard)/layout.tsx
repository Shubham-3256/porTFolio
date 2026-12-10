import { AdminShell } from '@/components/admin/AdminShell';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, supabase } = await requireOwnerSession();

  const { count } = await supabase
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'unread');

  return (
    <AdminShell ownerEmail={user.email ?? user.id} unreadCount={count ?? 0}>
      {children}
    </AdminShell>
  );
}
