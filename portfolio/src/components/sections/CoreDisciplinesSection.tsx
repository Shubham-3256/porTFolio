import { DisciplineExplorer } from '@/components/disciplines/DisciplineExplorer';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import { DISCIPLINES_CONTENT } from '@/content/disciplines';
import type { DisciplineItem } from '@/types/portfolio';

import { isActiveDiscipline } from '@/lib/experiments/active';

interface CoreDisciplinesSectionProps {
  disciplines?: readonly DisciplineItem[];
}

export function CoreDisciplinesSection({
  disciplines = DISCIPLINES_CONTENT,
}: CoreDisciplinesSectionProps = {}) {
  const visible = disciplines.filter((item) => item.published !== false && isActiveDiscipline(item.slug || item.id));
  if (visible.length === 0) return null;

  return (
    <Section
      id="skills"
      aria-labelledby="heading-disciplines"
      className="scroll-mt-20 !py-9 md:!py-12"
    >
      <Container>
        <MotionReveal>
          <div className="mb-6 grid grid-cols-1 gap-3 lg:mb-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <SectionHeading
                id="heading-disciplines"
                eyebrow="02 / EXPERTISE"
                title="Intelligence in practice."
              />
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-prose font-body text-sm leading-relaxed text-text-secondary md:text-base">
                Explore my core technical domains through interactive demonstrations.
              </p>
            </div>
          </div>

          <DisciplineExplorer disciplines={visible} />
        </MotionReveal>
      </Container>
    </Section>
  );
}
