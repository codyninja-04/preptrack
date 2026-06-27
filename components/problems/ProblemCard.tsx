import Link from 'next/link';
import { DifficultyBadge } from './DifficultyBadge';
import { StatusBadge } from './StatusBadge';
import { TopicTag } from './TopicTag';
import type { ProblemLog } from '@/lib/types';

export function ProblemCard({ problem }: { problem: ProblemLog }) {
  return (
    <Link
      href={`/problems/${problem.id}`}
      className="block rounded-2xl border border-border bg-surface p-4 transition hover:border-muted"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium text-ink">
            {problem.leetcode_id ? (
              <span className="text-muted">{problem.leetcode_id}. </span>
            ) : null}
            {problem.problem_title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <DifficultyBadge difficulty={problem.difficulty} />
            <StatusBadge status={problem.status} />
            {problem.is_starred && <span className="text-medium">★</span>}
          </div>
        </div>
        {problem.ai_score !== null && (
          <div className="shrink-0 text-right">
            <p className="text-lg font-bold tabular-nums text-ink">{problem.ai_score}</p>
            <p className="text-[10px] text-muted">AI score</p>
          </div>
        )}
      </div>

      {problem.topics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {problem.topics.slice(0, 4).map((t) => (
            <TopicTag key={t} topic={t} />
          ))}
          {problem.topics.length > 4 && (
            <span className="text-xs text-muted">+{problem.topics.length - 4}</span>
          )}
        </div>
      )}
    </Link>
  );
}
