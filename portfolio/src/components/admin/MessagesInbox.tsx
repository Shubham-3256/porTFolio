'use client';

import { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  Mail,
  MailOpen,
  Reply,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui';
import type { ContactMessageRecord } from '@/types/portfolio';
import { AdminStatusBanner } from './ui';

export function MessagesInbox({
  initialMessages,
}: {
  initialMessages: readonly ContactMessageRecord[];
}) {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([
    ...initialMessages,
  ]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>(
    'all',
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const visibleMessages = useMemo(
    () =>
      filter === 'all'
        ? messages
        : messages.filter((m) => m.status === filter),
    [messages, filter],
  );

  const updateStatus = async (
    id: string,
    status: 'unread' | 'read' | 'archived',
  ) => {
    setBanner(null);
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error('Unable to update status.');
      const now = new Date().toISOString();
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                status,
                readAt: status === 'read' ? now : m.readAt,
                archivedAt: status === 'archived' ? now : m.archivedAt,
              }
            : m,
        ),
      );
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Status update failed.',
      });
    }
  };

  const handleDelete = async (id: string) => {
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/messages?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Delete failed.');
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
      setBanner({ kind: 'success', text: 'Contact message permanently deleted.' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        {(['all', 'unread', 'read', 'archived'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-sm border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
              filter === tab
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {visibleMessages.length === 0 ? (
        <div className="rounded-sm border border-border bg-surface p-8 text-center font-mono text-xs text-text-muted">
          No messages in the {filter} view.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-5"
            >
              <div className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        msg.status === 'unread'
                          ? 'border-accent bg-surface-elevated text-accent'
                          : 'border-border text-text-muted'
                      }`}
                    >
                      {msg.status}
                    </span>
                    <span className="font-headline text-base font-semibold text-text-primary">
                      {msg.subject || 'General Inquiry'}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-text-secondary">
                    {msg.senderName} ·{' '}
                    <span className="text-signal">{msg.senderEmail}</span>
                  </p>
                </div>

                <span className="font-mono text-[11px] text-text-muted tabular-nums">
                  {new Date(msg.createdAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {/* Strictly plain-text rendered message body — never executes HTML */}
              <p className="whitespace-pre-wrap break-words font-body text-sm leading-relaxed text-text-secondary">
                {msg.messageBody}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${encodeURIComponent(msg.senderEmail)}?subject=${encodeURIComponent(`Re: ${msg.subject || 'Portfolio Inquiry'}`)}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-accent bg-accent px-3 font-mono text-[11px] text-accent-foreground hover:opacity-90"
                  >
                    <Reply className="h-3 w-3" aria-hidden="true" />
                    <span>Reply</span>
                  </a>

                  {msg.status === 'unread' ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => updateStatus(msg.id, 'read')}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Mark Read</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(msg.id, 'unread')}
                    >
                      <MailOpen className="h-3 w-3" aria-hidden="true" />
                      <span>Mark Unread</span>
                    </Button>
                  )}

                  {msg.status !== 'archived' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(msg.id, 'archived')}
                    >
                      <Archive className="h-3 w-3" aria-hidden="true" />
                      <span>Archive</span>
                    </Button>
                  )}
                </div>

                {confirmDeleteId === msg.id ? (
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => handleDelete(msg.id)}
                    >
                      Confirm Delete
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label="Delete message"
                    onClick={() => setConfirmDeleteId(msg.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border px-2.5 font-mono text-[11px] text-text-muted hover:border-accent hover:text-accent"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted">
        <Mail className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
        <span>
          Messages are stored privately under owner-only RLS policies and rendered
          as inert plain text.
        </span>
      </p>
    </div>
  );
}
