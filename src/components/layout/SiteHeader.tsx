'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ScrollProgress } from '@/components/motion';
import { BrandMark, ThemeToggle } from '@/components/ui';
import { NAVIGATION_CONFIG, type NavItem } from '@/config/navigation.config';
import { SITE_CONFIG } from '@/config/site.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { cn } from '@/lib/cn';
import { MobileNavigation } from './MobileNavigation';

interface SiteHeaderProps {
  brandName?: string;
  ownerName?: string;
  resumePath?: string;
  navigation?: readonly NavItem[];
}

export function SiteHeader({
  brandName = SITE_CONFIG.brand,
  ownerName = PROFILE_CONTENT.fullName || PROFILE_CONTENT.displayName,
  resumePath = PROFILE_CONTENT.resumePath,
  navigation = NAVIGATION_CONFIG,
}: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 180) {
        setActiveSection('');
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const topEl = document.getElementById('top');
    const ids = navigation.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 && !topEl) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target.id === 'top') {
            setActiveSection('');
          } else {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-38% 0px -46% 0px' },
    );

    if (topEl) observer.observe(topEl);
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navigation]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const wordmark = (ownerName || brandName).trim();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] transition-colors duration-[300ms] ease-[cubic-bezier(0.2,0,0,1)]">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-4 md:grid md:h-16 md:grid-cols-12">
          <div className="flex items-center gap-3 md:col-span-4">
            <Link
              href="/#top"
              className="inline-flex items-center gap-2.5 font-headline text-sm font-medium tracking-[-0.01em] text-[var(--vi-ink,var(--color-text-primary))] transition-colors duration-[120ms] hover:text-[var(--vi-accent,var(--color-accent))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,var(--color-accent))]"
            >
              <BrandMark variant="primary" size={22} decorative />
              <span className="uppercase">{wordmark}</span>
            </Link>
            <span className="hidden font-mono text-[11px] tracking-[0.04em] text-[var(--vi-ink-variant,var(--color-text-muted))] lg:inline">
              {brandName}
            </span>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:col-span-5 md:flex"
          >
            {navigation.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  data-active={isActive ? 'true' : undefined}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'vi-nav-link py-1 font-mono text-xs font-medium uppercase tracking-[0.06em] transition-colors duration-[120ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,var(--color-accent))]',
                    isActive
                      ? 'text-[var(--vi-accent,var(--color-accent))]'
                      : 'text-[var(--vi-ink,var(--color-text-primary))] hover:text-[var(--vi-accent,var(--color-accent))]',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center justify-end gap-2 md:col-span-3">
            <ThemeToggle />

            {resumePath && (
              <a
                href={resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="vi-arrow-link hidden items-center justify-center gap-1.5 rounded-none border border-[var(--vi-accent-fill,#0009F2)] bg-[var(--vi-accent-fill,#0009F2)] px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-white transition-colors duration-[120ms] hover:border-[var(--vi-ink,#000000)] hover:bg-[var(--vi-ink,#000000)] hover:text-[var(--vi-surface,#EEECE9)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,var(--color-accent))] md:inline-flex"
              >
                <span>Résumé</span>
                <span className="vi-arrow-glyph" aria-hidden="true">
                  ↗
                </span>
              </a>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-panel"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 items-center justify-center rounded-none border border-[var(--vi-ink,var(--color-text-primary))] bg-transparent px-3 font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-ink,var(--color-text-primary))] transition-colors duration-[120ms] hover:bg-[var(--vi-ink,var(--color-text-primary))] hover:text-[var(--vi-surface,var(--color-bg))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,var(--color-accent))] md:hidden"
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </div>

      <ScrollProgress />

      <MobileNavigation
        isOpen={mobileOpen}
        activeSection={activeSection}
        resumePath={resumePath}
        navigation={navigation}
        returnFocusRef={menuButtonRef}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  );
}
