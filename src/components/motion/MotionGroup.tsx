'use client';

import type { ReactNode } from 'react';
import { getStaggerDelaySeconds, MOTION_DISTANCES } from '@/config/motion.config';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';

interface MotionGroupProps {
  children: ReactNode;
  className?: string;
}

export function MotionGroup({ children, className }: MotionGroupProps) {
  return <div className={className}>{children}</div>;
}

interface MotionGroupItemProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

export function MotionGroupItem({
  children,
  index = 0,
  className,
}: MotionGroupItemProps) {
  const reducedMotion = useMotionPreference();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      className={cn('motion-panel-settle', className)}
      style={{
        animationDelay: `${Math.round(getStaggerDelaySeconds(index) * 1000)}ms`,
        ['--motion-item-offset' as string]: `${MOTION_DISTANCES.subtleY}px`,
      }}
    >
      {children}
    </div>
  );
}
