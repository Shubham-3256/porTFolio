import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type EditorialVariant =
  | 'display-xl'
  | 'display-lg'
  | 'headline-lg'
  | 'headline-md'
  | 'title-lg';

const VARIANT_CLASSES: Record<EditorialVariant, string> = {
  'display-xl':
    'text-[44px] leading-[0.95] tracking-[-0.035em] lg:text-[120px] lg:leading-[0.9] lg:tracking-[-0.04em] font-medium',
  'display-lg':
    'text-[36px] leading-[1] tracking-[-0.03em] lg:text-[72px] lg:leading-[0.94] lg:tracking-[-0.03em] font-medium',
  'headline-lg':
    'text-[28px] leading-[1.1] tracking-[-0.02em] lg:text-[40px] lg:leading-[1.05] lg:tracking-[-0.02em] font-medium',
  'headline-md':
    'text-[24px] leading-[1.15] tracking-[-0.015em] lg:text-[28px] lg:leading-[1.14] font-medium',
  'title-lg':
    'text-[20px] leading-[1.2] tracking-[-0.01em] lg:text-[22px] lg:leading-[1.18] font-medium',
};

interface EditorialHeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  variant?: EditorialVariant;
  children: ReactNode;
}

export function EditorialHeading({
  as: Tag = 'h2',
  variant = 'headline-lg',
  children,
  className,
  ...props
}: EditorialHeadingProps) {
  return (
    <Tag
      className={cn(
        'font-display text-[var(--vi-ink,#000000)]',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

interface TechnicalIndexProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  accent?: boolean;
}

export function TechnicalIndex({
  children,
  accent = true,
  className,
  ...props
}: TechnicalIndexProps) {
  return (
    <span
      className={cn(
        'font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.07em] tabular-nums sm:text-xs',
        accent
          ? 'text-[var(--vi-accent,#0009F2)]'
          : 'text-[var(--vi-ink-variant,#4A4644)]',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
