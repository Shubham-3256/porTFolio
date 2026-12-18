import { redirect } from 'next/navigation';

export default function AdminAchievementsRedirectPage() {
  redirect('/admin/profile?tab=achievements');
}
