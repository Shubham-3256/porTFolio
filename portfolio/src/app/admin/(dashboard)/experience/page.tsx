import { ExperienceManager } from '@/components/admin/ExperienceManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminExperience } from '@/lib/services/admin-catalog';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminExperiencePage() {
  const { supabase } = await requireOwnerSession();
  const entries = await listAdminExperience(supabase);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Experience"
        title="Experience Management"
        description="Manage engineering roles, internships, organizations, dates, responsibilities, and technology stacks."
      />
      <ExperienceManager initialEntries={entries} />
    </div>
  );
}
