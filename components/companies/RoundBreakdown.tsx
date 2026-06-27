import type { CompanyProfile } from '@/lib/companies';

// Vertical, numbered timeline of a company's interview rounds.
export function RoundBreakdown({ company }: { company: CompanyProfile }) {
  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {company.rounds.map((round, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold text-muted">
            {i + 1}
          </span>
          <p className="text-sm text-ink">{round}</p>
        </li>
      ))}
    </ol>
  );
}
