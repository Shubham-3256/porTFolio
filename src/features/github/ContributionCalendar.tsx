import type {
  ContributionDay,
  GitHubContributionCalendar,
} from '@/lib/github/types';
import { cn } from '@/lib/cn';

interface ContributionCalendarProps {
  calendar: GitHubContributionCalendar;
}

const LEVEL_COLOR_CLASS: Record<ContributionDay['level'], string> = {
  0: 'text-[var(--vi-outline-variant)]',
  1: 'text-[var(--vi-accent-graphic,#0009F2)]',
  2: 'text-[var(--vi-accent-graphic,#0009F2)]',
  3: 'text-[var(--vi-accent-graphic,#0009F2)]',
  4: 'text-[var(--vi-accent-graphic,#0009F2)]',
};

const LEVEL_OPACITY: Record<ContributionDay['level'], number> = {
  0: 0.45,
  1: 0.28,
  2: 0.52,
  3: 0.76,
  4: 1,
};

const CELL_SIZE = 10;
const CELL_GAP = 3;
const STEP = CELL_SIZE + CELL_GAP;

function formatMonthYear(dateStr: string | undefined): string {
  if (!dateStr) return '';
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(new Date(parsed))
    .toUpperCase();
}

export function ContributionCalendar({ calendar }: ContributionCalendarProps) {
  if (calendar.weeks.length === 0) {
    return null;
  }

  const width = calendar.weeks.length * STEP - CELL_GAP;
  const height = 7 * STEP - CELL_GAP;
  const firstDay = calendar.weeks[0]?.days[0]?.date;
  const lastWeek = calendar.weeks[calendar.weeks.length - 1];
  const lastDay = lastWeek?.days[lastWeek.days.length - 1]?.date;

  return (
    <div className="flex flex-col gap-4 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--vi-ink)]">
          GitHub Activity
        </span>
        <span className="font-mono text-sm font-medium uppercase tracking-[0.08em] text-[var(--vi-accent)] tabular-nums">
          {calendar.totalContributions.toLocaleString()} CONTRIBUTIONS
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          role="img"
          aria-label={`GitHub contribution graph showing ${calendar.totalContributions} contributions over ${calendar.weeks.length} weeks`}
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto min-w-[560px] w-full"
        >
          {calendar.weeks.map((week, weekIndex) =>
            week.days.map((day, dayIndex) => (
              <rect
                key={`${day.date}-${dayIndex}`}
                x={weekIndex * STEP}
                y={dayIndex * STEP}
                width={CELL_SIZE}
                height={CELL_SIZE}
                rx={0}
                ry={0}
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

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--vi-outline-variant)] pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--vi-ink-variant)] tabular-nums">
        <span>
          {firstDay && lastDay
            ? `${formatMonthYear(firstDay)} — ${formatMonthYear(lastDay)}`
            : 'LAST 12 MONTHS'}
        </span>

        <div
          className="flex items-center gap-1.5"
          aria-label="Contribution intensity legend"
        >
          <span>LESS</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              style={{ opacity: LEVEL_OPACITY[level] }}
              className={cn(
                'inline-block h-2.5 w-2.5 bg-current',
                LEVEL_COLOR_CLASS[level],
              )}
              aria-hidden="true"
            />
          ))}
          <span>MORE</span>
        </div>
      </div>
    </div>
  );
}
