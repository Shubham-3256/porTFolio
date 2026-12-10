'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/cn';
import {
  resolveProjectArchitectureSpec,
  type ArchitectureComponentSpec,
} from '@/lib/projects/architectureRegistry';
import { resolvePublicProjectAsset } from '@/lib/projects/previewRegistry';
import type { ProjectItem } from '@/types/portfolio';
import { ArchitectureInspector } from './ArchitectureInspector';

interface ArchitectureExplorerProps {
  project: ProjectItem;
}

function getAccentVar(accent: 'signal' | 'accent' | 'violet'): string {
  if (accent === 'signal') return 'var(--color-signal)';
  if (accent === 'violet') return 'var(--color-violet)';
  return 'var(--color-accent)';
}

function splitTitleLines(title: string, maxChars = 19): [string, string?] {
  if (title.length <= maxChars) return [title];
  const words = title.split(/\s+/);
  let line1 = '';
  let line2Words: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const candidate = line1 ? `${line1} ${words[i]}` : words[i];
    if (candidate.length <= maxChars || !line1) {
      line1 = candidate;
    } else {
      line2Words = words.slice(i);
      break;
    }
  }

  return line2Words.length > 0 ? [line1, line2Words.join(' ')] : [line1];
}

function mapNodeGeometry(
  comp: ArchitectureComponentSpec,
  stageIndex: number,
  stageCount: number,
): { x: number; y: number; width: number; height: number } {
  if (comp.role === 'environment') {
    return { x: 20, y: 158, width: 720, height: 64 };
  }
  const width = stageCount <= 2 ? 250 : 164;
  const height = 82;
  if (stageCount <= 2) {
    return {
      x: stageIndex === 0 ? 74 : 436,
      y: 34,
      width,
      height,
    };
  }
  const stepX = (760 - 40 - width) / Math.max(1, stageCount - 1);
  return {
    x: Math.round(20 + stageIndex * stepX),
    y: 34,
    width,
    height,
  };
}

export function ArchitectureExplorer({ project }: ArchitectureExplorerProps) {
  const spec = useMemo(() => resolveProjectArchitectureSpec(project), [project]);
  const [selectedId, setSelectedId] = useState<string>(
    () => spec.components[0]?.id ?? '',
  );
  const safeCustomDiagram = resolvePublicProjectAsset(project.customDiagramUrl);

  const selectedComponent =
    spec.components.find((c) => c.id === selectedId) ?? spec.components[0];

  if (!selectedComponent) return null;

  const stageComponents = spec.components.filter((c) => c.role !== 'environment');
  const envComponent = spec.components.find((c) => c.role === 'environment') ?? null;
  const hasEnvironmentNode = envComponent !== null;
  const svgHeight = hasEnvironmentNode ? 242 : 146;

  const boxById = new Map<string, { x: number; y: number; width: number; height: number }>();
  stageComponents.forEach((comp, idx) => {
    boxById.set(comp.id, mapNodeGeometry(comp, idx, stageComponents.length));
  });
  if (envComponent) {
    boxById.set(envComponent.id, mapNodeGeometry(envComponent, 0, stageComponents.length));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-headline text-lg font-semibold text-text-primary">
          {spec.title}
        </h3>
        <p className="font-body text-xs text-text-secondary sm:text-sm">
          {spec.subtitle}
        </p>
      </div>

      {/* Single unified accessible component selector strip across mobile, tablet, and desktop */}
      <div
        role="tablist"
        aria-label="Inspect system architecture components"
        className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap"
      >
        {spec.components.map((comp) => {
          const isSelected = comp.id === selectedComponent.id;
          return (
            <button
              key={comp.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(comp.id)}
              className={cn(
                'inline-flex min-h-[42px] items-center justify-between gap-2 rounded-sm border px-3 py-2 text-left font-mono text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:min-h-[36px] sm:justify-start sm:py-1.5',
                isSelected
                  ? 'border-signal bg-surface-elevated font-medium text-text-primary'
                  : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <span className="text-[10px] text-signal">{comp.stepLabel}</span>
                <span>{comp.title}</span>
              </span>
              {comp.role === 'environment' && (
                <span className="rounded-sm border border-border px-1.5 py-0.5 text-[9px] uppercase text-text-muted">
                  Host
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col gap-4 lg:col-span-7">
          {safeCustomDiagram ? (
            <figure className="overflow-hidden rounded-sm border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeCustomDiagram}
                alt={`${project.title} architecture diagram`}
                loading="lazy"
                className="h-auto w-full bg-bg object-contain p-3"
              />
              <figcaption className="border-t border-border px-4 py-2 font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                Uploaded System Architecture Diagram
              </figcaption>
            </figure>
          ) : (
            <div className="hidden rounded-sm border border-border bg-surface/75 p-4 sm:block">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-text-muted">
                <span>Interactive Component Diagram</span>
                <span>Click node or use tabs above</span>
              </div>

              <svg
                viewBox={`0 0 760 ${svgHeight}`}
                role="img"
                aria-label={`${spec.title} visual component diagram`}
                className="h-auto w-full select-none"
              >
                {/* Container envelope enclosure line highlighting Runtime Environment hosting */}
                {envComponent && (
                  <g aria-hidden="true">
                    <rect
                      x={10}
                      y={18}
                      width={740}
                      height={118}
                      rx={4}
                      fill="none"
                      stroke="var(--color-border)"
                      strokeDasharray="3 5"
                      strokeWidth={1}
                    />
                    <text
                      x={22}
                      y={12}
                      fill="var(--color-text-muted)"
                      fontSize="8.5"
                      style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                    >
                      EXECUTION PIPELINE STAGES (01 → 04)
                    </text>
                  </g>
                )}

                {/* Pipeline edges */}
                {spec.edges.map((edge) => {
                  const srcBox = boxById.get(edge.fromId);
                  const dstBox = boxById.get(edge.toId);
                  if (!srcBox || !dstBox) return null;

                  const isEnvEdge = edge.dashed;
                  const x1 = isEnvEdge
                    ? dstBox.x + dstBox.width / 2
                    : srcBox.x + srcBox.width;
                  const y1 = isEnvEdge
                    ? srcBox.y
                    : srcBox.y + srcBox.height / 2;
                  const x2 = dstBox.x + (isEnvEdge ? dstBox.width / 2 : 0);
                  const y2 = isEnvEdge
                    ? dstBox.y + dstBox.height
                    : dstBox.y + dstBox.height / 2;

                  const isIncident =
                    edge.fromId === selectedComponent.id ||
                    edge.toId === selectedComponent.id;

                  return (
                    <line
                      key={`${edge.fromId}-${edge.toId}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={
                        isIncident
                          ? 'var(--color-signal)'
                          : 'var(--color-border-strong)'
                      }
                      strokeWidth={isIncident ? 1.8 : 1.1}
                      strokeDasharray={isEnvEdge ? '5 4' : '4 2'}
                      opacity={isIncident ? 0.95 : 0.48}
                    />
                  );
                })}

                {/* Docker / Runtime Environment Host Band (distinct wide dashed container geometry) */}
                {envComponent && (() => {
                  const box = boxById.get(envComponent.id)!;
                  const isSelected = envComponent.id === selectedComponent.id;
                  const accentColor = getAccentVar(envComponent.accent);
                  return (
                    <g
                      key={envComponent.id}
                      transform={`translate(${box.x}, ${box.y})`}
                      onClick={() => setSelectedId(envComponent.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={0}
                        y={0}
                        width={box.width}
                        height={box.height}
                        rx={4}
                        fill={
                          isSelected
                            ? 'var(--color-surface-elevated)'
                            : 'var(--color-bg)'
                        }
                        stroke={isSelected ? accentColor : 'var(--color-border-strong)'}
                        strokeWidth={isSelected ? 1.9 : 1.15}
                        strokeDasharray="6 3"
                      />
                      <text
                        x={16}
                        y={23}
                        fill={accentColor}
                        fontSize="9.5"
                        fontWeight="600"
                        style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                      >
                        {envComponent.stepLabel} · DEPLOYMENT &amp; CONTAINER RUNTIME ENVELOPE
                      </text>
                      <text
                        x={16}
                        y={45}
                        fill="var(--color-text-primary)"
                        fontSize="12.5"
                        fontWeight="600"
                        style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
                      >
                        {envComponent.title}
                      </text>
                      <text
                        x={box.width - 16}
                        y={44}
                        textAnchor="end"
                        fill="var(--color-text-muted)"
                        fontSize="9.5"
                        style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                      >
                        Hosts Stages 01–04 · {envComponent.technologies.join(' · ')}
                      </text>
                    </g>
                  );
                })()}

                {/* Execution Stage Nodes with clean multiline labels (no ellipses!) */}
                {stageComponents.map((comp) => {
                  const box = boxById.get(comp.id)!;
                  const isSelected = comp.id === selectedComponent.id;
                  const accentColor = getAccentVar(comp.accent);
                  const [line1, line2] = splitTitleLines(comp.title, box.width >= 200 ? 28 : 19);

                  return (
                    <g
                      key={comp.id}
                      transform={`translate(${box.x}, ${box.y})`}
                      onClick={() => setSelectedId(comp.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={0}
                        y={0}
                        width={box.width}
                        height={box.height}
                        rx={3}
                        fill={
                          isSelected
                            ? 'var(--color-surface-elevated)'
                            : 'var(--color-bg)'
                        }
                        stroke={
                          isSelected ? accentColor : 'var(--color-border-strong)'
                        }
                        strokeWidth={isSelected ? 1.9 : 1}
                      />
                      <text
                        x={12}
                        y={18}
                        fill={accentColor}
                        fontSize="9"
                        fontWeight="600"
                        style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                      >
                        {comp.stepLabel}
                      </text>
                      <text
                        x={12}
                        y={35}
                        fill="var(--color-text-primary)"
                        fontSize="11"
                        fontWeight="600"
                        style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
                      >
                        <tspan x={12} dy={0}>
                          {line1}
                        </tspan>
                        {line2 && (
                          <tspan x={12} dy={14}>
                            {line2}
                          </tspan>
                        )}
                      </text>
                      <text
                        x={12}
                        y={line2 ? 69 : 58}
                        fill="var(--color-text-muted)"
                        fontSize="8.5"
                        style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                      >
                        {comp.technologies.slice(0, 2).join(' · ') || 'Stage'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <ArchitectureInspector component={selectedComponent} />
        </div>
      </div>
    </div>
  );
}
