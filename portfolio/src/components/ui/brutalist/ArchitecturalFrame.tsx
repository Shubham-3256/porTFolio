import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ArchitecturalFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  bordered?: boolean;
  animated?: boolean;
}

export function ArchitecturalFrame({
  children,
  bordered = true,
  animated = false,
  className,
  ...props
}: ArchitecturalFrameProps) {
  return (
    <div
      data-reveal={animated ? 'img' : undefined}
      className={cn(
        'relative overflow-hidden rounded-none bg-[var(--vi-surface-low,#E6E3DF)]',
        bordered && 'border border-[var(--vi-outline-variant,#BEB9BC)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
