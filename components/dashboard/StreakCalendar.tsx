// GitHub-style contribution graph of problems logged per day over the last ~17
// weeks. This square grid is the single most habit-forming surface in the app,
// so it gets pride of place on the dashboard.
export function StreakCalendar({
  dailyCounts,
  streakDays,
}: {
  dailyCounts: Record<string, number>;
  streakDays: number;
}) {
  const weeks = buildWeeks(dailyCounts, 17);

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Activity</h2>
        <span className="text-sm text-muted">
          {streakDays > 0 ? `${streakDays} day streak` : 'No active streak'}
        </span>
      </div>

      <div className="mt-4 flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => (
              <div
                key={di}
                title={day ? `${day.date}: ${day.count} solved` : ''}
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: day ? levelColor(day.count) : 'transparent' }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted">
        <span>Less</span>
        {[0, 1, 2, 4].map((c) => (
          <span
            key={c}
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: levelColor(c) }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

interface DayCell {
  date: string;
  count: number;
}

// Build columns of 7 days each, ending today, oldest column first.
function buildWeeks(dailyCounts: Record<string, number>, weekCount: number): (DayCell | null)[][] {
  const today = new Date();
  // Walk back to the most recent Saturday so columns line up like GitHub.
  const totalDays = weekCount * 7;
  const start = new Date(today);
  start.setDate(start.getDate() - (totalDays - 1));

  const cells: DayCell[] = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    cells.push({ date: iso, count: dailyCounts[iso] || 0 });
  }

  const weeks: (DayCell | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

function levelColor(count: number): string {
  if (count <= 0) return '#374151';
  if (count === 1) return '#14532d';
  if (count <= 3) return '#16A34A';
  return '#22C55E';
}
