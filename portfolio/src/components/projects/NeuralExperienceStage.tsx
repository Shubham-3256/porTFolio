'use client';

import { useState } from 'react';
import { Box, Image as ImageIcon } from 'lucide-react';
import { NeuralExperienceCanvas } from '@/components/neural/NeuralExperienceCanvas';
import { SafeResponsiveImage } from '@/components/ui/SafeResponsiveImage';
import { cn } from '@/lib/cn';

interface NeuralExperienceStageProps {
  coverImage?: string;
  coverAlt?: string;
}

export function NeuralExperienceStage({
  coverImage,
  coverAlt,
}: NeuralExperienceStageProps) {
  const [mode, setMode] = useState<'experience' | 'screenshot'>('experience');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface/80 px-4 py-2.5 sm:min-h-[54px] sm:flex-nowrap">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-signal">
          <span className="truncate">Neural Engine · Live Experience</span>
          <span className="hidden truncate text-text-muted xl:inline">
            · 5 Layers · 58 Neurons · 672 Edges
          </span>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={mode === 'experience'}
            onClick={() => setMode('experience')}
            className={cn(
              'inline-flex min-h-[32px] items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
              mode === 'experience'
                ? 'border-signal bg-surface-elevated text-signal'
                : 'border-border bg-bg text-text-secondary hover:border-border-strong',
            )}
          >
            <Box className="h-3 w-3" aria-hidden="true" />
            <span>Interactive 3D</span>
          </button>

          {coverImage && (
            <button
              type="button"
              aria-pressed={mode === 'screenshot'}
              onClick={() => setMode('screenshot')}
              className={cn(
                'inline-flex min-h-[32px] items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                mode === 'screenshot'
                  ? 'border-signal bg-surface-elevated text-signal'
                  : 'border-border bg-bg text-text-secondary hover:border-border-strong',
              )}
            >
              <ImageIcon className="h-3 w-3" aria-hidden="true" />
              <span>Application Capture</span>
            </button>
          )}
        </div>
      </div>

      {mode === 'screenshot' && coverImage ? (
        <figure className="overflow-hidden rounded-sm border border-border bg-surface">
          <SafeResponsiveImage
            src={coverImage}
            alt={coverAlt || 'Neural Engine Experience Mode screenshot'}
            sizes="(max-width: 1024px) 100vw, 800px"
            className="max-h-[480px] w-full object-cover"
          />
          <figcaption className="border-t border-border px-4 py-2 font-mono text-[11px] text-text-muted">
            Neural Engine — Captured Experience Mode Rendering
          </figcaption>
        </figure>
      ) : (
        <div className="h-[340px] w-full sm:h-[440px]">
          <NeuralExperienceCanvas
            height="100%"
            showHud
            showZoomControl
            autoTour={false}
          />
        </div>
      )}
    </div>
  );
}
