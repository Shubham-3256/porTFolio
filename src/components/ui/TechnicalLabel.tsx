import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type LabelTone = 'default' | 'accent' | 'signal' | 'violet';

interface TechnicalLabelProps {
  children: ReactNode;
  tone?: LabelTone;
  className?: string;
}

const TONE_CLASSES: Record<LabelTone, string> = {
  default: 'text-text-muted',
  accent: 'text-accent',
  signal: 'text-signal',
  violet: 'text-violet',
};

export function TechnicalLabel({
  children,
  tone = 'default',
  className,
}: TechnicalLabelProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em]',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
