import { DisciplinesManager } from '@/components/admin/DisciplinesManager';
import { listAdminDisciplines } from '@/lib/services/admin-catalog';

export default async function AdminDisciplinesPage() {
  const disciplines = await listAdminDisciplines();
  return (
    <>
      <DisciplinesManager initialDisciplines={disciplines} />
    </>
  );
}
