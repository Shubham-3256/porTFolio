import { AchievementsManager } from '@/components/admin/AchievementsManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminAchievements } from '@/lib/services/admin-catalog';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminAchievementsPage() {
  const { supabase } = await requireOwnerSession();
  const entries = await listAdminAchievements(supabase);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Achievements"
        title="Achievements Manager"
        description="Manage honors, hackathon awards, fellowships, and supporting documents."
      />
      <AchievementsManager initialEntries={entries} />
    </div>
  );
}
