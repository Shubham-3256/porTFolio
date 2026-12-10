import { ProjectShowcase } from '@/components/projects/ProjectShowcase';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import type { ProjectItem } from '@/types/portfolio';

interface ProjectsSectionProps {
  projects?: readonly ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps = {}) {
  return (
    <Section id="projects" aria-labelledby="heading-projects" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <SectionHeading
            id="heading-projects"
            eyebrow="05 / SELECTED WORK"
            title="Systems I've built."
            description="Selected machine learning architectures, spatial research investigations, stateful workflows, and engineering systems with interactive previews."
            className="mb-8"
          />

          <ProjectShowcase projects={projects} />
        </MotionReveal>
      </Container>
    </Section>
  );
}
