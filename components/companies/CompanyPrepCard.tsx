import Link from 'next/link';
import type { CompanyProfile } from '@/lib/companies';
import { topicLabel } from '@/lib/topics';

const DIFFICULTY_COLOR: Record<CompanyProfile['difficulty'], string> = {
  low: 'text-easy',
  medium: 'text-medium',
  high: 'text-hard',
};

export function CompanyPrepCard({
  company,
  targeted,
}: {
  company: CompanyProfile;
  targeted: boolean;
}) {
  return (
    <Link
      href={`/companies/${company.slug}`}
      className="block rounded-2xl border border-border bg-surface p-5 transition hover:border-muted"
    >
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-ink">{company.name}</h3>
        {targeted && (
          <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-medium text-muted">
            Targeting
          </span>
        )}
      </div>

      <p className={`mt-1 text-xs font-medium capitalize ${DIFFICULTY_COLOR[company.difficulty]}`}>
        {company.difficulty} difficulty · ~{company.avg_timeline_days} day process
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {company.key_topics.slice(0, 4).map((t) => (
          <span
            key={t}
            className="rounded-md border border-border bg-bg px-2 py-0.5 text-xs text-muted"
          >
            {topicLabel(t)}
          </span>
        ))}
      </div>
    </Link>
  );
}
