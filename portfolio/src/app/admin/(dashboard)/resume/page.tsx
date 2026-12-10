import { ResumeManager } from '@/components/admin/ResumeManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { getAdminProfileData } from '@/lib/services/admin-overview';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminResumePage() {
  const { supabase } = await requireOwnerSession();
  const [{ profile }, assets] = await Promise.all([
    getAdminProfileData(supabase),
    listAdminMediaAssets(supabase),
  ]);

  const resumeAssets = assets.filter(
    (a) => a.category === 'resume-pdf' || a.mimeType === 'application/pdf',
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Résumé"
        title="Résumé Manager"
        description="Upload, preview, version, intentionally publish, or unpublish your public curriculum vitae."
      />
      <ResumeManager
        initialProfile={profile}
        resumeAssets={resumeAssets}
      />
    </div>
  );
}
