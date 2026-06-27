import { CORE_TOPICS, topicLabel } from '@/lib/topics';

// Horizontal bars for each core topic, capped at the 3-problem target the
// readiness score uses. Anything short of 3 is what an interviewer would probe.
export function TopicProgress({ topicCoverage }: { topicCoverage: Record<string, number> }) {
  const target = 3;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-sm font-semibold">Core topic coverage</h2>
      <p className="mt-1 text-xs text-muted">Aim for at least {target} solved per topic.</p>

      <ul className="mt-4 space-y-3">
        {CORE_TOPICS.map((topic) => {
          const count = topicCoverage[topic] || 0;
          const pct = Math.min(100, (count / target) * 100);
          const done = count >= target;
          return (
            <li key={topic}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-ink">{topicLabel(topic)}</span>
                <span className={done ? 'text-clean' : 'text-muted'}>
                  {count}/{target}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-bg">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: done ? '#16A34A' : '#D97706' }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
