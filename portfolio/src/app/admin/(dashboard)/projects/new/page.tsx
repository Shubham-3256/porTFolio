import { ProjectEditorForm } from '@/components/admin/ProjectEditorForm';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function NewProjectPage() {
  const { supabase } = await requireOwnerSession();
  const assets = await listAdminMediaAssets(supabase);
  const mediaImages = assets.filter(
    (a) => a.isPublic && a.mimeType.startsWith('image/'),
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Projects / New"
        title="Create New Project"
        description="Author structured case-study metadata, Markdown architecture notes, and visuals. Saved as Draft until published."
      />
      <ProjectEditorForm mediaImages={mediaImages} />
    </div>
  );
}
