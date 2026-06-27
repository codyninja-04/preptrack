import Link from 'next/link';
import type { StudyPlan } from '@/lib/types';

// Compact dashboard card pointing at the full study plan. Shows the first
// heading line as a teaser when a plan exists, otherwise a prompt to make one.
export function StudyPlanWidget({ plan }: { plan: StudyPlan | null }) {
  const teaser = plan ? firstLine(plan.plan_markdown) : null;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Study plan</h2>
        <Link href="/plan" className="text-xs font-medium text-muted hover:text-ink">
          {plan ? 'Open' : 'Generate'} →
        </Link>
      </div>

      {plan ? (
        <div className="mt-3">
          <p className="text-sm text-muted">{teaser}</p>
          <p className="mt-3 text-xs text-muted">
            {plan.weeks}-week plan · generated {new Date(plan.generated_at).toLocaleDateString()}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          No plan yet. Generate a week-by-week plan tuned to your logged progress and target
          companies.
        </p>
      )}
    </div>
  );
}

function firstLine(md: string): string {
  const line = md
    .split('\n')
    .map((l) => l.replace(/^#+\s*/, '').trim())
    .find((l) => l.length > 0);
  return line ? `${line.slice(0, 120)}${line.length > 120 ? '…' : ''}` : 'Your plan is ready.';
}
