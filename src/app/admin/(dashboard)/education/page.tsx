import { redirect } from 'next/navigation';

export default function AdminEducationRedirectPage() {
  redirect('/admin/profile?tab=education');
}
