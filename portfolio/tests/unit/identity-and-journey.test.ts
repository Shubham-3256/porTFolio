import assert from 'node:assert/strict';
import {
  getSocialPlatformOption,
  resolveSocialPlatform,
} from '@/lib/socialPlatforms';
import {
  classifyExperienceCategory,
  deriveProfileMonogram,
  formatPeriodLabel,
  getVisibleAchievements,
  getVisibleCertifications,
  resolveConfiguredPortraitUrl,
  resolvePublicSupportingAssetUrl,
} from '@/lib/identityAndJourney';
import type {
  AchievementEntry,
  CertificationEntry,
} from '@/types/portfolio';

export async function runPhase07_3Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. Optional / empty personal identity content handling & safety checks
  assert.equal(deriveProfileMonogram({ fullName: 'Shubham Sharma', displayName: 'Shubham', name: 'Shubham' }), 'SS');
  assert.equal(deriveProfileMonogram({ fullName: '', displayName: 'Visible Intelligence', name: 'Visible Intelligence' }), 'VI');
  assert.equal(deriveProfileMonogram({ fullName: '', displayName: '', name: '' }), '');

  assert.equal(resolveConfiguredPortraitUrl(''), '');
  assert.equal(resolveConfiguredPortraitUrl('javascript:alert(1)'), '');
  assert.equal(resolveConfiguredPortraitUrl('//evil.example/img.png'), '');
  assert.equal(
    resolveConfiguredPortraitUrl('/assets/portrait.webp'),
    '/assets/portrait.webp',
  );
  assert.equal(formatPeriodLabel({ period: '', startDate: '', endDate: '' }), '');
  assert.equal(
    formatPeriodLabel({ startDate: 'Jan 2025', isCurrent: true }),
    'Jan 2025 – Present',
  );
  assert.equal(
    classifyExperienceCategory({ role: 'Python Developer Intern' }),
    'Internship',
  );
  assert.equal(
    classifyExperienceCategory({ role: 'Undergraduate Research Assistant' }),
    'Research Role',
  );
  checks.push('Empty/optional identity fields, safe URL checks & experience role classification');

  // 5. Published certification / achievement filtering & private storage isolation
  const certs: CertificationEntry[] = [
    {
      id: 'cert-pub',
      title: 'Deep Learning Specialization',
      issuer: 'DeepLearning.AI',
      date: '2025',
      credentialUrl: 'https://example.com/cert/1',
      imageUrl: 'https://proj.supabase.co/storage/v1/object/public/portfolio-public/certs/dl.png',
      displayOrder: 2,
      published: true,
    },
    {
      id: 'cert-draft',
      title: 'Draft Credential',
      issuer: 'Draft Org',
      date: '2026',
      published: false,
      displayOrder: 1,
    },
    {
      id: 'cert-private-asset',
      title: 'Public Cert With Private Asset Path',
      issuer: 'Issuer',
      date: '2025',
      imageUrl: 'https://proj.supabase.co/storage/v1/object/sign/portfolio-private/certs/secret.png',
      published: true,
      displayOrder: 1,
    },
  ];

  assert.deepEqual(
    getVisibleCertifications(certs, false),
    [],
    'Section visibility toggle off must hide certifications',
  );
  const visibleCerts = getVisibleCertifications(certs, true);
  assert.equal(visibleCerts.length, 2);
  assert.equal(visibleCerts[0].id, 'cert-private-asset');
  assert.equal(
    resolvePublicSupportingAssetUrl(visibleCerts[0].imageUrl),
    '',
    'Private Supabase storage paths must never be exposed on public credentials',
  );
  assert.ok(
    resolvePublicSupportingAssetUrl(visibleCerts[1].imageUrl).includes('/portfolio-public/'),
  );

  const achievements: AchievementEntry[] = [
    {
      id: 'ach-pub',
      title: 'Hackathon Finalist',
      description: 'Top finalist team.',
      date: '2025',
      supportingDocUrl: 'portfolio-private/docs/internal.pdf',
      published: true,
    },
    {
      id: 'ach-hidden',
      title: 'Unpublished Award',
      description: 'Draft.',
      date: '2025',
      published: false,
    },
  ];
  assert.equal(getVisibleAchievements(achievements, true).length, 1);
  assert.equal(getVisibleAchievements(achievements, false).length, 0);
  assert.equal(
    resolvePublicSupportingAssetUrl(achievements[0].supportingDocUrl),
    '',
  );
  checks.push('Published credential filtering & private asset path isolation');

  // 3. Social platform resolution & icon catalog fallback
  assert.equal(
    resolveSocialPlatform('website', 'Instagram', 'https://instagram.com/shubham'),
    'instagram',
  );
  assert.equal(
    resolveSocialPlatform('x', 'Twitter', 'https://x.com/handle'),
    'x',
  );
  assert.equal(
    resolveSocialPlatform('', 'Google Scholar', 'https://scholar.google.com/citations?user=123'),
    'google-scholar',
  );
  assert.equal(
    resolveSocialPlatform('website', 'Portfolio', 'https://example.org'),
    'website',
  );
  assert.equal(getSocialPlatformOption('instagram').label, 'Instagram');
  checks.push('Social platform resolution & fallback catalog');

  return { passed: checks.length, checks };
}
