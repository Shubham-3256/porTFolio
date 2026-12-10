'use client';

import type { EcosystemGraphLayout, EcosystemNode } from '@/lib/technologyRelationships';

interface TechnologyGraphProps {
  layout: EcosystemGraphLayout;
  selectedCategoryId: string | null;
  hoveredCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  onHoverCategory: (categoryId: string | null) => void;
}

function getToneStroke(tone: EcosystemNode['tone'], isActive: boolean): string {
  if (!isActive) return 'var(--color-border-strong)';
  if (tone === 'signal') return 'var(--color-signal)';
  if (tone === 'violet') return 'var(--color-violet)';
  return 'var(--color-accent)';
}

export function TechnologyGraph({
  layout,
  selectedCategoryId,
  hoveredCategoryId,
  onSelectCategory,
  onHoverCategory,
}: TechnologyGraphProps) {
  const focusId = hoveredCategoryId ?? selectedCategoryId;
  const focusedNode = layout.nodes.find((n) => n.group.id === focusId) ?? null;

  return (
    <div className="relative overflow-hidden rounded-sm border border-border bg-surface/65 p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2 px-1 font-mono text-[10.5px] text-text-muted">
        <span className="uppercase tracking-[0.12em]">
          System Architecture Map · Deterministic Placement
        </span>
        <span className="tabular-nums">
          {layout.nodes.length} categories
        </span>
      </div>

      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-labelledby="tech-ecosystem-svg-title tech-ecosystem-svg-desc"
        className="h-auto w-full select-none"
      >
        <title id="tech-ecosystem-svg-title">
          AI Engineering Technology Ecosystem Graph
        </title>
        <desc id="tech-ecosystem-svg-desc">
          Interactive schematic connecting a central AI Engineering hub to{' '}
          {layout.nodes.length} technology categories. Select any node or use the
          category selector buttons to inspect tools and linked project case studies.
        </desc>

        {/* Concentric calibration orbits */}
        <circle
          cx={layout.hubX}
          cy={layout.hubY}
          r={118}
          fill="none"
          stroke="var(--color-border)"
          strokeDasharray="3 5"
          strokeWidth={1}
        />
        <circle
          cx={layout.hubX}
          cy={layout.hubY}
          r={194}
          fill="none"
          stroke="var(--color-border)"
          strokeDasharray="2 6"
          strokeWidth={1}
        />

        {/* Secondary inter-category affinity links */}
        {layout.secondaryEdges.map((edge) => {
          const isRelated =
            focusedNode !== null &&
            (focusedNode.slugKey === edge.fromSlug ||
              focusedNode.slugKey === edge.toSlug);
          const opacity = focusedNode === null ? 0.32 : isRelated ? 0.72 : 0.1;

          return (
            <line
              key={edge.id}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
              stroke={isRelated ? 'var(--color-signal)' : 'var(--color-border-strong)'}
              strokeWidth={isRelated ? 1.25 : 0.8}
              strokeDasharray="3 4"
              opacity={opacity}
              className="transition-[opacity,stroke] duration-200"
            />
          );
        })}

        {/* Primary hub -> category connectors */}
        {layout.nodes.map((node) => {
          const isSelected = selectedCategoryId === node.group.id;
          const isFocused = focusId === node.group.id;
          const dimmed = focusId !== null && !isFocused;
          const stroke = getToneStroke(node.tone, isFocused);

          return (
            <line
              key={`hub-${node.group.id}`}
              x1={layout.hubX}
              y1={layout.hubY}
              x2={node.x}
              y2={node.y}
              stroke={stroke}
              strokeWidth={isSelected || isFocused ? 2.1 : 1.05}
              opacity={dimmed ? 0.22 : isFocused ? 0.95 : 0.56}
              className="transition-[opacity,stroke,stroke-width] duration-200"
            />
          );
        })}

        {/* Central AI Engineering Hub */}
        <g transform={`translate(${layout.hubX}, ${layout.hubY})`}>
          <circle
            r={54}
            fill="var(--color-surface-elevated)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.25}
          />
          <circle
            r={47}
            fill="none"
            stroke="var(--color-signal)"
            strokeWidth={0.9}
            strokeDasharray="4 3"
            opacity={0.75}
          />
          <text
            textAnchor="middle"
            y={-4}
            fill="var(--color-text-primary)"
            fontSize="11.5"
            fontWeight="600"
            style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
          >
            AI Engineering
          </text>
          <text
            textAnchor="middle"
            y={13}
            fill="var(--color-signal)"
            fontSize="9.5"
            style={{ fontFamily: 'var(--font-space-mono), monospace' }}
          >
            SYSTEM HUB
          </text>
        </g>

        {/* Interactive Category Nodes */}
        {layout.nodes.map((node) => {
          const isSelected = selectedCategoryId === node.group.id;
          const isFocused = focusId === node.group.id;
          const dimmed = selectedCategoryId !== null && !isSelected && !isFocused;
          const accentColor = getToneStroke(node.tone, true);
          const pillW = Math.max(108, Math.min(156, node.shortLabel.length * 7.4 + 28));
          const pillH = 42;

          return (
            <g
              key={node.group.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => onSelectCategory(node.group.id)}
              onMouseEnter={() => onHoverCategory(node.group.id)}
              onMouseLeave={() => onHoverCategory(null)}
              style={{ cursor: 'pointer', opacity: dimmed ? 0.56 : 1 }}
              className="transition-opacity duration-200"
            >
              <rect
                x={-pillW / 2}
                y={-pillH / 2}
                width={pillW}
                height={pillH}
                rx={3}
                fill={
                  isSelected
                    ? 'var(--color-surface-elevated)'
                    : 'var(--color-surface)'
                }
                stroke={isFocused || isSelected ? accentColor : 'var(--color-border-strong)'}
                strokeWidth={isSelected ? 1.8 : 1.05}
              />
              {/* Status indicator square */}
              <rect
                x={-pillW / 2 + 8}
                y={-3}
                width={5.5}
                height={5.5}
                rx={1}
                fill={accentColor}
              />
              <text
                x={-pillW / 2 + 19}
                y={-2}
                fill="var(--color-text-primary)"
                fontSize="11"
                fontWeight={isSelected ? '600' : '500'}
                style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
              >
                {node.shortLabel}
              </text>
              <text
                x={-pillW / 2 + 19}
                y={12}
                fill="var(--color-text-muted)"
                fontSize="9"
                style={{ fontFamily: 'var(--font-space-mono), monospace' }}
              >
                {node.visibleSkills.length}{' '}
                {node.visibleSkills.length === 1 ? 'tool' : 'tools'}
                {node.relatedProjectCount > 0
                  ? ` · ${node.relatedProjectCount} proj`
                  : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
