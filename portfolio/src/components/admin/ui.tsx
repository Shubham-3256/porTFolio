'use client';

import { useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';

export const ADMIN_INPUT_CLASS =
  'w-full rounded-sm border border-border bg-bg px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted transition-colors hover:border-border-strong focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export const ADMIN_SELECT_CLASS =
  'w-full rounded-sm border border-border bg-bg px-3 py-2 font-body text-sm text-text-primary transition-colors hover:border-border-strong focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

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
        className="font-body text-sm font-medium text-text-secondary"
      >
        {label}
      </label>
      {children}
      {hint && !error && (
        <span className="font-mono text-[11px] text-text-muted">{hint}</span>
      )}
      {error && (
        <span
          role="alert"
          className="flex items-center gap-1 font-mono text-[11px] text-accent"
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
      ? 'border-signal bg-surface-elevated text-signal'
      : kind === 'error'
        ? 'border-accent bg-surface-elevated text-accent'
        : 'border-border-strong bg-surface-elevated text-text-secondary';

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-center gap-2 rounded-sm border px-3.5 py-2.5 font-mono text-xs',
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
      <span className="font-body text-sm font-medium text-text-secondary">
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
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border text-text-muted transition-colors hover:border-accent hover:text-accent"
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
        <Button type="button" variant="secondary" size="sm" onClick={addEntry}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </Button>
      </div>
      {hint && <span className="font-mono text-[11px] text-text-muted">{hint}</span>}
    </div>
  );
}

export function AdminDeleteButton({ label, onDelete }: { label: string; onDelete: () => Promise<void> }) {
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
    <span className="flex flex-wrap items-center gap-1">
      <Button size="sm" disabled={busy} onClick={remove}>Confirm delete</Button>
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirming(false)}>Cancel</Button>
    </span>
  ) : (
    <Button size="sm" variant="ghost" aria-label={label} onClick={() => setConfirming(true)}>
      <Trash2 size={14} aria-hidden="true" />
    </Button>
  );
}
