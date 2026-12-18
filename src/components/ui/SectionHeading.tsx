import { MotionGroupItem } from '@/components/motion';
import { cn } from '@/lib/cn';
import { TechnicalLabel } from './TechnicalLabel';

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {eyebrow && (
        <MotionGroupItem index={0}>
          <TechnicalLabel tone="signal">{eyebrow}</TechnicalLabel>
        </MotionGroupItem>
      )}
      <MotionGroupItem index={1}>
        <h2
          id={id}
          className="font-headline text-2xl font-semibold tracking-tight text-text-primary md:text-3xl"
        >
          {title}
        </h2>
      </MotionGroupItem>
      {description && (
        <MotionGroupItem index={2}>
          <p className="max-w-prose font-body text-sm leading-relaxed text-text-secondary md:text-base">
            {description}
          </p>
        </MotionGroupItem>
      )}
    </div>
  );
}
