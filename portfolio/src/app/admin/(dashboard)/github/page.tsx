import { GitHubManager } from '@/components/admin/GitHubManager';
import { AdminPageHeader } from '@/components/admin/ui';
import { getAdminGitHubConfigData } from '@/lib/services/admin-overview';
import { listAdminProjects } from '@/lib/services/admin-projects';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminGitHubPage() {
  const { supabase } = await requireOwnerSession();
  const [ghData, projects] = await Promise.all([
    getAdminGitHubConfigData(supabase),
    listAdminProjects(supabase),
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="GitHub"
        title="GitHub Integration & Repository Curation"
        description="Configure your public GitHub identity, verify API status securely, and curate highlighted repositories."
      />
      <GitHubManager
        initialSettings={ghData.settings}
        initialRepos={ghData.repositories}
        projects={projects}
        hasServerToken={ghData.hasServerToken}
      />
    </div>
  );
}
