import { AdminShell } from '@/features/admin/AdminShell';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  await requireOwnerSession();
  return <AdminShell>{children}</AdminShell>;
}
