import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-fill text-accent-foreground border border-accent-fill hover:brightness-110 active:brightness-95',
  secondary:
    'bg-surface-elevated text-text-primary border border-border-strong hover:border-accent hover:bg-surface active:bg-bg',
  ghost:
    'bg-transparent text-text-secondary border border-border hover:text-text-primary hover:border-border-strong hover:bg-surface/60',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs',
  md: 'min-h-[42px] px-4 py-2 text-xs',
  lg: 'min-h-[46px] px-5 py-2.5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'group/btn inline-flex items-center justify-center gap-2 rounded-sm font-mono tracking-wide transition-[background-color,border-color,color,transform,filter] duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] enabled:active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:enabled:active:scale-100',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
