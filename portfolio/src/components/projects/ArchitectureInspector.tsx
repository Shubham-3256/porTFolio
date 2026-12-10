import type { ArchitectureComponentSpec } from '@/lib/projects/architectureRegistry';

interface ArchitectureInspectorProps {
  component: ArchitectureComponentSpec;
}

export function ArchitectureInspector({ component }: ArchitectureInspectorProps) {
  return (
    <div
      key={component.id}
      role="tabpanel"
      aria-label={`Details for ${component.title}`}
      className="motion-panel-settle flex h-full flex-col justify-between gap-4 rounded-sm border border-border bg-surface/85 p-5"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
              {component.role === 'environment'
                ? `Runtime Environment · ${component.stepLabel}`
                : `Stage ${component.stepLabel} · Pipeline Component`}
            </span>
            <h3 className="mt-1 font-headline text-lg font-semibold text-text-primary">
              {component.title}
            </h3>
          </div>
          <span
            className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
              component.role === 'environment'
                ? 'border-accent bg-surface-elevated text-accent'
                : 'border-border bg-bg text-text-muted'
            }`}
          >
            {component.role === 'environment' ? 'Deployment Envelope' : 'Execution Stage'}
          </span>
        </div>

        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
            Purpose
          </span>
          <p className="mt-1 font-body text-sm leading-relaxed text-text-primary">
            {component.purpose}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-sm border border-border bg-bg/65 p-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-signal">
              Inputs
            </span>
            <ul className="mt-1.5 flex flex-col gap-1 font-body text-xs text-text-secondary">
              {component.inputs.map((inp) => (
                <li key={inp}>· {inp}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-sm border border-border bg-bg/65 p-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
              Outputs
            </span>
            <ul className="mt-1.5 flex flex-col gap-1 font-body text-xs text-text-secondary">
              {component.outputs.map((out) => (
                <li key={out}>· {out}</li>
              ))}
            </ul>
          </div>
        </div>

        {component.technologies.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Associated Technologies
            </span>
            <div className="flex flex-wrap gap-1.5">
              {component.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-text-primary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="border-t border-border pt-3 font-body text-xs leading-relaxed text-text-secondary">
        {component.explanation}
      </p>
    </div>
  );
}
