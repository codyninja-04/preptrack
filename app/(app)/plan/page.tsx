import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { Markdown } from '@/components/Markdown';
import { GeneratePlanButton } from '@/components/plan/GeneratePlanButton';
import type { StudyPlan } from '@/lib/types';

export default async function PlanPage() {
  const session = await getSessionContext();
  if (!session) return null;

  const supabase = createClient();
  const { data } = await supabase
    .from('study_plans')
    .select('*')
    .eq('user_id', session.userId)
    .eq('is_current', true)
    .order('generated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const plan = (data as StudyPlan) ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Study plan</h1>
          <p className="mt-1 text-sm text-muted">
            A week-by-week plan built from your logged progress and target companies.
          </p>
        </div>
        <GeneratePlanButton hasExisting={Boolean(plan)} />
      </header>

      {plan ? (
        <article className="rounded-2xl border border-border bg-surface p-6">
          <p className="mb-4 text-xs text-muted">
            {plan.weeks}-week plan · generated{' '}
            {new Date(plan.generated_at).toLocaleString()}
          </p>
          <Markdown content={plan.plan_markdown} />
        </article>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm text-muted">
            No plan yet. Generate one and PrepTrack will tailor it to the topics you are weak on
            and the companies you picked.
          </p>
        </div>
      )}
    </div>
  );
}
