import { z } from 'zod';
import {
  isSafeHttpOrLocalAssetPath,
  isValidHttpUrl,
} from './contact';

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export { isSafeHttpOrLocalAssetPath };

export const safeAssetPathSchema = z
  .string()
  .trim()
  .max(600)
  .refine(isSafeHttpOrLocalAssetPath, {
    message: 'Must be a valid http(s) URL or root-relative asset path.',
  });

export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v === '' || isValidHttpUrl(v), {
    message: 'Must be a valid http:// or https:// URL.',
  });

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug must be at least 2 characters.')
  .max(100, 'Slug must be 100 characters or fewer.')
  .regex(
    SLUG_REGEX,
    'Slug may only contain lowercase letters, numbers, and single hyphens.',
  );

export const socialLinkInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(1).max(80).optional(),
  label: z.string().trim().min(1, 'Label is required').max(60),
  url: z
    .string()
    .trim()
    .max(500)
    .refine(isValidHttpUrl, 'Social link must use http:// or https://'),
  platform: z.string().trim().max(40).default('website'),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().max(120),
  displayName: z.string().trim().min(1, 'Display name is required').max(120),
  title: z.string().trim().min(1, 'Professional title is required').max(180),
  heroHeadline: z.array(z.string().trim().min(1).max(60)).min(1).max(4),
  heroDescription: z.string().trim().max(500),
  bio: z.string().trim().min(10, 'Biography is too short').max(2500),
  extendedBio: z.string().trim().max(2500).optional(),
  researchFocus: z.string().trim().max(500).optional(),
  qualification: z.string().trim().max(200),
  cgpa: z.string().trim().max(60),
  interests: z.array(z.string().trim().min(1).max(80)).max(24).optional(),
  portraitUrl: safeAssetPathSchema,
  location: z.string().trim().max(120),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid email address.',
    }),
  githubUsername: z
    .string()
    .trim()
    .max(39)
    .refine(
      (v) => v === '' || /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(v),
      { message: 'Invalid GitHub username format.' },
    ),
  githubProfileUrl: optionalHttpUrlSchema,
  linkedinUrl: optionalHttpUrlSchema,
  availabilityStatus: z.string().trim().max(240),
  contactHeadline: z.string().trim().min(2).max(160),
  contactSubtext: z.string().trim().max(500),
  resumePath: safeAssetPathSchema.optional(),
  resumeVersion: z.string().trim().max(40).optional(),
  resumeLastUpdated: z.string().trim().max(60).optional(),
  socialLinks: z.array(socialLinkInputSchema).max(20).optional(),
  privateNotes: z.string().trim().max(4000).optional(),
  notificationEmail: z
    .string()
    .trim()
    .max(254)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid notification email.',
    })
    .optional(),
});

export const PROJECT_CATEGORIES = [
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Generative AI',
  'Agentic AI',
  'Research',
  'Software Engineering',
] as const;

export const PROJECT_DIAGRAM_KEYS = [
  'neural-engine',
  'uav-trajectory',
  'multi-agent',
  'ecotrack',
  'aqi',
  'fastdrop',
  'custom',
] as const;

export const projectGalleryItemSchema = z.object({
  id: z.string().optional(),
  src: safeAssetPathSchema.refine((v) => v.length > 0, 'Asset URL is required'),
  alt: z.string().trim().min(1, 'Alt text is required').max(240),
  caption: z.string().trim().max(300),
  mediaAssetId: z.string().uuid().nullable().optional(),
  assetType: z.enum(['screenshot', 'diagram', 'document']).default('screenshot'),
  displayOrder: z.number().int().min(0).default(0),
});

export const projectMetricSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(80),
  note: z.string().trim().max(160).optional(),
});

export const metricDefinitionSchema = z.object({
  term: z.string().trim().min(1).max(80),
  definition: z.string().trim().min(1).max(400),
});

export const experimentalResultsSchema = z.object({
  isSynthetic: z.boolean().default(false),
  disclaimer: z.string().trim().max(1000).default(''),
  metrics: z.array(projectMetricSchema).max(16),
  datasetSplits: z
    .object({
      total: z.number().int().nonnegative(),
      train: z.number().int().nonnegative(),
      validation: z.number().int().nonnegative(),
      test: z.number().int().nonnegative(),
      note: z.string().trim().max(400).default(''),
    })
    .optional(),
  confusionMatrix: z
    .object({
      labels: z.array(z.string().trim().min(1).max(32)).min(2).max(16),
      matrix: z.array(z.array(z.number().nonnegative())),
    })
    .optional(),
});

export const projectUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2, 'Project title is required').max(140),
  subtitle: z.string().trim().max(220),
  summary: z.string().trim().min(10, 'Summary is required').max(800),
  category: z.enum(PROJECT_CATEGORIES),
  categories: z.array(z.enum(PROJECT_CATEGORIES)).min(1),
  tags: z.array(z.string().trim().min(1).max(60)).max(24).default([]),
  techStack: z.array(z.string().trim().min(1).max(60)).min(1).max(32),
  featured: z.boolean().default(false),
  publicationStatus: z.enum(['draft', 'published', 'archived']).default('draft'),
  status: z.enum(['Completed', 'In Progress', 'Preliminary']).default('Preliminary'),
  date: z.string().trim().max(60).default('Preliminary'),
  coverImage: safeAssetPathSchema.optional().default(''),
  coverAlt: z.string().trim().max(240).optional().default(''),
  videoUrl: optionalHttpUrlSchema.optional().default(''),
  diagramKey: z.enum(PROJECT_DIAGRAM_KEYS).default('neural-engine'),
  customDiagramUrl: safeAssetPathSchema.optional().default(''),
  highlights: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  problemStatement: z.string().trim().max(6000).default(''),
  objectives: z.array(z.string().trim().min(1).max(500)).max(20).default([]),
  systemArchitecture: z.string().trim().max(6000).default(''),
  methodology: z.string().trim().max(6000).default(''),
  implementationDetails: z.array(z.string().trim().min(1).max(600)).max(24).default([]),
  experimentalResults: experimentalResultsSchema.nullable().optional(),
  metricDefinitions: z.array(metricDefinitionSchema).max(20).optional().default([]),
  datasetInfo: z.string().trim().max(3000).optional().default(''),
  challenges: z.array(z.string().trim().min(1).max(500)).max(16).default([]),
  lessonsLearned: z.array(z.string().trim().min(1).max(500)).max(16).default([]),
  limitations: z.array(z.string().trim().min(1).max(500)).max(16).default([]),
  githubUrl: optionalHttpUrlSchema.optional().default(''),
  liveDemoUrl: optionalHttpUrlSchema.optional().default(''),
  docsUrl: optionalHttpUrlSchema.optional().default(''),
  paperUrl: optionalHttpUrlSchema.optional().default(''),
  gallery: z.array(projectGalleryItemSchema).max(24).default([]),
  order: z.number().int().min(0).max(9999).default(0),
});

export const researchUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(3, 'Research title is required').max(200),
  domain: z.string().trim().min(2).max(160),
  status: z
    .enum([
      'Ongoing Research',
      'Manuscript in Preparation',
      'Preprint',
      'Under Review',
      'Published',
    ])
    .default('Ongoing Research'),
  summary: z.string().trim().min(10).max(2500),
  methodology: z.string().trim().max(5000).default(''),
  datasetInfo: z.string().trim().max(2500).optional().default(''),
  experimentalResultsSummary: z.string().trim().max(4000).optional().default(''),
  concepts: z.array(z.string().trim().min(1).max(80)).max(24).default([]),
  authors: z.array(z.string().trim().min(1).max(120)).max(20).optional().default([]),
  venue: z.string().trim().max(200).optional().default(''),
  doi: z.string().trim().max(120).optional().default(''),
  paperUrl: optionalHttpUrlSchema.optional().default(''),
  paperPdfUrl: safeAssetPathSchema.optional().default(''),
  supportingScreenshots: z.array(projectGalleryItemSchema).max(12).optional().default([]),
  repoUrl: optionalHttpUrlSchema.optional().default(''),
  relatedProjectSlug: z.string().trim().max(100).optional().default(''),
  publicationDate: z.string().trim().max(60).optional().default(''),
  publicationStatus: z.enum(['draft', 'published', 'archived']).default('draft'),
  displayOrder: z.number().int().min(0).default(0),
});

export const disciplineUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  index: z.string().trim().min(1).max(10),
  title: z.string().trim().min(2).max(120),
  icon: z.enum(['ml', 'dl', 'ds', 'genai', 'agentic', 'research']),
  description: z.string().trim().min(5).max(800),
  keywords: z.array(z.string().trim().min(1).max(60)).max(16).default([]),
  relatedProjectIds: z.array(z.string().trim().min(1).max(100)).max(12).optional().default([]),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const skillCategoryUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().default(''),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const skillUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  categoryId: z.string().uuid(),
  slug: slugSchema,
  name: z.string().trim().min(1).max(80),
  keywords: z.array(z.string().trim().min(1).max(60)).max(12).optional().default([]),
  relatedProjectIds: z.array(z.string().trim().min(1).max(100)).max(12).optional().default([]),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const educationUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  qualification: z.string().trim().min(2).max(180),
  institution: z.string().trim().max(180).default(''),
  startDate: z.string().trim().max(40).optional().default(''),
  endDate: z.string().trim().max(40).optional().default(''),
  period: z.string().trim().max(80).default(''),
  performance: z.string().trim().max(80).default(''),
  description: z.string().trim().max(1500).optional().default(''),
  coursework: z.array(z.string().trim().min(1).max(100)).max(24).default([]),
  achievements: z.array(z.string().trim().min(1).max(200)).max(16).default([]),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const experienceUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  role: z.string().trim().min(2).max(140),
  organization: z.string().trim().min(1).max(160),
  startDate: z.string().trim().max(40).optional().default(''),
  endDate: z.string().trim().max(40).optional().default(''),
  isCurrent: z.boolean().optional().default(false),
  location: z.string().trim().max(120).optional().default(''),
  period: z.string().trim().max(80).default(''),
  summary: z.string().trim().min(5).max(1500),
  responsibilities: z.array(z.string().trim().min(1).max(400)).max(16).default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
  supportingLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: z.string().trim().refine(isValidHttpUrl, 'Must be valid http(s) URL'),
      }),
    )
    .max(8)
    .optional()
    .default([]),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const certificationUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  issuer: z.string().trim().min(2).max(140),
  date: z.string().trim().max(60).default(''),
  credentialId: z.string().trim().max(120).optional().default(''),
  credentialUrl: optionalHttpUrlSchema.optional().default(''),
  imageUrl: safeAssetPathSchema.optional().default(''),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const achievementUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(1200),
  date: z.string().trim().max(60).default(''),
  linkUrl: optionalHttpUrlSchema.optional().default(''),
  supportingDocUrl: safeAssetPathSchema.optional().default(''),
  displayOrder: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const featuredGitHubRepoSchema = z.object({
  id: z.string().uuid().optional(),
  repoName: z.string().trim().min(1).max(120),
  customDescription: z.string().trim().max(400).default(''),
  relatedProjectSlug: z.string().trim().max(100).default(''),
  coverImage: safeAssetPathSchema.optional().default(''),
  displayOrder: z.number().int().min(0).default(0),
  featured: z.boolean().default(true),
  visible: z.boolean().default(true),
});

export const siteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  monogram: z.string().trim().min(1).max(6),
  roleIdentity: z.string().trim().min(1).max(80),
  heroHeadline: z.array(z.string().trim().min(1).max(60)).min(1).max(4),
  heroDescription: z.string().trim().min(5).max(500),
  neuralModelSummary: z.string().trim().max(120),
  defaultTheme: z.enum(['dark', 'light']),
  footerText: z.string().trim().max(240),
  seoTitle: z.string().trim().min(3).max(120),
  seoDescription: z.string().trim().min(10).max(320),
  socialPreviewImage: safeAssetPathSchema.optional().default(''),
  availabilityStatus: z.string().trim().max(200),
  contactEnabled: z.boolean(),
  githubUsername: z
    .string()
    .trim()
    .max(39)
    .refine(
      (v) => v === '' || /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(v),
      { message: 'Invalid GitHub username.' },
    ),
  githubProfileUrl: optionalHttpUrlSchema,
  showGitHubSection: z.boolean(),
  showResearchSection: z.boolean(),
  showCertificationsSection: z.boolean(),
  showAchievementsSection: z.boolean(),
  sectionOrder: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
});

export const contactApiSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter at least 2 characters for your name.')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .max(254)
    .email('Please enter a valid email address.'),
  subject: z
    .string()
    .trim()
    .max(160, 'Subject must be 160 characters or fewer.')
    .optional()
    .default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter a message of at least 10 characters.')
    .max(3000, 'Message must be 3,000 characters or fewer.'),
  website: z.string().max(200).optional().default(''), // honeypot field
});
