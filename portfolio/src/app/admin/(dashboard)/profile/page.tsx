import { ProfileEditorForm } from '@/components/admin/ProfileEditorForm';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { getAdminProfileData } from '@/lib/services/admin-overview';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const { supabase } = await requireOwnerSession();
  const [{ profile, privateData }, assets] = await Promise.all([
    getAdminProfileData(supabase),
    listAdminMediaAssets(supabase),
  ]);

  const mediaImages = assets.filter(
    (a) => a.isPublic && a.mimeType.startsWith('image/'),
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Profile"
        title="Profile Editor"
        description="Edit public biographical information, hero headlines, academic summary, social channels, and private owner notes."
      />
      <ProfileEditorForm
        initialProfile={profile}
        initialPrivate={privateData}
        mediaImages={mediaImages}
      />
    </div>
  );
}
