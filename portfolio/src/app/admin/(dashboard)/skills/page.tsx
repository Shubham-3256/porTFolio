import { SkillsManager } from '@/components/admin/SkillsManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminSkillGroups } from '@/lib/services/admin-catalog';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminSkillsPage() {
  const { supabase } = await requireOwnerSession();
  const groups = await listAdminSkillGroups(supabase);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Skills"
        title="Technical Stack Manager"
        description="Organize skill categories and add or remove technologies. Proficiency percentages are intentionally omitted."
      />
      <SkillsManager initialGroups={groups} />
    </div>
  );
}
