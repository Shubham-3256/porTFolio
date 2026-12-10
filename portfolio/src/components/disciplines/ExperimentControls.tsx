'use client';

import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';

interface ExperimentControlButtonProps {
  onClick: () => void;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  ariaLabel?: string;
  ariaPressed?: boolean;
  className?: string;
}

const BUTTON_VARIANTS = {
  primary:
    'border-accent-fill bg-accent-fill text-accent-foreground hover:brightness-110 active:scale-[0.985]',
  secondary:
    'border-border-strong bg-surface text-text-primary hover:border-accent hover:text-accent',
  ghost:
    'border-border bg-transparent text-text-secondary hover:border-border-strong hover:text-text-primary',
} as const;

export function ExperimentControlButton({
  onClick,
  children,
  variant = 'secondary',
  disabled = false,
  ariaLabel,
  ariaPressed,
  className,
}: ExperimentControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      className={cn(
        'inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-[background-color,border-color,color,transform,filter] duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none sm:min-h-[34px]',
        BUTTON_VARIANTS[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

interface ExperimentSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueDisplay: string;
  onChange: (value: number) => void;
}

export function ExperimentSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  valueDisplay,
  onChange,
}: ExperimentSliderProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <label htmlFor={id} className="text-text-secondary">
          {label}
        </label>
        <span className="tabular-nums text-text-primary">{valueDisplay}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-2 w-full cursor-pointer accent-accent rounded-sm bg-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
    </div>
  );
}

interface ExperimentResetButtonProps {
  onReset: () => void;
  label?: string;
}

export function ExperimentResetButton({
  onReset,
  label = 'Reset',
}: ExperimentResetButtonProps) {
  return (
    <ExperimentControlButton onClick={onReset} variant="ghost">
      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </ExperimentControlButton>
  );
}
