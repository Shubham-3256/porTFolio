import assert from 'node:assert/strict';
import {
  buildSafeStoragePath,
  hasMatchingMagicBytes,
  validateUploadedFile,
} from '@/lib/storage/validation';
import { matchesConfiguredOwnerIdentity } from '@/lib/supabase/auth';
import { processPublicContactSubmission } from '@/lib/services/contact-submission';
import { getPublicPortfolioBundle } from '@/lib/services/public-content';
import {
  contactApiSubmissionSchema,
  isSafeHttpOrLocalAssetPath,
  profileUpdateSchema,
  projectUpsertSchema,
  researchUpsertSchema,
  slugSchema,
} from '@/lib/validation/schemas';

export async function runPhase06Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. Schema validation — slugs & URLs
  assert.equal(slugSchema.safeParse('neural-engine').success, true);
  assert.equal(slugSchema.safeParse('Upper_Case').success, false);
  assert.equal(slugSchema.safeParse('bad/slug').success, false);
  assert.equal(isSafeHttpOrLocalAssetPath('/projects/neural-engine/a.png'), true);
  assert.equal(isSafeHttpOrLocalAssetPath('https://example.org/img.png'), true);
  assert.equal(isSafeHttpOrLocalAssetPath('javascript:alert(1)'), false);
  assert.equal(isSafeHttpOrLocalAssetPath('//evil.example/img.png'), false);
  checks.push('Slug & safe asset URL schemas');

  // 2. Project & research structured schemas
  const validProject = projectUpsertSchema.safeParse({
    slug: 'sample-ml-system',
    title: 'Sample ML System',
    subtitle: 'Forecasting architecture',
    summary: 'Deterministic forecasting workflow validated across multi-horizon series.',
    category: 'Machine Learning',
    categories: ['Machine Learning'],
    techStack: ['Python', 'XGBoost'],
    publicationStatus: 'draft',
    status: 'Preliminary',
    date: '2026',
    diagramKey: 'neural-engine',
  });
  assert.equal(validProject.success, true);

  const badProjectUrl = projectUpsertSchema.safeParse({
    slug: 'sample-ml-system',
    title: 'Sample ML System',
    subtitle: 'Sub',
    summary: 'Deterministic forecasting workflow validated across series.',
    category: 'Machine Learning',
    categories: ['Machine Learning'],
    techStack: ['Python'],
    githubUrl: 'javascript:alert(1)',
  });
  assert.equal(badProjectUrl.success, false);

  const validResearch = researchUpsertSchema.safeParse({
    slug: 'acoustic-localization',
    title: 'Acoustic UAV Localization',
    domain: 'Signal Processing',
    status: 'Ongoing Research',
    summary: 'Multichannel spatial estimation study across passive arrays.',
    publicationStatus: 'published',
  });
  assert.equal(validResearch.success, true);

  const invalidProfile = profileUpdateSchema.safeParse({
    fullName: '',
    displayName: 'Test',
    title: 'ML Engineer',
    heroHeadline: ['Hello'],
    heroDescription: 'Desc',
    bio: 'Too short',
    extendedBio: '',
    researchFocus: '',
    qualification: '',
    cgpa: '',
    interests: [],
    portraitUrl: '',
    location: '',
    email: 'invalid-email',
    githubUsername: 'bad username with spaces',
    githubProfileUrl: '',
    linkedinUrl: '',
    availabilityStatus: '',
    contactHeadline: 'Hello',
    contactSubtext: '',
  });
  assert.equal(invalidProfile.success, false);

  const validMinimalProfile = profileUpdateSchema.safeParse({
    fullName: '',
    displayName: 'Visible Intelligence',
    title: 'AI & ML Engineer',
    heroHeadline: ['Engineering', 'Intelligence'],
    heroDescription: 'Concise systems overview.',
    bio: 'Computer Science graduate focused on machine learning systems and data science.',
    qualification: 'B.Tech in Computer Science and Engineering',
    cgpa: '9.01',
    portraitUrl: '',
    location: '',
    email: '',
    githubUsername: '',
    githubProfileUrl: '',
    linkedinUrl: '',
    availabilityStatus: 'Open to opportunities',
    contactHeadline: 'Get in touch',
    contactSubtext: 'Open to collaborations.',
  });
  assert.equal(validMinimalProfile.success, true);
  checks.push('Project, research, and profile Zod validation');

  // 3. Binary magic-byte upload validation (never trusting spoofed MIME/extensions)
  const pngBytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const pdfBytes = new Uint8Array([
    0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a,
  ]);
  const fakeScriptBytes = new TextEncoder().encode('#!/bin/sh\nrm -rf /');

  assert.equal(hasMatchingMagicBytes(pngBytes, 'image/png'), true);
  assert.equal(hasMatchingMagicBytes(fakeScriptBytes, 'image/png'), false);

  const goodPng = validateUploadedFile({
    bytes: pngBytes,
    mimeType: 'image/png',
    fileName: 'diagram.png',
    category: 'architecture-diagram',
  });
  assert.equal(goodPng.valid, true);

  const goodPdf = validateUploadedFile({
    bytes: pdfBytes,
    mimeType: 'application/pdf',
    fileName: 'cv-2026.pdf',
    category: 'resume-pdf',
  });
  assert.equal(goodPdf.valid, true);

  const spoofedPng = validateUploadedFile({
    bytes: fakeScriptBytes,
    mimeType: 'image/png',
    fileName: 'payload.png',
    category: 'project-screenshot',
  });
  assert.equal(spoofedPng.valid, false);

  const pngAsResume = validateUploadedFile({
    bytes: pngBytes,
    mimeType: 'image/png',
    fileName: 'cv.png',
    category: 'resume-pdf',
  });
  assert.equal(pngAsResume.valid, false);

  const uniquePath = buildSafeStoragePath({
    category: 'resume-pdf',
    originalName: '../../../Unsafe Name!!.pdf',
    extension: 'pdf',
  });
  assert.ok(uniquePath.startsWith('resume-pdf/'));
  assert.ok(uniquePath.endsWith('-unsafe-name.pdf'));
  assert.ok(!uniquePath.includes('..'));
  checks.push('Upload magic-byte & path sanitization');

  // 4. Single-owner authorization verification (rejects alternate accounts cleanly)
  const ownerConfig = {
    ownerEmail: 'owner@example.test',
    ownerUserId: '00000000-0000-4000-8000-000000000001',
  };
  assert.equal(
    matchesConfiguredOwnerIdentity(
      {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'OWNER@example.test',
      },
      ownerConfig,
    ),
    true,
  );
  assert.equal(
    matchesConfiguredOwnerIdentity(
      {
        id: '00000000-0000-4000-8000-000000000002',
        email: 'other-authenticated@example.test',
      },
      ownerConfig,
    ),
    false,
  );
  assert.equal(matchesConfiguredOwnerIdentity(null, ownerConfig), false);
  assert.equal(
    matchesConfiguredOwnerIdentity(
      {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'owner@example.test',
      },
      {},
    ),
    false,
  );
  checks.push('Single-owner auth identity enforcement');

  // 5. Public content service explicit unconfigured static fallback
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  process.env.NEXT_PUBLIC_SUPABASE_URL = '';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = '';
  try {
    const bundle = await getPublicPortfolioBundle();
    assert.equal(bundle.source, 'static-fallback');
    assert.equal(bundle.projects.length, 6);
    assert.equal(bundle.projects[0]?.slug, 'neural-engine');
    assert.equal(bundle.education[0]?.performance, 'CGPA: 9.01');
  } finally {
    process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
  }
  checks.push('Unconfigured explicit static fallback preserves 6 projects & metrics');

  // 6. Contact validation & honeypot anti-spam trap + unconfigured rejection
  const validContact = contactApiSubmissionSchema.safeParse({
    name: 'Ada Lovelace',
    email: 'ada@example.org',
    subject: 'Architecture discussion',
    message: 'Interested in collaborating on ML tooling.',
    website: '',
  });
  assert.equal(validContact.success, true);

  const botHoneypotResult = await processPublicContactSubmission({
    rawBody: {
      name: 'Bot',
      email: 'bot@spam.example',
      subject: 'Buy links',
      message: 'Spam payload hitting honeypot field silently.',
      website: 'https://spam.example',
    },
    clientIp: '127.0.0.1',
    userAgent: 'TestAgent',
  });
  assert.equal(botHoneypotResult.ok, true);
  assert.equal(botHoneypotResult.notificationSent, false);

  const offlineContact = await processPublicContactSubmission({
    rawBody: {
      name: 'Ada Lovelace',
      email: 'ada@example.org',
      subject: 'Question',
      message: 'Valid human inquiry when Supabase service role is absent.',
      website: '',
    },
    clientIp: '127.0.0.1',
    userAgent: 'TestAgent',
  });
  assert.equal(offlineContact.ok, false);
  assert.equal(offlineContact.statusCode, 503);
  checks.push('Contact API Zod validation, honeypot, and unconfigured guard');

  return { passed: checks.length, checks };
}
