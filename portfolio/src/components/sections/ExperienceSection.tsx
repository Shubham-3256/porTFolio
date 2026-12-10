import { JourneyTimeline } from '@/components/journey';
import { EXPERIENCE_CONTENT } from '@/content/experience';
import { getVisibleExperienceEntries } from '@/lib/identityAndJourney';
import type { ExperienceEntry } from '@/types/portfolio';

interface ExperienceSectionProps {
  entries?: readonly ExperienceEntry[];
}

export function ExperienceSection({
  entries = EXPERIENCE_CONTENT,
}: ExperienceSectionProps = {}) {
  const visible = getVisibleExperienceEntries(entries);
  if (visible.length === 0) return null;

  return (
    <JourneyTimeline
      title="Experience & Internships"
      eyebrow="Applied Practice"
      track="experience"
      experience={visible}
    />
  );
}
