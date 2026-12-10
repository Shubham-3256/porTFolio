import { ResearchManager } from '@/components/admin/ResearchManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import {
  listAdminProjects,
  listAdminResearch,
} from '@/lib/services/admin-projects';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminResearchPage() {
  const { supabase } = await requireOwnerSession();
  const [entries, projects, assets] = await Promise.all([
    listAdminResearch(supabase),
    listAdminProjects(supabase),
    listAdminMediaAssets(supabase),
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Research"
        title="Research Management"
        description="Manage ongoing research investigations, preprints, methodology notes, datasets, and external manuscript references."
      />
      <ResearchManager
        initialEntries={entries}
        projects={projects}
        mediaAssets={assets}
      />
    </div>
  );
}
