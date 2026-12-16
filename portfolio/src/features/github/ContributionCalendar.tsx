import type {
  ContributionDay,
  GitHubContributionCalendar,
} from '@/lib/github/types';
import { cn } from '@/lib/cn';

interface ContributionCalendarProps {
  calendar: GitHubContributionCalendar;
}

const LEVEL_COLOR_CLASS: Record<ContributionDay['level'], string> = {
  0: 'text-border',
  1: 'text-accent',
  2: 'text-accent',
  3: 'text-accent',
  4: 'text-accent',
};

const LEVEL_OPACITY: Record<ContributionDay['level'], number> = {
  0: 0.75,
  1: 0.25,
  2: 0.5,
  3: 0.75,
  4: 1,
};

const CELL_SIZE = 11;
const CELL_GAP = 3;
const STEP = CELL_SIZE + CELL_GAP;

export function ContributionCalendar({ calendar }: ContributionCalendarProps) {
  if (calendar.weeks.length === 0) {
    return null;
  }

  const width = calendar.weeks.length * STEP - CELL_GAP;
  const height = 7 * STEP - CELL_GAP;

  return (
    <div className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            Contribution Activity
          </span>
          <p className="font-body text-sm text-text-secondary">
            <span className="font-mono font-medium tabular-nums text-text-primary">
              {calendar.totalContributions.toLocaleString()}
            </span>{' '}
            contributions recorded across the last year
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted"
          aria-label="Contribution intensity legend"
        >
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              style={{ opacity: LEVEL_OPACITY[level] }}
              className={cn(
                'inline-block h-2.5 w-2.5 rounded-[2px] bg-current',
                LEVEL_COLOR_CLASS[level],
              )}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          role="img"
          aria-label={`GitHub contribution graph showing ${calendar.totalContributions} contributions over ${calendar.weeks.length} weeks`}
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto min-w-[640px] w-full"
        >
          {calendar.weeks.map((week, weekIndex) =>
            week.days.map((day, dayIndex) => (
              <rect
                key={`${day.date}-${dayIndex}`}
                x={weekIndex * STEP}
                y={dayIndex * STEP}
                width={CELL_SIZE}
                height={CELL_SIZE}
                rx={2}
                ry={2}
                fill="currentColor"
                fillOpacity={LEVEL_OPACITY[day.level]}
                className={LEVEL_COLOR_CLASS[day.level]}
              >
                <title>
                  {`${day.date}: ${day.count} ${day.count === 1 ? 'contribution' : 'contributions'}`}
                </title>
              </rect>
            )),
          )}
        </svg>
      </div>
    </div>
  );
}
