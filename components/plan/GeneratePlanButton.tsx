'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Kicks off study plan generation. The plan can take a few seconds since it is a
// full Claude completion, so the button owns its own loading state.
export function GeneratePlanButton({ hasExisting }: { hasExisting: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    const res = await fetch('/api/plan/generate', { method: 'POST' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not generate the plan, try again');
      setLoading(false);
      return;
    }
    router.refresh();
    setLoading(false);
  }

  return (
    <div>
      <button
        onClick={generate}
        disabled={loading}
        className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
      >
        {loading
          ? 'Building your plan...'
          : hasExisting
            ? 'Regenerate plan'
            : 'Generate study plan'}
      </button>
      {error && <p className="mt-3 text-sm text-hard">{error}</p>}
    </div>
  );
}
