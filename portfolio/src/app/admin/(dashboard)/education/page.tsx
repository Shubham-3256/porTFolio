import { EducationManager } from '@/components/admin/EducationManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminEducation } from '@/lib/services/admin-catalog';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminEducationPage() {
  const { supabase } = await requireOwnerSession();
  const entries = await listAdminEducation(supabase);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Education"
        title="Education Management"
        description="Manage degrees, institutions, coursework, academic performance, and honors."
      />
      <EducationManager initialEntries={entries} />
    </div>
  );
}
