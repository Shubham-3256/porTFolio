'use client';

import { useEffect, useRef, type RefObject } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { BrandMark } from '@/components/ui';
import { BRUTALIST_MOTION } from '@/config/brutalist-theme.config';
import { NAVIGATION_CONFIG, type NavItem } from '@/config/navigation.config';
import { SITE_NAME } from '@/config/site.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { useMotionPreference } from '@/hooks/useMotionPreference';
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
  const reducedMotion = useMotionPreference();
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
        className="fixed inset-x-0 bottom-0 top-14 z-30 bg-black/40 md:hidden"
      />

      <motion.nav
        ref={navRef}
        id="mobile-navigation-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        initial={reducedMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                duration: BRUTALIST_MOTION.panelExpand.durationS,
                ease: BRUTALIST_MOTION.panelExpand.ease,
              }
        }
        className="relative z-40 border-t border-b border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] md:hidden"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col px-4 py-4">
          <div className="mb-2 flex items-center gap-2 border-b border-[var(--vi-outline-variant,var(--color-border))] pb-3">
            <BrandMark variant="primary" size={18} decorative />
            <span className="font-headline text-xs font-medium tracking-[0.02em] text-[var(--vi-ink,var(--color-text-primary))]">
              {SITE_NAME}
            </span>
          </div>
          {navigation.map((item, idx) => {
            const isActive = activeSection === item.id;
            const indexLabel = String(idx + 1).padStart(2, '0');
            return (
              <Link
                key={item.id}
                ref={idx === 0 ? firstLinkRef : undefined}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'vi-arrow-link flex min-h-[46px] items-center justify-between border-b border-[var(--vi-outline-variant,var(--color-border))] font-mono text-xs uppercase tracking-[0.06em] transition-colors duration-[120ms] last:border-b-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vi-accent,var(--color-accent))]',
                  isActive
                    ? 'text-[var(--vi-accent,var(--color-accent))]'
                    : 'text-[var(--vi-ink,var(--color-text-primary))] hover:text-[var(--vi-accent,var(--color-accent))]',
                )}
              >
                <span>
                  {indexLabel} — {item.label}
                </span>
                <span className="vi-arrow-glyph" aria-hidden="true">
                  ↗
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
              className="vi-arrow-link mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-none bg-[var(--vi-accent-fill,#0009F2)] px-4 py-3 font-mono text-xs font-medium uppercase tracking-[0.06em] text-white transition-colors duration-[120ms] hover:bg-[var(--vi-ink,#000000)] hover:text-[var(--vi-surface,#EEECE9)]"
            >
              <span>View Résumé</span>
              <span className="vi-arrow-glyph" aria-hidden="true">
                ↗
              </span>
            </a>
          )}
        </div>
      </motion.nav>
    </>
  );
}
