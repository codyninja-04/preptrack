'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { COMPANY_LIST } from '@/lib/companies';
import { LANGUAGES } from '@/lib/topics';
import type { ExperienceLevel } from '@/lib/types';

const ROLES = [
  { value: 'software_engineer', label: 'Software Engineer (general)' },
  { value: 'backend', label: 'Backend' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'fullstack', label: 'Full stack' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'data', label: 'Data / ML' },
];

export function OnboardingForm() {
  const router = useRouter();
  const [companies, setCompanies] = useState<string[]>([]);
  const [language, setLanguage] = useState('python');
  const [level, setLevel] = useState<ExperienceLevel>('entry');
  const [role, setRole] = useState('software_engineer');
  const [weeks, setWeeks] = useState(8);
  const [hours, setHours] = useState(2);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleCompany(slug: string) {
    setCompanies((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_companies: companies,
        primary_language: language,
        experience_level: level,
        target_role: role,
        weeks_available: weeks,
        study_hours_per_day: hours,
        onboarding_complete: true,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Something went wrong, try again');
      setSaving(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <Field label="Which companies are you targeting?">
        <div className="flex flex-wrap gap-2">
          {COMPANY_LIST.map((c) => {
            const on = companies.includes(c.slug);
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => toggleCompany(c.slug)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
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

      <Field label="Primary coding language">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm capitalize outline-none focus:border-ink"
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l} className="capitalize">
              {l}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Experience level">
        <div className="grid grid-cols-3 gap-2">
          {(['entry', 'mid', 'senior'] as ExperienceLevel[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLevel(l)}
              className={`rounded-xl border px-3 py-2.5 text-sm capitalize transition ${
                level === l
                  ? 'border-ink bg-ink text-bg'
                  : 'border-border text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Target role">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-ink"
        >
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label={`Weeks until first interview: ${weeks}`}>
          <input
            type="range"
            min={1}
            max={24}
            value={weeks}
            onChange={(e) => setWeeks(Number(e.target.value))}
            className="w-full accent-clean"
          />
        </Field>
        <Field label={`Study hours per day: ${hours}`}>
          <input
            type="range"
            min={0.5}
            max={8}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full accent-clean"
          />
        </Field>
      </div>

      {error && <p className="text-sm text-hard">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-full bg-ink px-4 py-3 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Start prepping'}
      </button>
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
