import { GitHubManager } from '@/components/admin/GitHubManager';
import { getAdminGitHubConfigData } from '@/lib/services/admin-overview';

export default async function AdminGitHubPage() {
  const { settings, repositories } = await getAdminGitHubConfigData();
  return (
    <>
      <GitHubManager settings={settings} initialRepositories={repositories} />
    </>
  );
}
