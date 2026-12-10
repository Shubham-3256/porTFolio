'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, List } from 'lucide-react';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';
import type { CaseStudySectionNavItem } from '@/lib/projects/resultValidation';

interface CaseStudyNavigationProps {
  sections: readonly CaseStudySectionNavItem[];
}

export function CaseStudyNavigation({ sections }: CaseStudyNavigationProps) {
  const reducedMotion = useMotionPreference();
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -60% 0px',
        threshold: 0.05,
      },
    );

    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  if (sections.length === 0) return null;

  const navigateTo = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
    if (typeof window.history?.replaceState === 'function') {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <>
      {/* Mobile / Tablet compact expandable index */}
      <div className="mb-6 rounded-sm border border-border bg-surface/80 lg:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="case-study-mobile-toc"
          onClick={() => setMobileOpen((o) => !o)}
          className="flex min-h-[46px] w-full items-center justify-between gap-2 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>
              Contents ·{' '}
              {sections.find((s) => s.id === activeId)?.label ??
                sections[0].label}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-4 w-4 text-text-muted transition-transform duration-150',
              mobileOpen && 'rotate-180 text-signal',
            )}
          />
        </button>

        {mobileOpen && (
          <nav
            id="case-study-mobile-toc"
            aria-label="Case study sections"
            className="flex flex-col border-t border-border px-2 py-2"
          >
            {sections.map((section, idx) => {
              const isActive = activeId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(section.id);
                  }}
                  className={cn(
                    'rounded-sm px-3 py-2 font-mono text-xs transition-colors',
                    isActive
                      ? 'bg-surface-elevated text-signal'
                      : 'text-text-secondary hover:text-text-primary',
                  )}
                >
                  <span className="mr-2 text-[10px] text-text-muted">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {section.label}
                </a>
              );
            })}
          </nav>
        )}
      </div>

      {/* Desktop restrained sticky sidebar index */}
      <aside
        aria-label="Case study contents"
        className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
      >
        <div className="rounded-sm border border-border bg-surface/65 p-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
            Case Study Index
          </span>
          <nav aria-label="Case study sections" className="mt-3 flex flex-col gap-1">
            {sections.map((section, idx) => {
              const isActive = activeId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(section.id);
                  }}
                  className={cn(
                    'flex items-center gap-2 rounded-sm border-l-2 px-2.5 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                    isActive
                      ? 'border-signal bg-surface-elevated font-medium text-text-primary'
                      : 'border-transparent text-text-secondary hover:border-border-strong hover:text-text-primary',
                  )}
                >
                  <span className="text-[10px] tabular-nums text-text-muted">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate">{section.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
