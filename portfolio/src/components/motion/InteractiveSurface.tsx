'use client';

import type { ReactNode } from 'react';
import { useLocalPointerHighlight } from '@/hooks/useLocalPointerHighlight';
import { cn } from '@/lib/cn';

interface InteractiveSurfaceProps {
  children: ReactNode;
  className?: string;
  enablePointerHighlight?: boolean;
  lift?: boolean;
}

/**
 * Restrained interactive surface adding consistent tonal border response,
 * subtle hover elevation (<= 2px), and optional desktop fine-pointer highlight.
 */
export function InteractiveSurface({
  children,
  className,
  enablePointerHighlight = true,
  lift = true,
}: InteractiveSurfaceProps) {
  const { elementRef, pointerHandlers } = useLocalPointerHighlight<HTMLDivElement>();

  return (
    <div
      ref={enablePointerHighlight ? elementRef : undefined}
      {...(enablePointerHighlight ? pointerHandlers : {})}
      className={cn(
        'motion-surface-theme',
        enablePointerHighlight && 'scientific-pointer-card',
        lift && 'hover:-translate-y-[2px]',
        className,
      )}
    >
      {children}
    </div>
  );
}
