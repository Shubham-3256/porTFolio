import { ResumeManager } from '@/components/admin/ResumeManager';
import { getActiveResume } from '@/lib/services/admin-media';

export default async function AdminResumePage() {
  const resume = await getActiveResume();
  return (
    <>
      <ResumeManager initialResume={resume} />
    </>
  );
}
