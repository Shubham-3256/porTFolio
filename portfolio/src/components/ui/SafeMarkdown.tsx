import type { ReactNode } from 'react';
import { isValidHttpUrl } from '@/lib/validation/contact';

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

function renderInlineTokens(text: string): ReactNode[] {
  // Parse inline links, inline code, bold, and italics strictly into React nodes without HTML evaluation
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const splitIdx = part.indexOf('](');
      const label = part.slice(1, splitIdx);
      const href = part.slice(splitIdx + 2, -1).trim();
      if (isValidHttpUrl(href)) {
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline underline-offset-4 hover:opacity-85"
          >
            {label}
          </a>
        );
      }
      return <span key={idx}>{label}</span>;
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded-sm border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[0.9em] text-text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

/**
 * Renders structured Markdown prose safely without executing raw HTML or unsafe scripts.
 */
export function SafeMarkdown({ content, className }: SafeMarkdownProps) {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;

  const blocks = normalized.split(/\n{2,}/);

  return (
    <div className={className}>
      {blocks.map((block, bIdx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        const lines = trimmed.split('\n');
        const isBulletList = lines.every(
          (l) => l.trim().startsWith('- ') || l.trim().startsWith('* '),
        );

        if (isBulletList) {
          return (
            <ul
              key={bIdx}
              className="my-2 flex flex-col gap-1.5 pl-4 font-body text-sm leading-relaxed text-text-secondary list-disc"
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInlineTokens(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={bIdx}
              className="mt-3 mb-1 font-headline text-sm font-semibold text-text-primary"
            >
              {renderInlineTokens(trimmed.slice(4))}
            </h4>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h3
              key={bIdx}
              className="mt-4 mb-1.5 font-headline text-base font-semibold text-text-primary"
            >
              {renderInlineTokens(trimmed.slice(3))}
            </h3>
          );
        }

        return (
          <p
            key={bIdx}
            className="font-body text-sm leading-relaxed text-text-secondary md:text-base [&:not(:first-child)]:mt-3"
          >
            {renderInlineTokens(lines.join(' '))}
          </p>
        );
      })}
    </div>
  );
}
