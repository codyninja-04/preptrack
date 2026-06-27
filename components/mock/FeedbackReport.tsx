'use client';

import Link from 'next/link';

export interface MockFeedback {
  overall_score: number;
  feedback_summary: string;
  strengths: string[];
  improvement_areas: string[];
}

// Modal shown after an interview ends, summarising how it went. Closing it
// sends the user back to the mock landing page.
export function FeedbackReport({ feedback }: { feedback: MockFeedback }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Interview feedback</h2>
          <span
            className="rounded-full px-3 py-1 text-lg font-bold"
            style={{ color: scoreColor(feedback.overall_score) }}
          >
            {feedback.overall_score}/10
          </span>
        </div>

        <p className="mt-3 text-sm text-muted">{feedback.feedback_summary}</p>

        <Section title="What went well" items={feedback.strengths} accent="#16A34A" />
        <Section title="Areas to improve" items={feedback.improvement_areas} accent="#D97706" />

        <div className="mt-6 flex gap-3">
          <Link
            href="/mock"
            className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-bg hover:bg-white"
          >
            Done
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full border border-border px-4 py-2.5 text-sm font-medium text-muted hover:border-ink hover:text-ink"
          >
            See dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

function Section({ title, items, accent }: { title: string; items: string[]; accent: string }) {
  if (!items?.length) return null;
  return (
    <div className="mt-5">
      <h3 className="text-sm font-semibold" style={{ color: accent }}>
        {title}
      </h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-muted">
            <span style={{ color: accent }}>•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function scoreColor(score: number): string {
  if (score >= 8) return '#22C55E';
  if (score >= 5) return '#F59E0B';
  return '#EF4444';
}
