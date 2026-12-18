import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface HairlineDividerProps extends HTMLAttributes<HTMLHRElement> {
  animated?: boolean;
}

export function HairlineDivider({
  animated = false,
  className,
  ...props
}: HairlineDividerProps) {
  return (
    <hr
      data-reveal={animated ? 'line' : undefined}
      className={cn(
        'm-0 h-0 w-full border-0 border-t border-[var(--vi-outline-variant,#BEB9BC)]',
        className,
      )}
      {...props}
    />
  );
}
