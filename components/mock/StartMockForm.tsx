'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { COMPANY_LIST } from '@/lib/companies';
import type { RoundType } from '@/lib/types';

const ROUNDS: { value: RoundType; label: string; blurb: string }[] = [
  { value: 'technical_coding', label: 'Technical coding', blurb: 'A LeetCode-style problem with follow-ups' },
  { value: 'system_design', label: 'System design', blurb: 'Design a system and reason about scale' },
  { value: 'behavioral', label: 'Behavioral', blurb: 'STAR-format questions on past work' },
  { value: 'mixed', label: 'Mixed', blurb: 'A coding problem plus behavioral questions' },
];

export function StartMockForm({
  defaultCompanies,
  experienceLevel,
}: {
  defaultCompanies: string[];
  experienceLevel: string;
}) {
  const router = useRouter();
  const [company, setCompany] = useState(defaultCompanies[0] || 'grab');
  const [roundType, setRoundType] = useState<RoundType>('technical_coding');
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setStarting(true);
    setError(null);
    const res = await fetch('/api/mock/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company, round_type: roundType, experience_level: experienceLevel }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not start the interview, try again');
      setStarting(false);
      return;
    }
    const { session } = await res.json();
    router.push(`/mock/${session.id}`);
  }

  return (
    <div className="space-y-7">
      <div>
        <label className="mb-2 block text-sm font-medium text-ink">Company style</label>
        <div className="grid gap-2 sm:grid-cols-2">
          {COMPANY_LIST.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCompany(c.slug)}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                company === c.slug ? 'border-ink bg-surface' : 'border-border hover:border-muted'
              }`}
            >
              <p className="text-sm font-medium text-ink">{c.name}</p>
              <p className="mt-0.5 text-xs capitalize text-muted">{c.difficulty} difficulty</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-ink">Round type</label>
        <div className="space-y-2">
          {ROUNDS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRoundType(r.value)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                roundType === r.value ? 'border-ink bg-surface' : 'border-border hover:border-muted'
              }`}
            >
              <div>
                <p className="text-sm font-medium text-ink">{r.label}</p>
                <p className="mt-0.5 text-xs text-muted">{r.blurb}</p>
              </div>
              {roundType === r.value && <span className="text-clean">✓</span>}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-hard">{error}</p>}

      <button
        onClick={start}
        disabled={starting}
        className="w-full rounded-full bg-ink px-4 py-3 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
      >
        {starting ? 'Setting up...' : 'Start interview'}
      </button>
    </div>
  );
}
