import Link from 'next/link';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { ProblemCard } from '@/components/problems/ProblemCard';
import { ProblemFilter } from '@/components/problems/ProblemFilter';
import type { ProblemLog, Difficulty, ProblemStatus } from '@/lib/types';

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: { difficulty?: string; status?: string; topic?: string };
}) {
  const session = await getSessionContext();
  if (!session) return null;

  const supabase = createClient();
  let query = supabase
    .from('problem_logs')
    .select('*')
    .eq('user_id', session.userId)
    .order('created_at', { ascending: false });

  if (searchParams.difficulty) query = query.eq('difficulty', searchParams.difficulty as Difficulty);
  if (searchParams.status) query = query.eq('status', searchParams.status as ProblemStatus);
  if (searchParams.topic) query = query.contains('topics', [searchParams.topic]);

  const { data } = await query;
  const problems = (data as ProblemLog[]) ?? [];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Problems</h1>
          <p className="mt-1 text-sm text-muted">{problems.length} logged</p>
        </div>
        <Link
          href="/problems/new"
          className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-bg hover:bg-white"
        >
          Log a problem
        </Link>
      </header>

      <ProblemFilter />

      {problems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm text-muted">
            No problems here yet. Log your first one to start building your readiness score.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {problems.map((p) => (
            <ProblemCard key={p.id} problem={p} />
          ))}
        </div>
      )}
    </div>
  );
}
