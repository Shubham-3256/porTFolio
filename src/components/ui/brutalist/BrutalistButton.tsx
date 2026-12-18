import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import Link, { type LinkProps } from 'next/link';
import { cn } from '@/lib/cn';

export type BrutalistButtonVariant = 'primary' | 'secondary' | 'icon';

const BUTTON_VARIANTS: Record<BrutalistButtonVariant, string> = {
  primary:
    'bg-[var(--vi-accent-fill,#0009F2)] text-[var(--vi-on-accent,#FFFFFF)] border border-[var(--vi-accent-fill,#0009F2)] px-6 py-3.5 hover:bg-[var(--vi-ink,#000000)] hover:text-[var(--vi-surface,#EEECE9)] hover:border-[var(--vi-ink,#000000)]',
  secondary:
    'bg-transparent text-[var(--vi-ink,#000000)] border border-[var(--vi-ink,#000000)] px-6 py-3.5 hover:bg-[var(--vi-ink,#000000)] hover:text-[var(--vi-surface,#EEECE9)]',
  icon:
    'w-10 h-10 bg-[var(--vi-surface,#EEECE9)] text-[var(--vi-ink,#000000)] border border-[var(--vi-outline-variant,#BEB9BC)] hover:border-[var(--vi-accent,#0009F2)] hover:text-[var(--vi-accent,#0009F2)]',
};

const BUTTON_BASE =
  'vi-arrow-link inline-flex items-center justify-center gap-2 rounded-none font-mono text-xs font-medium uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-[120ms] ease-[cubic-bezier(0.2,0,0,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)] disabled:pointer-events-none disabled:opacity-45';

interface BrutalistButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BrutalistButtonVariant;
  children: ReactNode;
}

export function BrutalistButton({
  variant = 'primary',
  type = 'button',
  children,
  className,
  ...props
}: BrutalistButtonProps) {
  return (
    <button
      type={type}
      className={cn(BUTTON_BASE, BUTTON_VARIANTS[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

interface DirectionalLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>,
    Pick<LinkProps, 'href'> {
  variant?: 'inline' | 'primary' | 'secondary';
  external?: boolean;
  showArrow?: boolean;
  children: ReactNode;
}

export function DirectionalLink({
  href,
  variant = 'inline',
  external = false,
  showArrow = true,
  children,
  className,
  ...props
}: DirectionalLinkProps) {
  const variantClass =
    variant === 'inline'
      ? 'vi-arrow-link inline-flex items-center gap-1.5 rounded-none font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-ink,#000000)] hover:text-[var(--vi-accent,#0009F2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)]'
      : cn(BUTTON_BASE, BUTTON_VARIANTS[variant]);

  const content = (
    <>
      <span>{children}</span>
      {showArrow && (
        <span className="vi-arrow-glyph" aria-hidden="true">
          ↗
        </span>
      )}
    </>
  );

  if (external || typeof href === 'string' && /^https?:\/\//i.test(href)) {
    return (
      <a
        href={typeof href === 'string' ? href : '#'}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(variantClass, className)}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={cn(variantClass, className)} {...props}>
      {content}
    </Link>
  );
}
