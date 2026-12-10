export type PublicationStatus = 'draft' | 'published' | 'archived';

export interface SocialLink {
  readonly id?: string;
  readonly slug?: string;
  readonly label: string;
  readonly url: string;
  readonly platform?: string;
  readonly displayOrder?: number;
  readonly published?: boolean;
  readonly isPlaceholder: boolean;
}

export interface ProfileContent {
  readonly id?: string;
  readonly fullName: string;
  readonly displayName: string;
  readonly name: string;
  readonly title: string;
  readonly heroHeadline?: readonly string[];
  readonly heroDescription?: string;
  readonly bio: string;
  readonly extendedBio: string;
  readonly researchFocus: string;
  readonly qualification: string;
  readonly cgpa: string;
  readonly interests: readonly string[];
  readonly portraitUrl: string;
  readonly location: string;
  readonly email: string;
  readonly githubUsername: string;
  readonly githubProfileUrl: string;
  readonly linkedinUrl: string;
  readonly resumePath: string;
  readonly resumeVersion: string;
  readonly resumeLastUpdated: string;
  readonly availabilityStatus: string;
  readonly contactHeadline: string;
  readonly contactSubtext: string;
  readonly socialLinks: readonly SocialLink[];
  readonly isPlaceholder: boolean;
  readonly updatedAt?: string;
}

export interface AdminProfilePrivate {
  readonly privateNotes: string;
  readonly notificationEmail: string;
}

export type DisciplineIconKey =
  | 'ml'
  | 'dl'
  | 'ds'
  | 'genai'
  | 'agentic'
  | 'research';

export interface DisciplineItem {
  readonly index: string;
  readonly id: string;
  readonly slug?: string;
  readonly title: string;
  readonly icon: DisciplineIconKey;
  readonly description: string;
  readonly keywords: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly displayOrder?: number;
  readonly published?: boolean;
}

export interface SkillItem {
  readonly id?: string;
  readonly categoryId?: string;
  readonly slug?: string;
  readonly name: string;
  readonly keywords?: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly displayOrder?: number;
  readonly published?: boolean;
}

export interface SkillGroup {
  readonly id: string;
  readonly slug?: string;
  readonly category: string;
  readonly description?: string;
  readonly displayOrder?: number;
  readonly published?: boolean;
  readonly items: readonly SkillItem[];
}

export interface EducationEntry {
  readonly id: string;
  readonly slug?: string;
  readonly qualification: string;
  readonly institution: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly period: string;
  readonly performance: string;
  readonly description?: string;
  readonly coursework: readonly string[];
  readonly achievements: readonly string[];
  readonly displayOrder?: number;
  readonly published?: boolean;
}

export interface SupportingLink {
  readonly label: string;
  readonly url: string;
}

export interface ExperienceEntry {
  readonly id: string;
  readonly slug?: string;
  readonly role: string;
  readonly organization: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly isCurrent?: boolean;
  readonly location?: string;
  readonly period: string;
  readonly summary: string;
  readonly responsibilities: readonly string[];
  readonly technologies?: readonly string[];
  readonly supportingLinks?: readonly SupportingLink[];
  readonly displayOrder?: number;
  readonly published?: boolean;
}

export interface CertificationEntry {
  readonly id: string;
  readonly slug?: string;
  readonly title: string;
  readonly issuer: string;
  readonly date: string;
  readonly credentialId?: string;
  readonly credentialUrl?: string;
  readonly imageUrl?: string;
  readonly displayOrder?: number;
  readonly published?: boolean;
}

export interface AchievementEntry {
  readonly id: string;
  readonly slug?: string;
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly linkUrl?: string;
  readonly supportingDocUrl?: string;
  readonly displayOrder?: number;
  readonly published?: boolean;
}

export type ProjectCategory =
  | 'Machine Learning'
  | 'Deep Learning'
  | 'Data Science'
  | 'Generative AI'
  | 'Agentic AI'
  | 'Research'
  | 'Software Engineering';

export type ProjectDiagramKey =
  | 'neural-engine'
  | 'uav-trajectory'
  | 'multi-agent'
  | 'ecotrack'
  | 'aqi'
  | 'fastdrop'
  | 'custom';

export interface ProjectGalleryItem {
  readonly id?: string;
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly mediaAssetId?: string | null;
  readonly assetType?: 'screenshot' | 'diagram' | 'document';
  readonly displayOrder?: number;
}

export interface ProjectMetricItem {
  readonly label: string;
  readonly value: string;
  readonly note?: string;
}

export interface MetricDefinitionItem {
  readonly term: string;
  readonly definition: string;
}

export interface DatasetSplitSummary {
  readonly total: number;
  readonly train: number;
  readonly validation: number;
  readonly test: number;
  readonly note: string;
}

export interface ExperimentalResultsData {
  readonly isSynthetic: boolean;
  readonly disclaimer: string;
  readonly metrics: readonly ProjectMetricItem[];
  readonly datasetSplits?: DatasetSplitSummary;
  readonly confusionMatrix?: {
    readonly labels: readonly string[];
    readonly matrix: readonly (readonly number[])[];
  };
}

export interface ProjectItem {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly summary: string;
  readonly category: ProjectCategory;
  readonly categories: readonly ProjectCategory[];
  readonly tags?: readonly string[];
  readonly techStack: readonly string[];
  readonly featured: boolean;
  readonly status: 'Completed' | 'In Progress' | 'Preliminary';
  readonly publicationStatus?: PublicationStatus;
  readonly date: string;
  readonly coverImage?: string;
  readonly coverAlt?: string;
  readonly gallery: readonly ProjectGalleryItem[];
  readonly videoUrl?: string;
  readonly diagramKey: ProjectDiagramKey;
  readonly customDiagramUrl?: string;
  readonly highlights: readonly string[];
  readonly problemStatement: string;
  readonly objectives: readonly string[];
  readonly systemArchitecture: string;
  readonly methodology: string;
  readonly implementationDetails: readonly string[];
  readonly experimentalResults?: ExperimentalResultsData;
  readonly metricDefinitions?: readonly MetricDefinitionItem[];
  readonly datasetInfo?: string;
  readonly challenges: readonly string[];
  readonly lessonsLearned: readonly string[];
  readonly limitations: readonly string[];
  readonly githubUrl?: string;
  readonly liveDemoUrl?: string;
  readonly paperUrl?: string;
  readonly docsUrl?: string;
  readonly order: number;
  readonly published: boolean;
  readonly updatedAt?: string;
}

export type ResearchStatus =
  | 'Ongoing Research'
  | 'Manuscript in Preparation'
  | 'Preprint'
  | 'Under Review'
  | 'Published';

export interface ResearchEntry {
  readonly id: string;
  readonly slug?: string;
  readonly title: string;
  readonly status: string;
  readonly domain: string;
  readonly summary: string;
  readonly methodology: string;
  readonly datasetInfo?: string;
  readonly experimentalResultsSummary?: string;
  readonly concepts: readonly string[];
  readonly authors?: readonly string[];
  readonly relatedProjectSlug?: string;
  readonly venue?: string;
  readonly doi?: string;
  readonly paperUrl?: string;
  readonly paperPdfUrl?: string;
  readonly supportingScreenshots?: readonly ProjectGalleryItem[];
  readonly repoUrl?: string;
  readonly publicationDate?: string;
  readonly publicationStatus?: PublicationStatus;
  readonly displayOrder?: number;
  readonly published: boolean;
  readonly updatedAt?: string;
}

export interface SiteSettings {
  readonly id?: string;
  readonly brandName: string;
  readonly monogram: string;
  readonly roleIdentity: string;
  readonly heroHeadline: readonly string[];
  readonly heroDescription: string;
  readonly neuralModelSummary: string;
  readonly defaultTheme: 'dark' | 'light';
  readonly footerText: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly socialPreviewImage: string;
  readonly availabilityStatus: string;
  readonly contactEnabled: boolean;
  readonly githubUsername: string;
  readonly githubProfileUrl: string;
  readonly showGitHubSection: boolean;
  readonly showResearchSection: boolean;
  readonly showCertificationsSection: boolean;
  readonly showAchievementsSection: boolean;
  readonly sectionOrder: readonly string[];
  readonly updatedAt?: string;
}

export type MediaCategory =
  | 'project-screenshot'
  | 'portrait'
  | 'architecture-diagram'
  | 'certificate'
  | 'research-pdf'
  | 'resume-pdf'
  | 'other';

export interface MediaAssetRecord {
  readonly id: string;
  readonly bucket: 'portfolio-public' | 'portfolio-private';
  readonly storagePath: string;
  readonly publicUrl: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly byteSize: number;
  readonly category: MediaCategory;
  readonly altText: string;
  readonly caption: string;
  readonly isPublic: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContactMessageRecord {
  readonly id: string;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly subject: string;
  readonly messageBody: string;
  readonly status: 'unread' | 'read' | 'archived';
  readonly createdAt: string;
  readonly readAt: string | null;
  readonly archivedAt: string | null;
}

export interface FeaturedGitHubRepoRecord {
  readonly id: string;
  readonly repoName: string;
  readonly customDescription: string;
  readonly relatedProjectSlug: string;
  readonly coverImage: string;
  readonly displayOrder: number;
  readonly featured: boolean;
  readonly visible: boolean;
}

export interface PortfolioDataBundle {
  readonly source: 'supabase' | 'static-fallback';
  readonly settings: SiteSettings;
  readonly profile: ProfileContent;
  readonly disciplines: readonly DisciplineItem[];
  readonly skillGroups: readonly SkillGroup[];
  readonly education: readonly EducationEntry[];
  readonly experience: readonly ExperienceEntry[];
  readonly projects: readonly ProjectItem[];
  readonly research: readonly ResearchEntry[];
  readonly certifications: readonly CertificationEntry[];
  readonly achievements: readonly AchievementEntry[];
  readonly featuredGitHubRepos: readonly FeaturedGitHubRepoRecord[];
}

export interface AdminOverviewSummary {
  readonly publishedProjects: number;
  readonly draftProjects: number;
  readonly researchEntries: number;
  readonly totalSkills: number;
  readonly unreadMessages: number;
  readonly recentlyUpdated: readonly {
    id: string;
    type: 'project' | 'research' | 'profile';
    title: string;
    updatedAt: string;
    href: string;
  }[];
  readonly recentMedia: readonly MediaAssetRecord[];
  readonly supabaseConfigured: boolean;
  readonly serviceRoleConfigured: boolean;
  readonly contactBackendActive: boolean;
  readonly githubConfigured: boolean;
}
