'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Markdown } from '@/components/Markdown';

// Requests AI feedback for a saved solution and shows the result. Once feedback
// exists it is persisted on the row, so this just renders it on later visits.
export function SolutionFeedbackPanel({
  problemId,
  hasCode,
  initialFeedback,
  initialScore,
}: {
  problemId: string;
  hasCode: boolean;
  initialFeedback: string | null;
  initialScore: number | null;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState(initialFeedback);
  const [score, setScore] = useState(initialScore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestFeedback() {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/problems/${problemId}/feedback`, { method: 'POST' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not get feedback, try again');
      setLoading(false);
      return;
    }
    const data = await res.json();
    setFeedback(data.feedback);
    setScore(data.score);
    setLoading(false);
    router.refresh();
  }

  if (!hasCode) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-5 text-sm text-muted">
        Add your solution code to this problem to get AI feedback.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">AI feedback</h2>
        {score !== null && (
          <span className="rounded-full bg-bg px-2.5 py-0.5 text-sm font-semibold text-ink">
            {score}/10
          </span>
        )}
      </div>

      {feedback ? (
        <div className="mt-3">
          <Markdown content={feedback} />
          <button
            onClick={requestFeedback}
            disabled={loading}
            className="mt-4 text-xs font-medium text-muted hover:text-ink disabled:opacity-60"
          >
            {loading ? 'Re-reviewing...' : 'Re-run feedback'}
          </button>
        </div>
      ) : (
        <div className="mt-3">
          <p className="text-sm text-muted">
            Get an interviewer-style review of your solution: correctness, clarity and the real
            complexity.
          </p>
          <button
            onClick={requestFeedback}
            disabled={loading}
            className="mt-3 rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
          >
            {loading ? 'Reviewing...' : 'Get AI feedback'}
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-hard">{error}</p>}
    </div>
  );
}
