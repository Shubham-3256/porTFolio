import { JourneyTimeline } from '@/components/journey';
import { EDUCATION_CONTENT } from '@/content/education';
import { getVisibleEducationEntries } from '@/lib/identityAndJourney';
import type { EducationEntry } from '@/types/portfolio';

interface EducationSectionProps {
  entries?: readonly EducationEntry[];
}

export function EducationSection({
  entries = EDUCATION_CONTENT,
}: EducationSectionProps = {}) {
  const visible = getVisibleEducationEntries(entries);
  if (visible.length === 0) return null;

  return (
    <JourneyTimeline
      title="Academic Journey"
      eyebrow="Education"
      track="education"
      education={visible}
    />
  );
}
