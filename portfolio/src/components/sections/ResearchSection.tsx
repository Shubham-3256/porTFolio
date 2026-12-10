import { ResearchExhibit } from '@/components/research';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import { RESEARCH_CONTENT } from '@/content/research';
import { getPublishedResearchEntries } from '@/lib/projects/researchHelpers';
import type { ResearchEntry } from '@/types/portfolio';

interface ResearchSectionProps {
  research?: readonly ResearchEntry[];
  showSection?: boolean;
}

export function ResearchSection({
  research = RESEARCH_CONTENT,
  showSection = true,
}: ResearchSectionProps = {}) {
  const publishedResearch = getPublishedResearchEntries(research, showSection);
  if (publishedResearch.length === 0) return null;

  return (
    <Section id="research" aria-labelledby="heading-research" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <SectionHeading
            id="heading-research"
            eyebrow="06 / RESEARCH & EXPERIMENTS"
            title="Research & Experiments."
            description="Ongoing technical investigations in signal-level perception, acoustic localization, and spatial sequence modeling."
            className="mb-10"
          />

          <ResearchExhibit entries={publishedResearch} />
        </MotionReveal>
      </Container>
    </Section>
  );
}
