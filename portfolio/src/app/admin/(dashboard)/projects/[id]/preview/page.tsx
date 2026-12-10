import { notFound } from 'next/navigation';
import { ProjectCaseStudyView } from '@/components/projects/ProjectCaseStudyView';
import { getAdminProjectById } from '@/lib/services/admin-projects';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminProjectPreviewPage({
  params,
}: {
  params: { id: string };
}) {
  const { supabase } = await requireOwnerSession();
  const project = await getAdminProjectById(params.id, supabase);

  if (!project) {
    notFound();
  }

  return (
    <ProjectCaseStudyView
      project={project}
      isDraftPreview
      backHref="/admin/projects"
      backLabel="Back to Admin Projects"
    />
  );
}
