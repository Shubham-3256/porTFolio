import { DisciplinesManager } from '@/components/admin/DisciplinesManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminDisciplines } from '@/lib/services/admin-catalog';
import { listAdminProjects } from '@/lib/services/admin-projects';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminDisciplinesPage() {
  const { supabase } = await requireOwnerSession();
  const [disciplines, projects] = await Promise.all([
    listAdminDisciplines(supabase),
    listAdminProjects(supabase),
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Disciplines"
        title="Core Disciplines Manager"
        description="Edit domain descriptions, keywords, ordering, approved iconography, and visibility."
      />
      <DisciplinesManager
        initialDisciplines={disciplines}
        projects={projects}
      />
    </div>
  );
}
