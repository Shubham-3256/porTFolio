import assert from 'node:assert/strict';
import { PROJECTS_CONTENT } from '@/content/projects';
import { SKILLS_CONTENT } from '@/content/skills';
import {
  classifyExperienceCategory,
  deriveProfileMonogram,
  formatPeriodLabel,
  getVisibleAchievements,
  getVisibleCertifications,
  resolveConfiguredPortraitUrl,
  resolvePublicSupportingAssetUrl,
} from '@/lib/identityAndJourney';
import {
  buildEcosystemGraphLayout,
  buildEngineeringWorkflowStages,
  canonicalizeTechnology,
  findProjectsForCategory,
  findProjectsForSkill,
  normalizeTechnologyToken,
} from '@/lib/technologyRelationships';
import type {
  AchievementEntry,
  CertificationEntry,
  ProjectItem,
  SkillGroup,
} from '@/types/portfolio';

export async function runPhase07_3Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. Technology normalization & exact alias mapping (never vague substring matching)
  assert.equal(normalizeTechnologyToken('Next.js'), 'nextjs');
  assert.equal(normalizeTechnologyToken('NextJS'), 'nextjs');
  assert.equal(canonicalizeTechnology('sklearn'), 'scikitlearn');
  assert.equal(canonicalizeTechnology('Scikit-learn'), 'scikitlearn');
  assert.equal(canonicalizeTechnology('Tailwind'), 'tailwindcss');
  assert.equal(canonicalizeTechnology('RAG'), 'retrievalaugmentedgeneration');
  assert.notEqual(canonicalizeTechnology('C++'), canonicalizeTechnology('C'));
  assert.notEqual(canonicalizeTechnology('React'), canonicalizeTechnology('React Three Fiber'));
  checks.push('Technology name normalization & exact alias lookup');

  // 2. Exact technology-to-project matching (no false metadata claims, excludes drafts)
  const draftShadowProject: ProjectItem = {
    ...PROJECTS_CONTENT[0],
    id: 'shadow-draft',
    slug: 'shadow-draft',
    title: 'Shadow Draft',
    techStack: ['FAISS', 'SQL'],
    published: false,
    publicationStatus: 'draft',
  };
  const projectsWithDraft = [...PROJECTS_CONTENT, draftShadowProject];

  const pytorchMatches = findProjectsForSkill('PyTorch', projectsWithDraft);
  assert.deepEqual(
    pytorchMatches.map((m) => m.project.slug),
    ['uav-trajectory-estimation'],
    'PyTorch must only match projects declaring PyTorch in metadata',
  );

  const reactMatches = findProjectsForSkill('React', projectsWithDraft);
  assert.deepEqual(
    reactMatches.map((m) => m.project.slug),
    ['fastdrop'],
    'React must match FastDrop cleanly without substring-matching React Three Fiber',
  );

  const pythonMatches = findProjectsForSkill('Python', projectsWithDraft);
  assert.equal(pythonMatches.length, 4);

  const faissMatches = findProjectsForSkill('FAISS', projectsWithDraft);
  assert.equal(
    faissMatches.length,
    0,
    'Draft projects must never surface in technology-to-project matching',
  );

  const threeMatches = findProjectsForSkill(
    { name: 'Three.js', relatedProjectIds: ['non-matching-id'] },
    projectsWithDraft,
  );
  assert.deepEqual(
    threeMatches.map((m) => m.project.slug),
    ['neural-engine'],
  );
  checks.push('Exact technology-to-project matching without substring or draft leaks');

  // 3. Dynamic category preservation + unknown admin category deterministic fallback
  const customCategories: SkillGroup[] = [
    ...SKILLS_CONTENT,
    {
      id: 'quantum-edge-cat',
      slug: 'edge-ml-custom',
      category: 'Edge & Embedded ML',
      description: 'Custom admin-defined category.',
      displayOrder: 12,
      published: true,
      items: [
        { id: 'onnx-runtime', name: 'ONNX Runtime', published: true },
        { id: 'hidden-draft-skill', name: 'InternalDraftTool', published: false },
      ],
    },
    {
      id: 'unpublished-cat',
      slug: 'unpublished-cat',
      category: 'Hidden Category',
      published: false,
      items: [{ name: 'SecretTool', published: true }],
    },
  ];

  const graph = buildEcosystemGraphLayout(customCategories, PROJECTS_CONTENT);
  assert.equal(
    graph.nodes.length,
    12,
    'Published unknown categories must render gracefully alongside all 11 seeded categories',
  );
  const customNode = graph.nodes.find((n) => n.slugKey === 'edge-ml-custom');
  assert.ok(customNode, 'Expected custom admin category node in ecosystem graph');
  assert.equal(customNode.isKnownCategory, false);
  assert.equal(customNode.visibleSkills.length, 1, 'Unpublished skills must remain filtered');
  assert.ok(Number.isFinite(customNode.x) && Number.isFinite(customNode.y));
  assert.ok(
    !graph.nodes.some((n) => n.slugKey === 'unpublished-cat'),
    'Unpublished category must not appear in ecosystem',
  );

  const sciVisGroup = customCategories.find((c) => (c.slug || c.id) === 'scientific-visualization')!;
  const sciVisProjects = findProjectsForCategory(sciVisGroup, PROJECTS_CONTENT);
  assert.deepEqual(
    sciVisProjects.map((entry) => entry.project.slug),
    ['neural-engine'],
  );

  const workflow = buildEngineeringWorkflowStages(customCategories, PROJECTS_CONTENT);
  assert.equal(workflow.stages.length, 5);
  assert.ok(
    workflow.unmappedItems.some((item) => item.skill.name === 'ONNX Runtime'),
    'Unmapped custom tools must stay out of guessed stages and surface transparently',
  );
  checks.push('Dynamic skill category preservation, unknown fallback & workflow mapping');

  // 4. Optional / empty personal identity content handling & safety checks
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

  return { passed: checks.length, checks };
}
