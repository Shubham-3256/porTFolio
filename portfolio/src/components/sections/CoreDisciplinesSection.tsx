import { DisciplineExplorer } from '@/components/disciplines/DisciplineExplorer';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import { DISCIPLINES_CONTENT } from '@/content/disciplines';
import type { DisciplineItem } from '@/types/portfolio';

interface CoreDisciplinesSectionProps {
  disciplines?: readonly DisciplineItem[];
}

export function CoreDisciplinesSection({
  disciplines = DISCIPLINES_CONTENT,
}: CoreDisciplinesSectionProps = {}) {
  const visible = disciplines.filter((d) => d.published !== false);
  if (visible.length === 0) return null;

  return (
    <Section id="skills" aria-labelledby="heading-disciplines" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <div className="mb-8 grid grid-cols-1 gap-6 lg:mb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <SectionHeading
                id="heading-disciplines"
                eyebrow="02 / DISCIPLINES"
                title="Areas of exploration."
              />
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-prose font-body text-sm leading-relaxed text-text-secondary md:text-base">
                Interconnected domains spanning statistical modeling, deep
                neural architectures, data engineering, generative systems, and
                spatial signal research. Select a domain below to run its
                corresponding interactive experiment.
              </p>
            </div>
          </div>

          <DisciplineExplorer disciplines={visible} />
        </MotionReveal>
      </Container>
    </Section>
  );
}
