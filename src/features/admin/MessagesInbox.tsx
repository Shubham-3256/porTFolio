'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import type { ContactMessageRecord } from '@/types/portfolio';
import { adminRequest } from './request';
import { AdminStatusBanner } from './ui';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeStyle: 'short',
});

export function MessagesInbox({ initialMessages }: { initialMessages: readonly ContactMessageRecord[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();
  const visible = unreadOnly ? messages.filter((message) => message.status === 'unread') : messages;

  async function changeMessage(id: string, status?: 'read' | 'unread') {
    setBusy(true);
    setBanner(undefined);
    try {
      if (status) {
        await adminRequest('/api/admin/messages', {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }),
        });
        setMessages((list) => list.map((message) => message.id === id ? { ...message, status } : message));
        setBanner({ kind: 'success', message: status === 'read' ? 'Marked as read.' : 'Marked as unread.' });
      } else {
        await adminRequest(`/api/admin/messages?id=${id}`, { method: 'DELETE' });
        setMessages((list) => list.filter((message) => message.id !== id));
        setConfirmDelete(undefined);
        setBanner({ kind: 'success', message: 'Message deleted.' });
      }
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not update the message.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button size="sm" variant={unreadOnly ? 'ghost' : 'secondary'} aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>All messages</Button>
        <Button size="sm" variant={unreadOnly ? 'secondary' : 'ghost'} aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>Unread</Button>
      </div>
      {banner && <AdminStatusBanner {...banner} />}
      {visible.length === 0 ? <p className="text-sm text-text-muted">{unreadOnly ? 'No unread messages.' : 'No messages yet.'}</p> : (
        <ul className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))]">
          {visible.map((message) => (
            <li key={message.id}>
              <details className="py-2.5">
                <summary className="cursor-pointer rounded-none text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--vi-accent,#0009F2)]">
                  <span className="break-words font-semibold">{message.subject || 'General inquiry'}</span>
                  <span className="ml-2 text-xs text-text-muted">{message.status === 'unread' ? 'Unread' : message.status === 'archived' ? 'Archived' : 'Read'}</span>
                  <span className="mt-0.5 block break-words pl-4 text-xs text-text-secondary">
                    {message.senderName} · <time dateTime={message.createdAt}>{dateFormat.format(new Date(message.createdAt))}</time>
                  </span>
                </summary>
                <div className="space-y-3 p-3">
                  <a href={`mailto:${encodeURIComponent(message.senderEmail)}`} className="break-all text-sm text-accent underline">{message.senderEmail}</a>
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.messageBody}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" disabled={busy} onClick={() => void changeMessage(message.id, message.status === 'read' ? 'unread' : 'read')}>{message.status === 'read' ? 'Mark unread' : 'Mark read'}</Button>
                    {confirmDelete === message.id ? <>
                      <Button size="sm" disabled={busy} onClick={() => void changeMessage(message.id)}>Confirm delete</Button>
                      <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmDelete(undefined)}>Cancel</Button>
                    </> : <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmDelete(message.id)}>Delete</Button>}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
