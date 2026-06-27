'use client';

import { useEffect, useState } from 'react';

// Counts up from when the interview started, like a real session clock. Purely
// informational, there is no hard time limit.
export function TimerBar({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(startedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <span className="font-mono text-sm tabular-nums text-muted">
      {mins}:{secs}
    </span>
  );
}
