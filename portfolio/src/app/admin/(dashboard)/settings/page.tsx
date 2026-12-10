import { SiteSettingsForm } from '@/components/admin/SiteSettingsForm';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { getAdminSiteSettings } from '@/lib/services/admin-overview';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminSiteSettingsPage() {
  const { supabase } = await requireOwnerSession();
  const [settings, assets] = await Promise.all([
    getAdminSiteSettings(supabase),
    listAdminMediaAssets(supabase),
  ]);

  const mediaImages = assets.filter(
    (a) => a.isPublic && a.mimeType.startsWith('image/'),
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Settings"
        title="Site Settings"
        description="Configure brand identity, SEO metadata, default theme, section visibility, and homepage section ordering."
      />
      <SiteSettingsForm
        initialSettings={settings}
        mediaImages={mediaImages}
      />
    </div>
  );
}
