import Link from 'next/link';
import { AchievementsManager } from '@/components/admin/AchievementsManager';
import { CertificationsManager } from '@/components/admin/CertificationsManager';
import { EducationManager } from '@/components/admin/EducationManager';
import { ExperienceManager } from '@/components/admin/ExperienceManager';
import { ProfileEditorForm } from '@/components/admin/ProfileEditorForm';
import { cn } from '@/lib/cn';
import { listAdminAchievements, listAdminCertifications, listAdminEducation, listAdminExperience } from '@/lib/services/admin-catalog';
import { listAdminMediaAssets } from '@/lib/services/admin-media';
import { getAdminProfileData } from '@/lib/services/admin-overview';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireOwnerSession } from '@/lib/supabase/auth';

const tabs = [
  { key: 'identity', label: 'Identity & contact' },
  { key: 'education', label: 'Education' },
  { key: 'experience', label: 'Experience' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'achievements', label: 'Achievements' },
] as const;

async function ProfileSection({ tab, supabase }: { tab: (typeof tabs)[number]['key']; supabase: SupabaseClient }) {
  switch (tab) {
    case 'education': return <EducationManager initialEntries={await listAdminEducation(supabase)} />;
    case 'experience': return <ExperienceManager initialEntries={await listAdminExperience(supabase)} />;
    case 'certifications': return <CertificationsManager initialEntries={await listAdminCertifications(supabase)} />;
    case 'achievements': return <AchievementsManager initialEntries={await listAdminAchievements(supabase)} />;
    default: {
      const [{ profile }, assets] = await Promise.all([getAdminProfileData(supabase), listAdminMediaAssets(supabase)]);
      return <ProfileEditorForm initialProfile={profile} mediaImages={assets.filter((asset) => asset.isPublic && asset.mimeType.startsWith('image/'))} />;
    }
  }
}

export default async function AdminProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { supabase } = await requireOwnerSession();
  const { tab } = await searchParams;
  const active = tabs.find(({ key }) => key === tab) ?? tabs[0];
  return (
    <>
      <nav aria-label="Profile and background sections" className="mb-4 flex flex-wrap gap-x-4 gap-y-1 border-b border-border">
        {tabs.map(({ key, label }) => (
          <Link key={key} href={key === 'identity' ? '/admin/profile' : `/admin/profile?tab=${key}`}
            aria-current={active.key === key ? 'page' : undefined}
            className={cn('border-b-2 px-0.5 py-2 text-sm font-medium hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
              active.key === key ? 'border-accent text-accent' : 'border-transparent text-text-secondary')}>
            {label}
          </Link>
        ))}
      </nav>
      <ProfileSection key={active.key} tab={active.key} supabase={supabase} />
    </>
  );
}
