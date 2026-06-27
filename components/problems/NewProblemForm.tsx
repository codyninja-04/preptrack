'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SolutionEditor } from './SolutionEditor';
import { STATUS_OPTIONS } from './StatusBadge';
import { ALL_TOPICS, topicLabel, LANGUAGES } from '@/lib/topics';
import { COMPANY_LIST } from '@/lib/companies';
import type { Difficulty, ProblemStatus } from '@/lib/types';

export function NewProblemForm({ defaultLanguage }: { defaultLanguage: string }) {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [leetcodeId, setLeetcodeId] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [topics, setTopics] = useState<string[]>([]);
  const [companies, setCompanies] = useState<string[]>([]);
  const [status, setStatus] = useState<ProblemStatus>('solved_clean');
  const [timeTaken, setTimeTaken] = useState('');
  const [language, setLanguage] = useState(defaultLanguage);
  const [code, setCode] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('');
  const [spaceComplexity, setSpaceComplexity] = useState('');
  const [notes, setNotes] = useState('');
  const [starred, setStarred] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give the problem a title');
      return;
    }
    if (topics.length === 0) {
      setError('Pick at least one topic, the readiness score needs it');
      return;
    }
    setSaving(true);
    setError(null);

    const res = await fetch('/api/problems', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        problem_title: title.trim(),
        leetcode_id: leetcodeId ? Number(leetcodeId) : null,
        difficulty,
        topics,
        companies,
        status,
        time_taken_minutes: timeTaken ? Number(timeTaken) : null,
        solution_code: code || null,
        solution_language: language,
        time_complexity: timeComplexity || null,
        space_complexity: spaceComplexity || null,
        notes: notes || null,
        is_starred: starred,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not save, try again');
      setSaving(false);
      return;
    }

    const { problem } = await res.json();
    router.push(`/problems/${problem.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <Field label="Problem title">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Two Sum"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-ink"
          />
        </Field>
        <Field label="LeetCode #">
          <input
            value={leetcodeId}
            onChange={(e) => setLeetcodeId(e.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            placeholder="1"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-ink"
          />
        </Field>
      </div>

      <Field label="Difficulty">
        <div className="grid grid-cols-3 gap-2">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`rounded-xl border px-3 py-2.5 text-sm capitalize transition ${
                difficulty === d
                  ? 'border-ink bg-ink text-bg'
                  : 'border-border text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Topics">
        <div className="flex flex-wrap gap-1.5">
          {ALL_TOPICS.map((t) => {
            const on = topics.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => toggle(topics, t, setTopics)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  on
                    ? 'border-ink bg-ink text-bg'
                    : 'border-border text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {topicLabel(t)}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="How did it go?">
        <div className="space-y-2">
          {STATUS_OPTIONS.map((o) => (
            <label
              key={o.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${
                status === o.value ? 'border-ink bg-surface' : 'border-border hover:border-muted'
              }`}
            >
              <input
                type="radio"
                name="status"
                checked={status === o.value}
                onChange={() => setStatus(o.value)}
                className="accent-clean"
              />
              {o.label}
            </label>
          ))}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Time taken (min)">
          <input
            value={timeTaken}
            onChange={(e) => setTimeTaken(e.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            placeholder="25"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-ink"
          />
        </Field>
        <Field label="Time complexity">
          <input
            value={timeComplexity}
            onChange={(e) => setTimeComplexity(e.target.value)}
            placeholder="O(n)"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 font-mono text-sm outline-none focus:border-ink"
          />
        </Field>
        <Field label="Space complexity">
          <input
            value={spaceComplexity}
            onChange={(e) => setSpaceComplexity(e.target.value)}
            placeholder="O(1)"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 font-mono text-sm outline-none focus:border-ink"
          />
        </Field>
      </div>

      <Field label="Companies that ask this (optional)">
        <div className="flex flex-wrap gap-2">
          {COMPANY_LIST.map((c) => {
            const on = companies.includes(c.slug);
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => toggle(companies, c.slug, setCompanies)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  on
                    ? 'border-ink bg-ink text-bg'
                    : 'border-border text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Solution">
        <div className="mb-2 flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs capitalize outline-none focus:border-ink"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l} className="capitalize">
                {l}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted">Optional, needed for AI feedback later</span>
        </div>
        <SolutionEditor value={code} onChange={setCode} language={language} />
      </Field>

      <Field label="Notes (optional)">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Key insight, what tripped you up, pattern to remember..."
          className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-ink"
        />
      </Field>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={starred}
          onChange={(e) => setStarred(e.target.checked)}
          className="accent-medium"
        />
        Star this problem to revisit later
      </label>

      {error && <p className="text-sm text-hard">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save problem'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-border px-5 py-3 text-sm font-medium text-muted hover:border-ink hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">{label}</label>
      {children}
    </div>
  );
}
