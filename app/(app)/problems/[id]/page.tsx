import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { DifficultyBadge } from '@/components/problems/DifficultyBadge';
import { StatusBadge } from '@/components/problems/StatusBadge';
import { TopicTag } from '@/components/problems/TopicTag';
import { SolutionEditor } from '@/components/problems/SolutionEditor';
import { SolutionFeedbackPanel } from '@/components/problems/SolutionFeedbackPanel';
import { ProblemActions } from '@/components/problems/ProblemActions';
import { getCompanyProfile } from '@/lib/companies';
import type { ProblemLog } from '@/lib/types';

export default async function ProblemDetailPage({ params }: { params: { id: string } }) {
  const session = await getSessionContext();
  if (!session) return null;

  const supabase = createClient();
  const { data } = await supabase
    .from('problem_logs')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', session.userId)
    .maybeSingle();

  const problem = data as ProblemLog | null;
  if (!problem) notFound();

  return (
    <div className="space-y-6">
      <Link href="/problems" className="text-sm text-muted hover:text-ink">
        ← Back to problems
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {problem.leetcode_id ? (
              <span className="text-muted">{problem.leetcode_id}. </span>
            ) : null}
            {problem.problem_title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <DifficultyBadge difficulty={problem.difficulty} />
            <StatusBadge status={problem.status} />
            {problem.topics.map((t) => (
              <TopicTag key={t} topic={t} />
            ))}
          </div>
        </div>
        <ProblemActions problemId={problem.id} starred={problem.is_starred} />
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Attempts" value={String(problem.attempt_count)} />
        <Stat
          label="Time taken"
          value={problem.time_taken_minutes ? `${problem.time_taken_minutes} min` : '—'}
        />
        <Stat label="Time" value={problem.time_complexity || '—'} mono />
        <Stat label="Space" value={problem.space_complexity || '—'} mono />
      </div>

      {problem.companies && problem.companies.length > 0 && (
        <div className="text-sm text-muted">
          Asked at:{' '}
          {problem.companies
            .map((c) => getCompanyProfile(c)?.name || c)
            .join(', ')}
        </div>
      )}

      {problem.notes && (
        <div className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold">Notes</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{problem.notes}</p>
        </div>
      )}

      {problem.solution_code && (
        <div>
          <h2 className="mb-2 text-sm font-semibold">Solution ({problem.solution_language})</h2>
          <SolutionEditor
            value={problem.solution_code}
            language={problem.solution_language}
            readOnly
            height={360}
          />
        </div>
      )}

      <SolutionFeedbackPanel
        problemId={problem.id}
        hasCode={Boolean(problem.solution_code)}
        initialFeedback={problem.ai_feedback}
        initialScore={problem.ai_score}
      />
    </div>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-lg font-semibold text-ink ${mono ? 'font-mono text-base' : ''}`}>
        {value}
      </p>
    </div>
  );
}
