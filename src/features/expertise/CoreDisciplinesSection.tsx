import { GridLineDraw } from '@/components/motion';
import { StructuralContainer } from '@/components/ui/brutalist';
import { DISCIPLINES_CONTENT } from '@/content/disciplines';
import { isActiveDiscipline } from '@/lib/experiments/active';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExplorer } from './DisciplineExplorer';

interface CoreDisciplinesSectionProps {
  disciplines?: readonly DisciplineItem[];
}

export function CoreDisciplinesSection({
  disciplines = DISCIPLINES_CONTENT,
}: CoreDisciplinesSectionProps = {}) {
  const visible = disciplines.filter(
    (item) =>
      item.published !== false && isActiveDiscipline(item.slug || item.id),
  );
  if (visible.length === 0) return null;

  return (
    <section
      id="skills"
      aria-labelledby="heading-disciplines"
      className="scroll-mt-20 border-b border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] transition-colors duration-[300ms]"
    >
      <StructuralContainer className="py-12 sm:py-16">
        <DisciplineExplorer disciplines={visible} />
      </StructuralContainer>
      <GridLineDraw />
    </section>
  );
}
