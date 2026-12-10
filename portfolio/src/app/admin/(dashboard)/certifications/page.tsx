import { CertificationsManager } from '@/components/admin/CertificationsManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminCertifications } from '@/lib/services/admin-catalog';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminCertificationsPage() {
  const { supabase } = await requireOwnerSession();
  const [entries, assets] = await Promise.all([
    listAdminCertifications(supabase),
    listAdminMediaAssets(supabase),
  ]);

  const mediaImages = assets.filter(
    (a) => a.isPublic && a.mimeType.startsWith('image/'),
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Certifications"
        title="Certifications Manager"
        description="Add or edit verified credentials, issuing organizations, dates, and optional certificate images."
      />
      <CertificationsManager
        initialEntries={entries}
        mediaImages={mediaImages}
      />
    </div>
  );
}
