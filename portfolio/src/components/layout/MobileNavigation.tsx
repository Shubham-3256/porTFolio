'use client';

import { useEffect, useRef, type RefObject } from 'react';
import Link from 'next/link';
import { NAVIGATION_CONFIG, type NavItem } from '@/config/navigation.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { cn } from '@/lib/cn';

interface MobileNavigationProps {
  isOpen: boolean;
  activeSection: string;
  resumePath?: string;
  navigation?: readonly NavItem[];
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

export function MobileNavigation({
  isOpen,
  activeSection,
  resumePath = PROFILE_CONTENT.resumePath,
  navigation = NAVIGATION_CONFIG,
  returnFocusRef,
  onClose,
}: MobileNavigationProps) {
  const navRef = useRef<HTMLElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const focusTimer = window.requestAnimationFrame(() => {
        firstLinkRef.current?.focus();
      });

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
          return;
        }
        if (e.key === 'Tab') {
          const panel = navRef.current;
          if (!panel) return;
          const panelFocusables = Array.from(
            panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
          );
          const focusables: HTMLElement[] = [
            ...(returnFocusRef?.current ? [returnFocusRef.current] : []),
            ...panelFocusables,
          ];
          if (focusables.length === 0) return;

          const activeEl = document.activeElement as HTMLElement | null;
          const currentIndex = activeEl ? focusables.indexOf(activeEl) : -1;

          e.preventDefault();
          if (e.shiftKey) {
            const prevIdx =
              currentIndex <= 0 ? focusables.length - 1 : currentIndex - 1;
            focusables[prevIdx]?.focus();
          } else {
            const nextIdx =
              currentIndex === -1 || currentIndex >= focusables.length - 1
                ? 0
                : currentIndex + 1;
            focusables[nextIdx]?.focus();
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.cancelAnimationFrame(focusTimer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
    return undefined;
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) return null;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="motion-backdrop-enter fixed inset-x-0 bottom-0 top-14 z-30 bg-bg/85 md:hidden"
      />

      <nav
        ref={navRef}
        id="mobile-navigation-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="motion-drawer-enter relative z-40 border-b border-border bg-bg shadow-lg md:hidden"
      >
        <div className="mx-auto flex max-w-container flex-col px-5 py-4">
          {navigation.map((item, idx) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                ref={idx === 0 ? firstLinkRef : undefined}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'group/mnav flex min-h-[46px] items-center justify-between border-b border-border/60 font-mono text-xs uppercase tracking-wider transition-colors duration-150 last:border-b-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                  isActive
                    ? 'text-signal'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-150 group-hover/mnav:translate-x-[3px]"
                >
                  →
                </span>
              </Link>
            );
          })}

          {resumePath && (
            <a
              href={resumePath}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="mt-2 flex min-h-[46px] items-center justify-between font-mono text-xs uppercase tracking-wider text-accent transition-colors duration-150 hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span>Résumé</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </nav>
    </>
  );
}
