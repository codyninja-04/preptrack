'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { CORE_TOPICS, topicLabel } from '@/lib/topics';

// Client-side filter bar that drives the problem list via URL search params, so
// filters survive a refresh and are shareable. The list itself re-fetches on
// the server from these params.
export function ProblemFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const difficulty = params.get('difficulty') || '';
  const status = params.get('status') || '';
  const topic = params.get('topic') || '';

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Select
        value={difficulty}
        onChange={(v) => setParam('difficulty', v)}
        placeholder="All difficulty"
        options={[
          { value: 'easy', label: 'Easy' },
          { value: 'medium', label: 'Medium' },
          { value: 'hard', label: 'Hard' },
        ]}
      />
      <Select
        value={status}
        onChange={(v) => setParam('status', v)}
        placeholder="All status"
        options={[
          { value: 'solved_clean', label: 'Clean solve' },
          { value: 'solved_with_help', label: 'With help' },
          { value: 'need_review', label: 'Needs review' },
          { value: 'attempted', label: 'Attempted' },
        ]}
      />
      <Select
        value={topic}
        onChange={(v) => setParam('topic', v)}
        placeholder="All topics"
        options={CORE_TOPICS.map((t) => ({ value: t, label: topicLabel(t) }))}
      />
      {(difficulty || status || topic) && (
        <button
          onClick={() => router.replace(pathname)}
          className="rounded-xl border border-border px-3 py-2 text-sm text-muted hover:border-ink hover:text-ink"
        >
          Clear
        </button>
      )}
    </div>
  );
}

function Select({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-ink"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
