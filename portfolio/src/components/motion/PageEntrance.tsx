import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface PageEntranceProps {
  children: ReactNode;
  className?: string;
}

export function PageEntrance({ children, className }: PageEntranceProps) {
  return <div className={cn('page-entrance', className)}>{children}</div>;
}
