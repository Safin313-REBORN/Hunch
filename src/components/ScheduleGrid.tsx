import type { ScheduleDay } from '../engine/types';

interface ScheduleGridProps {
  schedule: ScheduleDay[];
  labels?: { A: string; B: string; W: string };
  compact?: boolean;
  ariaLabel?: string;
}

export function ScheduleGrid({
  schedule,
  labels,
  compact = false,
  ariaLabel = 'Randomized experiment schedule',
}: ScheduleGridProps) {
  return (
    <div className="days" aria-label={ariaLabel}>
      {schedule.map((d, idx) => {
        const cls = d.assignment === 'A' ? 'day a' : d.assignment === 'B' ? 'day b' : 'day w';
        const sub = labels
          ? d.assignment === 'A'
            ? labels.A
            : d.assignment === 'B'
              ? labels.B
              : labels.W
          : null;

        return (
          <div
            key={`${d.dayNumber}-${d.assignment}`}
            className={cls}
            style={{
              animationDelay: `${0.08 + idx * 0.04}s`,
              fontSize: compact ? 14 : undefined,
              borderRadius: compact ? 10 : undefined,
            }}
          >
            {d.dayNumber}
            {sub && <small>{sub}</small>}
          </div>
        );
      })}
    </div>
  );
}
