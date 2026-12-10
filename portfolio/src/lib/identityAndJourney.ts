import {
  isSafeHttpOrLocalAssetPath,
  isValidHttpUrl,
} from '@/lib/validation/contact';
import type {
  AchievementEntry,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  ProfileContent,
} from '@/types/portfolio';

export interface EngineeringPhilosophyStage {
  readonly index: string;
  readonly key: 'understand' | 'experiment' | 'engineer';
  readonly label: string;
  readonly cue: string;
}

export const ENGINEERING_PHILOSOPHY_STAGES: readonly EngineeringPhilosophyStage[] = [
  {
    index: '01',
    key: 'understand',
    label: 'Understand',
    cue: 'Frame the data structure, constraints, and mathematical assumptions first.',
  },
  {
    index: '02',
    key: 'experiment',
    label: 'Experiment',
    cue: 'Run controlled baselines, ablations, and quantitative error analysis.',
  },
  {
    index: '03',
    key: 'engineer',
    label: 'Engineer',
    cue: 'Ship reproducible pipelines, typed interfaces, and observable systems.',
  },
];

/**
 * Derives 1-2 character monogram purely from configured identity fields.
 * Returns empty string when no public name/displayName is configured.
 */
export function deriveProfileMonogram(
  profile: Pick<ProfileContent, 'fullName' | 'displayName' | 'name'>,
): string {
  const source = (
    profile.fullName ||
    profile.displayName ||
    profile.name ||
    ''
  ).trim();
  if (!source) return '';

  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase();
  }
  return words[0].slice(0, 2).toUpperCase();
}

export function resolveConfiguredPortraitUrl(portraitUrl?: string): string {
  const trimmed = (portraitUrl ?? '').trim();
  if (!trimmed) return '';
  return isSafeHttpOrLocalAssetPath(trimmed) ? trimmed : '';
}

export function resolveOwnerHeadingName(
  profile: Pick<ProfileContent, 'fullName' | 'displayName' | 'name'>,
): string {
  return (
    profile.fullName?.trim() ||
    profile.displayName?.trim() ||
    profile.name?.trim() ||
    ''
  );
}

export function formatPeriodLabel(input: {
  readonly period?: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly isCurrent?: boolean;
}): string {
  const explicit = (input.period ?? '').trim();
  if (explicit) return explicit;

  const start = (input.startDate ?? '').trim();
  const end = input.isCurrent ? 'Present' : (input.endDate ?? '').trim();
  return [start, end].filter(Boolean).join(' – ');
}

export type ExperienceCategoryLabel =
  | 'Internship'
  | 'Research Role'
  | 'Experience';

export function classifyExperienceCategory(
  entry: Pick<ExperienceEntry, 'role'>,
): ExperienceCategoryLabel {
  const role = (entry.role ?? '').trim();
  if (/\bintern(?:ship)?\b/i.test(role)) return 'Internship';
  if (/\bresearch(?:er)?\b/i.test(role)) return 'Research Role';
  return 'Experience';
}

export function getVisibleEducationEntries(
  entries: readonly EducationEntry[],
): readonly EducationEntry[] {
  return [...entries]
    .filter((e) => e.published !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function getVisibleExperienceEntries(
  entries: readonly ExperienceEntry[],
): readonly ExperienceEntry[] {
  return [...entries]
    .filter((e) => e.published !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function getVisibleCertifications(
  entries: readonly CertificationEntry[],
  showCertifications: boolean,
): readonly CertificationEntry[] {
  if (!showCertifications) return [];
  return [...entries]
    .filter((c) => c.published !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function getVisibleAchievements(
  entries: readonly AchievementEntry[],
  showAchievements: boolean,
): readonly AchievementEntry[] {
  if (!showAchievements) return [];
  return [...entries]
    .filter((a) => a.published !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

/**
 * Ensures supporting asset URLs never point to private Supabase Storage paths
 * or unsafe URI schemes. Only public buckets, root-relative public paths, or
 * valid http(s) URLs are surfaced publicly.
 */
export function resolvePublicSupportingAssetUrl(url?: string): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('/portfolio-private/') || trimmed.startsWith('portfolio-private/')) {
    return '';
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return isValidHttpUrl(trimmed) ? trimmed : '';
}
