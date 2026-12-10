import { ProjectsManager } from '@/components/admin/ProjectsManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminProjects } from '@/lib/services/admin-projects';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type { PublicationStatus } from '@/types/portfolio';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams?: { status?: string };
}) {
  const { supabase } = await requireOwnerSession();
  const projects = await listAdminProjects(supabase);
  const initialStatus =
    searchParams?.status === 'draft' ||
    searchParams?.status === 'published' ||
    searchParams?.status === 'archived'
      ? (searchParams.status as PublicationStatus)
      : 'all';

  return (
    <div>
      <AdminPageHeader
        eyebrow="Projects"
        title="Project Management"
        description="Manage published, draft, and archived portfolio case studies, featured ordering, and authenticated draft previews."
      />
      <ProjectsManager
        initialProjects={projects}
        initialStatusFilter={initialStatus}
      />
    </div>
  );
}
