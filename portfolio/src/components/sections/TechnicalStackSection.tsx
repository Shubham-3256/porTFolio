import { TechnologyEcosystem } from '@/components/technology';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import { PROJECTS_CONTENT } from '@/content/projects';
import { SKILLS_CONTENT } from '@/content/skills';
import { getVisibleSkillGroups } from '@/lib/technologyRelationships';
import type { ProjectItem, SkillGroup } from '@/types/portfolio';

interface TechnicalStackSectionProps {
  skillGroups?: readonly SkillGroup[];
  projects?: readonly ProjectItem[];
}

export function TechnicalStackSection({
  skillGroups = SKILLS_CONTENT,
  projects = PROJECTS_CONTENT,
}: TechnicalStackSectionProps = {}) {
  const visibleGroups = getVisibleSkillGroups(skillGroups);
  if (visibleGroups.length === 0) return null;

  return (
    <Section id="stack" aria-labelledby="heading-stack" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <SectionHeading
            id="heading-stack"
            eyebrow="03 / TECHNICAL STACK"
            title="Tools of intelligence."
            description="Interactive engineering ecosystem linking languages, frameworks, data tooling, and visualization libraries to published system case studies."
            className="mb-8"
          />

          <TechnologyEcosystem
            skillGroups={visibleGroups}
            projects={projects}
          />
        </MotionReveal>
      </Container>
    </Section>
  );
}
