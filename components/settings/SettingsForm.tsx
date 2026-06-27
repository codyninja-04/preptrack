'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { COMPANY_LIST } from '@/lib/companies';
import { LANGUAGES } from '@/lib/topics';
import type { UserProfile, ExperienceLevel } from '@/lib/types';

export function SettingsForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const [companies, setCompanies] = useState<string[]>(profile.target_companies ?? []);
  const [language, setLanguage] = useState(profile.primary_language);
  const [level, setLevel] = useState<ExperienceLevel>(profile.experience_level ?? 'entry');
  const [weeks, setWeeks] = useState(profile.weeks_available);
  const [hours, setHours] = useState(profile.study_hours_per_day);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleCompany(slug: string) {
    setCompanies((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_companies: companies,
        primary_language: language,
        experience_level: level,
        weeks_available: weeks,
        study_hours_per_day: hours,
      }),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-7">
      <Field label="Target companies">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary language">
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
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm capitalize outline-none focus:border-ink"
          >
            {(['entry', 'mid', 'senior'] as ExperienceLevel[]).map((l) => (
              <option key={l} value={l} className="capitalize">
                {l}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
        {saved && <span className="text-sm text-clean">Saved</span>}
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
