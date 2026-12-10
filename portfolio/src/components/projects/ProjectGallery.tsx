'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SafeResponsiveImage } from '@/components/ui/SafeResponsiveImage';
import { filterPublicGalleryItems } from '@/lib/projects/resultValidation';
import type { ProjectGalleryItem } from '@/types/portfolio';

interface ProjectGalleryProps {
  gallery: readonly ProjectGalleryItem[];
  projectTitle: string;
}

export function ProjectGallery({
  gallery,
  projectTitle,
}: ProjectGalleryProps) {
  const publicItems = filterPublicGalleryItems(gallery);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastTriggerIdxRef = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const closeDialog = useCallback(() => {
    setActiveIdx(null);
    const restoreIdx = lastTriggerIdxRef.current;
    window.requestAnimationFrame(() => {
      if (restoreIdx !== null) {
        triggerRefs.current[restoreIdx]?.focus();
      }
    });
  }, []);

  useEffect(() => {
    if (activeIdx === null) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveIdx((i) =>
          i === null ? null : (i + 1) % publicItems.length,
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveIdx((i) =>
          i === null ? null : (i - 1 + publicItems.length) % publicItems.length,
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx, publicItems.length, closeDialog]);

  if (publicItems.length === 0) return null;

  const activeItem = activeIdx !== null ? publicItems[activeIdx] : null;

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {publicItems.map((item, idx) => (
          <figure
            key={item.src}
            className="group motion-surface-theme overflow-hidden rounded-sm border border-border bg-surface hover:border-border-strong"
          >
            <button
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => {
                lastTriggerIdxRef.current = idx;
                setActiveIdx(idx);
              }}
              aria-label={`Inspect ${item.alt || item.caption || projectTitle}`}
              className="relative block w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
            >
              <SafeResponsiveImage
                src={item.src}
                alt={item.alt || `${projectTitle} screenshot ${idx + 1}`}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="aspect-[16/9] w-full object-cover transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.01] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-sm border border-border bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-text-primary transition-colors duration-[180ms] group-hover:border-signal group-hover:text-signal">
                <Expand className="h-3 w-3" aria-hidden="true" />
                <span>Inspect</span>
              </span>
            </button>
            {item.caption && (
              <figcaption className="border-t border-border px-4 py-2.5 font-mono text-[11px] leading-relaxed text-text-secondary">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged gallery view: ${activeItem.alt || projectTitle}`}
          className="motion-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-bg/92 p-4 backdrop-blur-[4px] sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDialog();
          }}
        >
          <div className="motion-panel-settle relative flex w-full max-w-5xl flex-col gap-3 rounded-sm border border-border-strong bg-surface p-4 shadow-2xl sm:p-5">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <span className="font-mono text-xs text-text-secondary tabular-nums">
                Asset {(activeIdx ?? 0) + 1} / {publicItems.length}
              </span>
              <div className="flex items-center gap-2">
                {publicItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((i) =>
                          i === null
                            ? 0
                            : (i - 1 + publicItems.length) % publicItems.length,
                        )
                      }
                      aria-label="Previous image"
                      className="inline-flex min-h-[36px] items-center rounded-sm border border-border bg-bg px-2.5 text-text-secondary transition-colors duration-[180ms] hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((i) =>
                          i === null ? 0 : (i + 1) % publicItems.length,
                        )
                      }
                      aria-label="Next image"
                      className="inline-flex min-h-[36px] items-center rounded-sm border border-border bg-bg px-2.5 text-text-secondary transition-colors duration-[180ms] hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeDialog}
                  aria-label="Close enlarged image"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-border-strong bg-bg px-3 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors duration-[180ms] hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div
              key={activeItem.src}
              className="motion-backdrop-enter flex max-h-[72vh] items-center justify-center overflow-hidden rounded-sm border border-border bg-bg"
            >
              <SafeResponsiveImage
                src={activeItem.src}
                alt={activeItem.alt || projectTitle}
                sizes="90vw"
                className="h-auto max-h-[70vh] w-auto object-contain"
              />
            </div>

            {activeItem.caption && (
              <p className="font-mono text-xs text-text-secondary">
                {activeItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
