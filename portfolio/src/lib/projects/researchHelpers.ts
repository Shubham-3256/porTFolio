import { resolvePublicSupportingAssetUrl } from '@/lib/identityAndJourney';
import type { ProjectGalleryItem, ResearchEntry } from '@/types/portfolio';

export function getPublishedResearchEntries(
  entries: readonly ResearchEntry[],
  showSection = true,
): readonly ResearchEntry[] {
  if (!showSection) return [];
  return [...entries]
    .filter(
      (entry) =>
        entry.published !== false &&
        entry.publicationStatus !== 'draft' &&
        entry.publicationStatus !== 'archived',
    )
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function isAcousticTrajectoryResearch(entry: ResearchEntry): boolean {
  const haystack = `${entry.slug ?? ''} ${entry.title} ${entry.domain} ${entry.concepts.join(' ')}`.toLowerCase();
  return (
    haystack.includes('acoustic') ||
    haystack.includes('trajectory') ||
    haystack.includes('uav') ||
    haystack.includes('tdoa')
  );
}

export function filterPublicResearchScreenshots(
  screenshots?: readonly ProjectGalleryItem[],
): readonly ProjectGalleryItem[] {
  if (!screenshots || screenshots.length === 0) return [];
  return [...screenshots]
    .filter((item) => Boolean(resolvePublicSupportingAssetUrl(item.src)))
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function resolvePublicResearchPdfUrl(url?: string): string {
  return resolvePublicSupportingAssetUrl(url);
}
