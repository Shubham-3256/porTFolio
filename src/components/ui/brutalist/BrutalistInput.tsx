import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const FIELD_CONTROL_BASE =
  'w-full rounded-none border border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface,#EEECE9)] px-4 py-3 text-[15px] text-[var(--vi-ink,#000000)] placeholder:text-[var(--vi-ink-variant,#4A4644)]/70 transition-colors duration-[120ms] focus:border-[var(--vi-accent,#0009F2)] focus:outline-none focus:ring-0 disabled:opacity-50';

interface BrutalistInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const BrutalistInput = forwardRef<HTMLInputElement, BrutalistInputProps>(
  function BrutalistInput({ invalid = false, className, ...props }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          FIELD_CONTROL_BASE,
          invalid && 'border-[var(--vi-error,#BA1A1A)]',
          className,
        )}
        {...props}
      />
    );
  },
);

interface BrutalistTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const BrutalistTextarea = forwardRef<
  HTMLTextAreaElement,
  BrutalistTextareaProps
>(function BrutalistTextarea({ invalid = false, className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        FIELD_CONTROL_BASE,
        invalid && 'border-[var(--vi-error,#BA1A1A)]',
        className,
      )}
      {...props}
    />
  );
});
