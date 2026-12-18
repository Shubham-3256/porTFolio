import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface StructuralContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function StructuralContainer({
  children,
  className,
  ...props
}: StructuralContainerProps) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1440px] px-4 sm:px-6', className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface StructuralGridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  gap?: 'sm' | 'md' | 'lg';
}

const GAP_CLASSES: Record<NonNullable<StructuralGridProps['gap']>, string> = {
  sm: 'gap-2 sm:gap-4',
  md: 'gap-4 sm:gap-6',
  lg: 'gap-6 sm:gap-8',
};

export function StructuralGrid({
  children,
  gap = 'md',
  className,
  ...props
}: StructuralGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12',
        GAP_CLASSES[gap],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
