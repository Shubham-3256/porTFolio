import { MediaLibraryManager } from '@/components/admin/MediaLibraryManager';
import { listAdminMediaWithReferences } from '@/lib/services/admin-media';

export default async function AdminMediaPage() {
  const assets = await listAdminMediaWithReferences();
  return (
    <>
      <MediaLibraryManager initialAssets={assets} />
    </>
  );
}
