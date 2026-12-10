import { MediaLibraryManager } from '@/components/admin/MediaLibraryManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const { supabase } = await requireOwnerSession();
  const assets = await listAdminMediaAssets(supabase);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Media Library"
        title="Supabase Storage & Assets"
        description="Upload screenshots, portraits, architecture diagrams, certificates, and PDFs with server-side binary validation."
      />
      <MediaLibraryManager initialAssets={assets} />
    </div>
  );
}
