import { redirect } from 'next/navigation';

export default function AdminCertificationsRedirectPage() {
  redirect('/admin/profile?tab=certifications');
}
