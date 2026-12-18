import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type SurfaceLevel = 'base' | 'low' | 'container' | 'high';

const SURFACE_CLASSES: Record<SurfaceLevel, string> = {
  base: 'bg-[var(--vi-surface,#EEECE9)]',
  low: 'bg-[var(--vi-surface-low,#E6E3DF)]',
  container: 'bg-[var(--vi-surface-container,#DCD8D4)]',
  high: 'bg-[var(--vi-surface-high,#BEB9BC)]',
};

interface SurfacePlaneProps extends HTMLAttributes<HTMLDivElement> {
  level?: SurfaceLevel;
  bordered?: boolean;
  children: ReactNode;
}

export function SurfacePlane({
  level = 'base',
  bordered = true,
  children,
  className,
  ...props
}: SurfacePlaneProps) {
  return (
    <div
      className={cn(
        'rounded-none text-[var(--vi-ink,#000000)]',
        SURFACE_CLASSES[level],
        bordered && 'border border-[var(--vi-outline-variant,#BEB9BC)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
