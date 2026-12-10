import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface TextLinkProps {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}

export function TextLink({
  href,
  children,
  external = false,
  className,
}: TextLinkProps) {
  const baseClass = cn(
    'group/textlink relative inline-flex items-center gap-1.5 rounded-sm pb-0.5 font-mono text-xs text-accent transition-colors duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    className,
  );

  const underline = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-signal transition-transform duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/textlink:scale-x-100 motion-reduce:transition-none"
    />
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={baseClass}
      >
        {children}
        {underline}
      </a>
    );
  }

  return (
    <Link href={href} className={baseClass}>
      {children}
      {underline}
    </Link>
  );
}
