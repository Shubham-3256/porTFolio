'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ScrollProgress } from '@/components/motion';
import { Container, IconButton, ThemeToggle } from '@/components/ui';
import { NAVIGATION_CONFIG } from '@/config/navigation.config';
import { SITE_CONFIG } from '@/config/site.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { cn } from '@/lib/cn';
import { MobileNavigation } from './MobileNavigation';

interface SiteHeaderProps {
  brandName?: string;
  resumePath?: string;
}

export function SiteHeader({
  brandName = SITE_CONFIG.brand,
  resumePath = PROFILE_CONTENT.resumePath,
}: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const isProjectCaseStudy = Boolean(pathname?.startsWith('/projects/'));

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 180 && !isProjectCaseStudy) {
        setActiveSection('');
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isProjectCaseStudy]);

  useEffect(() => {
    if (isProjectCaseStudy) {
      setActiveSection('projects');
      return undefined;
    }

    const topEl = document.getElementById('top');
    const ids = NAVIGATION_CONFIG.map((item) => item.id);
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
  }, [isProjectCaseStudy]);

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      data-scrolled={scrolled ? 'true' : 'false'}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
        scrolled || mobileOpen
          ? 'border-b border-border bg-bg shadow-[0_1px_12px_rgba(8,11,18,0.14)]'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <Container className="flex h-14 items-center justify-between gap-4 md:h-16 min-[1720px]:max-w-[1620px] min-[1720px]:px-12 min-[2200px]:max-w-[1920px] min-[2200px]:px-16">
        <Link
          href="/#top"
          className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span
            className="inline-block h-2 w-2 rounded-full bg-signal"
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-text-primary">
            {brandName}
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAVIGATION_CONFIG.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'group relative rounded-sm py-1 font-body text-sm transition-colors duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    isActive
                      ? 'text-text-primary'
                      : 'text-text-secondary hover:text-text-primary',
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    className={cn(
                      'absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-signal transition-transform duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
                      isActive
                        ? 'scale-x-100'
                        : 'scale-x-0 group-hover:scale-x-100',
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}

            {resumePath && (
              <a
                href={resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="group/res relative font-mono text-xs uppercase tracking-wider text-accent transition-colors duration-[180ms] hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>Résumé ↗</span>
              </a>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="md:hidden">
              <IconButton
                ref={menuButtonRef}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-panel"
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </IconButton>
            </div>
          </div>
        </div>
      </Container>

      <ScrollProgress />

      <MobileNavigation
        isOpen={mobileOpen}
        activeSection={activeSection}
        resumePath={resumePath}
        returnFocusRef={menuButtonRef}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  );
}
