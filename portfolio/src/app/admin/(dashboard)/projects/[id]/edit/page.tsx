import { notFound } from 'next/navigation';
import { ProjectEditorForm } from '@/components/admin/ProjectEditorForm';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { getAdminProjectById } from '@/lib/services/admin-projects';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({
  params,
}: {
  params: { id: string };
}) {
  const { supabase } = await requireOwnerSession();
  const [project, assets] = await Promise.all([
    getAdminProjectById(params.id, supabase),
    listAdminMediaAssets(supabase),
  ]);

  if (!project) {
    notFound();
  }

  const mediaImages = assets.filter(
    (a) => a.isPublic && a.mimeType.startsWith('image/'),
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Projects / Edit"
        title={`Edit: ${project.title}`}
        description={`Slug: /projects/${project.slug} · Publication status: ${project.publicationStatus ?? 'draft'}`}
      />
      <ProjectEditorForm
        initialProject={project}
        mediaImages={mediaImages}
      />
    </div>
  );
}
