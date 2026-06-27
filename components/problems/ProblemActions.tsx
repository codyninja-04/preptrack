'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Star toggle and delete for a single problem. Kept small and client-side so the
// detail page can stay a server component.
export function ProblemActions({
  problemId,
  starred,
}: {
  problemId: string;
  starred: boolean;
}) {
  const router = useRouter();
  const [isStarred, setIsStarred] = useState(starred);
  const [busy, setBusy] = useState(false);

  async function toggleStar() {
    setBusy(true);
    const next = !isStarred;
    setIsStarred(next);
    await fetch(`/api/problems/${problemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_starred: next }),
    });
    setBusy(false);
    router.refresh();
  }

  async function remove() {
    if (!confirm('Delete this problem from your log?')) return;
    setBusy(true);
    await fetch(`/api/problems/${problemId}`, { method: 'DELETE' });
    router.push('/problems');
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggleStar}
        disabled={busy}
        className={`rounded-full border px-3 py-1.5 text-sm transition ${
          isStarred ? 'border-medium text-medium' : 'border-border text-muted hover:border-ink hover:text-ink'
        }`}
      >
        {isStarred ? '★ Starred' : '☆ Star'}
      </button>
      <button
        onClick={remove}
        disabled={busy}
        className="rounded-full border border-border px-3 py-1.5 text-sm text-muted hover:border-hard hover:text-hard"
      >
        Delete
      </button>
    </div>
  );
}
