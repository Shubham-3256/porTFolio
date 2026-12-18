'use client';

import { useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { BrutalistButton } from '@/components/ui/brutalist';
import { cn } from '@/lib/cn';

export const ADMIN_INPUT_CLASS =
  'w-full rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] px-3 py-2 font-body text-sm text-[var(--vi-ink,var(--color-text-primary))] placeholder:text-[var(--vi-ink-variant,var(--color-text-muted))]/70 transition-colors duration-[120ms] hover:border-[var(--vi-ink,var(--color-border-strong))] focus:border-[var(--vi-accent,#0009F2)] focus:outline-none focus:ring-0';

export const ADMIN_SELECT_CLASS =
  'w-full rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] px-3 py-2 font-body text-sm text-[var(--vi-ink,var(--color-text-primary))] transition-colors duration-[120ms] hover:border-[var(--vi-ink,var(--color-border-strong))] focus:border-[var(--vi-accent,#0009F2)] focus:outline-none focus:ring-0';

export function AdminField({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--vi-ink-variant,var(--color-text-secondary))]"
      >
        {label}
      </label>
      {children}
      {hint && !error && (
        <span className="font-mono text-[11px] text-[var(--vi-ink-variant,var(--color-text-muted))]">
          {hint}
        </span>
      )}
      {error && (
        <span
          role="alert"
          className="flex items-center gap-1 font-mono text-[11px] text-[var(--vi-error,#BA1A1A)]"
        >
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export function AdminStatusBanner({
  kind,
  message,
}: {
  kind: 'success' | 'error' | 'info';
  message: string;
}) {
  if (!message) return null;
  const styles =
    kind === 'success'
      ? 'border-[var(--vi-accent,#0009F2)] bg-[var(--vi-surface-low,var(--color-surface-elevated))] text-[var(--vi-accent,#0009F2)]'
      : kind === 'error'
        ? 'border-[var(--vi-error,#BA1A1A)] bg-[var(--vi-surface-low,var(--color-surface-elevated))] text-[var(--vi-error,#BA1A1A)]'
        : 'border-[var(--vi-outline-variant,var(--color-border-strong))] bg-[var(--vi-surface-low,var(--color-surface-elevated))] text-[var(--vi-ink-variant,var(--color-text-secondary))]';

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-center gap-2 rounded-none border px-3.5 py-2.5 font-mono text-xs',
        styles,
      )}
    >
      {kind === 'success' ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}

export function StringListInput({
  label,
  values,
  onChange,
  placeholder = 'Add entry...',
  hint,
  multiline = false,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
}) {
  const [draft, setDraft] = useState('');

  const addEntry = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...values, trimmed]);
    setDraft('');
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--vi-ink-variant,var(--color-text-secondary))]">
        {label}
      </span>

      {values.length > 0 && (
        <ul className="flex flex-col gap-2">
          {values.map((item, idx) => (
            <li key={idx} className="flex gap-2">
              {multiline ? (
                <textarea
                  aria-label={`${label} ${idx + 1}`}
                  rows={2}
                  value={item}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = e.target.value;
                    onChange(copy);
                  }}
                  className={cn(ADMIN_INPUT_CLASS, 'flex-1 resize-y text-xs')}
                />
              ) : (
                <input
                  type="text"
                  aria-label={`${label} ${idx + 1}`}
                  value={item}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = e.target.value;
                    onChange(copy);
                  }}
                  className={cn(ADMIN_INPUT_CLASS, 'flex-1 text-xs')}
                />
              )}
              <button
                type="button"
                aria-label={`Remove item ${idx + 1}`}
                onClick={() => onChange(values.filter((_, i) => i !== idx))}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-[var(--vi-outline-variant,var(--color-border))] text-[var(--vi-ink-variant,var(--color-text-muted))] transition-colors hover:border-[var(--vi-error,#BA1A1A)] hover:text-[var(--vi-error,#BA1A1A)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          aria-label={`Add ${label.toLowerCase()}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addEntry();
            }
          }}
          placeholder={placeholder}
          className={cn(ADMIN_INPUT_CLASS, 'flex-1 text-xs')}
        />
        <BrutalistButton type="button" variant="secondary" onClick={addEntry} className="px-3.5 py-2">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </BrutalistButton>
      </div>
      {hint && (
        <span className="font-mono text-[11px] text-[var(--vi-ink-variant,var(--color-text-muted))]">
          {hint}
        </span>
      )}
    </div>
  );
}

export function AdminDeleteButton({
  label,
  onDelete,
}: {
  label: string;
  onDelete: () => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await onDelete();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return confirming ? (
    <span className="flex flex-wrap items-center gap-1.5">
      <BrutalistButton
        type="button"
        variant="primary"
        disabled={busy}
        onClick={remove}
        className="px-3 py-1.5 text-[11px]"
      >
        Confirm delete
      </BrutalistButton>
      <BrutalistButton
        type="button"
        variant="secondary"
        disabled={busy}
        onClick={() => setConfirming(false)}
        className="px-3 py-1.5 text-[11px]"
      >
        Cancel
      </BrutalistButton>
    </span>
  ) : (
    <button
      type="button"
      aria-label={label}
      onClick={() => setConfirming(true)}
      className="inline-flex h-8 w-8 items-center justify-center rounded-none border border-[var(--vi-outline-variant,var(--color-border))] text-[var(--vi-ink-variant,var(--color-text-muted))] transition-colors hover:border-[var(--vi-error,#BA1A1A)] hover:text-[var(--vi-error,#BA1A1A)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)]"
    >
      <Trash2 size={14} aria-hidden="true" />
    </button>
  );
}
