import { ACHIEVEMENTS_CONTENT } from '@/content/achievements';
import { CERTIFICATIONS_CONTENT } from '@/content/certifications';
import { DISCIPLINES_CONTENT } from '@/content/disciplines';
import { EDUCATION_CONTENT } from '@/content/education';
import { EXPERIENCE_CONTENT } from '@/content/experience';
import { PROFILE_CONTENT } from '@/content/profile';
import { PROJECTS_CONTENT } from '@/content/projects';
import { RESEARCH_CONTENT } from '@/content/research';
import { SKILLS_CONTENT } from '@/content/skills';
import { GITHUB_CONFIG } from '@/config/github.config';
import { SITE_CONFIG } from '@/config/site.config';
import type {
  AchievementEntry,
  CertificationEntry,
  ContactMessageRecord,
  DisciplineItem,
  EducationEntry,
  ExperienceEntry,
  ExperimentalResultsData,
  FeaturedGitHubRepoRecord,
  MediaAssetRecord,
  MetricDefinitionItem,
  PortfolioDataBundle,
  ProfileContent,
  ProjectCategory,
  ProjectDiagramKey,
  ProjectGalleryItem,
  ProjectItem,
  ResearchEntry,
  SiteSettings,
  SkillGroup,
  SkillItem,
  SocialLink,
} from '@/types/portfolio';

// Database record shape mapped explicitly into typed portfolio entities
type DbRow = Record<string, any>;

export function getDefaultStaticSiteSettings(): SiteSettings {
  return {
    brandName: SITE_CONFIG.brand,
    monogram: SITE_CONFIG.monogram,
    roleIdentity: SITE_CONFIG.roleIdentity,
    heroHeadline: [...SITE_CONFIG.heroHeadline],
    heroDescription: SITE_CONFIG.heroIntro,
    neuralModelSummary: SITE_CONFIG.neuralModelSummary,
    defaultTheme: SITE_CONFIG.defaultTheme,
    footerText: PROFILE_CONTENT.title,
    seoTitle: SITE_CONFIG.title,
    seoDescription: SITE_CONFIG.description,
    socialPreviewImage: '',
    availabilityStatus: PROFILE_CONTENT.availabilityStatus,
    contactEnabled: process.env.NEXT_PUBLIC_CONTACT_BACKEND_ENABLED === 'true',
    githubUsername: PROFILE_CONTENT.githubUsername,
    githubProfileUrl: PROFILE_CONTENT.githubProfileUrl,
    showGitHubSection: true,
    showResearchSection: true,
    showCertificationsSection: true,
    showAchievementsSection: true,
    sectionOrder: [
      'about',
      'disciplines',
      'stack',
      'journey',
      'projects',
      'research',
      'open-source',
      'contact',
    ],
  };
}

export function buildStaticFallbackBundle(): PortfolioDataBundle {
  return {
    source: 'static-fallback',
    settings: getDefaultStaticSiteSettings(),
    profile: {
      ...PROFILE_CONTENT,
      heroHeadline: [...SITE_CONFIG.heroHeadline],
      heroDescription: SITE_CONFIG.heroIntro,
    },
    disciplines: [...DISCIPLINES_CONTENT],
    skillGroups: [...SKILLS_CONTENT],
    education: [...EDUCATION_CONTENT],
    experience: [...EXPERIENCE_CONTENT],
    projects: [...PROJECTS_CONTENT]
      .filter((p) => p.published)
      .sort((a, b) => a.order - b.order),
    research: [...RESEARCH_CONTENT].filter((r) => r.published),
    certifications: [...CERTIFICATIONS_CONTENT],
    achievements: [...ACHIEVEMENTS_CONTENT],
    featuredGitHubRepos: GITHUB_CONFIG.featuredRepositories.map((r, i) => ({
      id: `static-gh-${i}`,
      repoName: r.name,
      customDescription: r.customDescription ?? '',
      relatedProjectSlug: r.relatedProjectSlug ?? '',
      coverImage: r.coverImage ?? '',
      displayOrder: r.displayOrder,
      featured: r.featured,
      visible: true,
    })),
  };
}

export function mapSiteSettingsRow(row: DbRow | null): SiteSettings {
  const defaults = getDefaultStaticSiteSettings();
  if (!row) return defaults;
  return {
    id: row.id,
    brandName: row.brand_name || defaults.brandName,
    monogram: row.monogram || defaults.monogram,
    roleIdentity: row.role_identity || defaults.roleIdentity,
    heroHeadline: Array.isArray(row.hero_headline) && row.hero_headline.length > 0
      ? row.hero_headline
      : defaults.heroHeadline,
    heroDescription: row.hero_description || defaults.heroDescription,
    neuralModelSummary: row.neural_model_summary || defaults.neuralModelSummary,
    defaultTheme: row.default_theme === 'light' ? 'light' : 'dark',
    footerText: row.footer_text ?? defaults.footerText,
    seoTitle: row.seo_title || defaults.seoTitle,
    seoDescription: row.seo_description || defaults.seoDescription,
    socialPreviewImage: row.social_preview_image ?? '',
    availabilityStatus: row.availability_status ?? defaults.availabilityStatus,
    contactEnabled: Boolean(row.contact_enabled),
    githubUsername: row.github_username ?? '',
    githubProfileUrl: row.github_profile_url ?? '',
    showGitHubSection: row.show_github_section ?? true,
    showResearchSection: row.show_research_section ?? true,
    showCertificationsSection: row.show_certifications_section ?? true,
    showAchievementsSection: row.show_achievements_section ?? true,
    sectionOrder:
      Array.isArray(row.section_order) && row.section_order.length > 0
        ? row.section_order
        : defaults.sectionOrder,
    updatedAt: row.updated_at,
  };
}

export function mapSocialLinksRows(rows: readonly DbRow[]): SocialLink[] {
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    label: row.label,
    url: row.url,
    platform: row.platform ?? 'website',
    displayOrder: row.display_order ?? 0,
    published: row.published ?? true,
    isPlaceholder: false,
  }));
}

export function mapProfileRow(
  row: DbRow | null,
  socialLinks: readonly SocialLink[],
): ProfileContent {
  if (!row) {
    return {
      ...PROFILE_CONTENT,
      socialLinks,
    };
  }
  const displayName = row.display_name || 'Visible Intelligence';
  return {
    id: row.id,
    fullName: row.full_name ?? '',
    displayName,
    name: displayName,
    title: row.title ?? '',
    heroHeadline:
      Array.isArray(row.hero_headline) && row.hero_headline.length > 0
        ? row.hero_headline
        : [...SITE_CONFIG.heroHeadline],
    heroDescription: row.hero_description ?? SITE_CONFIG.heroIntro,
    bio: row.bio ?? '',
    extendedBio: row.extended_bio ?? '',
    researchFocus: row.research_focus ?? '',
    qualification: row.qualification ?? '',
    cgpa: row.cgpa ?? '',
    interests: Array.isArray(row.interests) ? row.interests : [],
    portraitUrl: row.portrait_url ?? '',
    location: row.location ?? '',
    email: row.public_email ?? '',
    githubUsername: row.github_username ?? '',
    githubProfileUrl: row.github_profile_url ?? '',
    linkedinUrl: row.linkedin_url ?? '',
    resumePath: row.resume_url ?? '',
    resumeVersion: row.resume_version ?? '',
    resumeLastUpdated: row.resume_last_updated ?? '',
    availabilityStatus: row.availability_status ?? '',
    contactHeadline: row.contact_headline || "Let's build something intelligent.",
    contactSubtext: row.contact_subtext ?? '',
    socialLinks,
    isPlaceholder: false,
    updatedAt: row.updated_at,
  };
}

export function mapDisciplineRow(row: DbRow): DisciplineItem {
  return {
    id: row.id,
    slug: row.slug,
    index: row.index_label ?? '01',
    title: row.title,
    icon: row.icon,
    description: row.description,
    keywords: Array.isArray(row.keywords) ? row.keywords : [],
    relatedProjectIds: Array.isArray(row.related_project_ids)
      ? row.related_project_ids
      : [],
    displayOrder: row.display_order ?? 0,
    published: row.published ?? true,
  };
}

export function mapSkillGroups(
  categories: readonly DbRow[],
  skills: readonly DbRow[],
): SkillGroup[] {
  const byCategory = new Map<string, SkillItem[]>();
  for (const s of skills) {
    const list = byCategory.get(s.category_id) ?? [];
    list.push({
      id: s.id,
      categoryId: s.category_id,
      slug: s.slug,
      name: s.name,
      keywords: Array.isArray(s.keywords) ? s.keywords : [],
      relatedProjectIds: Array.isArray(s.related_project_ids)
        ? s.related_project_ids
        : [],
      displayOrder: s.display_order ?? 0,
      published: s.published ?? true,
    });
    byCategory.set(s.category_id, list);
  }

  return categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    category: c.name,
    description: c.description ?? '',
    displayOrder: c.display_order ?? 0,
    published: c.published ?? true,
    items: (byCategory.get(c.id) ?? []).sort(
      (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
    ),
  }));
}

export function mapEducationRow(row: DbRow): EducationEntry {
  return {
    id: row.id,
    slug: row.slug,
    qualification: row.qualification,
    institution: row.institution ?? '',
    startDate: row.start_date ?? '',
    endDate: row.end_date ?? '',
    period: row.period ?? '',
    performance: row.performance ?? '',
    description: row.description ?? '',
    coursework: Array.isArray(row.coursework) ? row.coursework : [],
    achievements: Array.isArray(row.achievements) ? row.achievements : [],
    displayOrder: row.display_order ?? 0,
    published: row.published ?? true,
  };
}

export function mapExperienceRow(row: DbRow): ExperienceEntry {
  return {
    id: row.id,
    slug: row.slug,
    role: row.role,
    organization: row.organization,
    startDate: row.start_date ?? '',
    endDate: row.end_date ?? '',
    isCurrent: Boolean(row.is_current),
    location: row.location ?? '',
    period: row.period ?? '',
    summary: row.summary ?? '',
    responsibilities: Array.isArray(row.responsibilities)
      ? row.responsibilities
      : [],
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    supportingLinks: Array.isArray(row.supporting_links)
      ? row.supporting_links
      : [],
    displayOrder: row.display_order ?? 0,
    published: row.published ?? true,
  };
}

export function mapCertificationRow(row: DbRow): CertificationEntry {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    issuer: row.issuer,
    date: row.issue_date ?? '',
    credentialId: row.credential_id || undefined,
    credentialUrl: row.credential_url || undefined,
    imageUrl: row.image_url || undefined,
    displayOrder: row.display_order ?? 0,
    published: row.published ?? true,
  };
}

export function mapAchievementRow(row: DbRow): AchievementEntry {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? '',
    date: row.achievement_date ?? '',
    linkUrl: row.link_url || undefined,
    supportingDocUrl: row.supporting_doc_url || undefined,
    displayOrder: row.display_order ?? 0,
    published: row.published ?? true,
  };
}

export function mapProjectRow(
  row: DbRow,
  assets: readonly DbRow[] = [],
): ProjectItem {
  const gallery: ProjectGalleryItem[] = [...assets]
    .filter((a) => a.project_id === row.id)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .map((a) => ({
      id: a.id,
      src: a.url,
      alt: a.alt ?? '',
      caption: a.caption ?? '',
      mediaAssetId: a.media_asset_id ?? null,
      assetType: a.asset_type ?? 'screenshot',
      displayOrder: a.display_order ?? 0,
    }));

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? '',
    summary: row.summary ?? '',
    category: (row.category as ProjectCategory) ?? 'Machine Learning',
    categories: Array.isArray(row.categories)
      ? (row.categories as ProjectCategory[])
      : ['Machine Learning'],
    tags: Array.isArray(row.tags) ? row.tags : [],
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    featured: Boolean(row.featured),
    status: row.development_status ?? 'Preliminary',
    publicationStatus: row.publication_status ?? 'draft',
    date: row.project_date ?? '',
    coverImage: row.cover_image || undefined,
    coverAlt: row.cover_alt || undefined,
    gallery,
    videoUrl: row.video_url || undefined,
    diagramKey: (row.diagram_key as ProjectDiagramKey) ?? 'neural-engine',
    customDiagramUrl: row.custom_diagram_url || undefined,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    problemStatement: row.problem_statement ?? '',
    objectives: Array.isArray(row.objectives) ? row.objectives : [],
    systemArchitecture: row.system_architecture ?? '',
    methodology: row.methodology ?? '',
    implementationDetails: Array.isArray(row.implementation_details)
      ? row.implementation_details
      : [],
    experimentalResults:
      (row.experimental_results as ExperimentalResultsData | null) ?? undefined,
    metricDefinitions: Array.isArray(row.metric_definitions)
      ? (row.metric_definitions as MetricDefinitionItem[])
      : [],
    datasetInfo: row.dataset_info ?? '',
    challenges: Array.isArray(row.challenges) ? row.challenges : [],
    lessonsLearned: Array.isArray(row.lessons_learned)
      ? row.lessons_learned
      : [],
    limitations: Array.isArray(row.limitations) ? row.limitations : [],
    githubUrl: row.github_url || undefined,
    liveDemoUrl: row.live_demo_url || undefined,
    paperUrl: row.paper_url || undefined,
    docsUrl: row.docs_url || undefined,
    order: row.display_order ?? 0,
    published: row.publication_status === 'published',
    updatedAt: row.updated_at,
  };
}

export function mapResearchRow(row: DbRow): ResearchEntry {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.research_status ?? 'Ongoing Research',
    domain: row.research_area ?? '',
    summary: row.summary ?? '',
    methodology: row.methodology ?? '',
    datasetInfo: row.dataset_info || undefined,
    experimentalResultsSummary: row.experimental_results_summary || undefined,
    concepts: Array.isArray(row.concepts) ? row.concepts : [],
    authors: Array.isArray(row.authors) ? row.authors : [],
    relatedProjectSlug: row.related_project_slug || undefined,
    venue: row.publication_venue || undefined,
    doi: row.doi || undefined,
    paperUrl: row.paper_url || undefined,
    paperPdfUrl: row.paper_pdf_url || undefined,
    supportingScreenshots: Array.isArray(row.supporting_screenshots)
      ? row.supporting_screenshots
      : [],
    repoUrl: row.repo_url || undefined,
    publicationDate: row.publication_date || undefined,
    publicationStatus: row.publication_status ?? 'draft',
    displayOrder: row.display_order ?? 0,
    published: row.publication_status === 'published',
    updatedAt: row.updated_at,
  };
}

export function mapMediaAssetRow(row: DbRow): MediaAssetRecord {
  return {
    id: row.id,
    bucket: row.bucket,
    storagePath: row.storage_path,
    publicUrl: row.public_url ?? '',
    fileName: row.file_name,
    mimeType: row.mime_type,
    byteSize: Number(row.byte_size ?? 0),
    category: row.category,
    altText: row.alt_text ?? '',
    caption: row.caption ?? '',
    isPublic: Boolean(row.is_public),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapContactMessageRow(row: DbRow): ContactMessageRecord {
  return {
    id: row.id,
    senderName: row.sender_name,
    senderEmail: row.sender_email,
    subject: row.subject ?? '',
    messageBody: row.message_body,
    status: row.status ?? 'unread',
    createdAt: row.created_at,
    readAt: row.read_at ?? null,
    archivedAt: row.archived_at ?? null,
  };
}

export function mapFeaturedRepoRow(row: DbRow): FeaturedGitHubRepoRecord {
  return {
    id: row.id,
    repoName: row.repo_name,
    customDescription: row.custom_description ?? '',
    relatedProjectSlug: row.related_project_slug ?? '',
    coverImage: row.cover_image ?? '',
    displayOrder: row.display_order ?? 0,
    featured: Boolean(row.featured),
    visible: Boolean(row.visible),
  };
}
