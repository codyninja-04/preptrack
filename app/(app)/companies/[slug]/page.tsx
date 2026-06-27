import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCompanyProfile, COMPANY_LIST } from '@/lib/companies';
import { RoundBreakdown } from '@/components/companies/RoundBreakdown';
import { topicLabel } from '@/lib/topics';

export function generateStaticParams() {
  return COMPANY_LIST.map((c) => ({ slug: c.slug }));
}

export default function CompanyDetailPage({ params }: { params: { slug: string } }) {
  const company = getCompanyProfile(params.slug);
  if (!company) notFound();

  return (
    <div className="space-y-6">
      <Link href="/companies" className="text-sm text-muted hover:text-ink">
        ← All companies
      </Link>

      <header>
        <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
        <p className="mt-1 text-sm capitalize text-muted">
          {company.difficulty} difficulty · about {company.avg_timeline_days} days end to end
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="mb-4 text-sm font-semibold">The interview loop</h2>
        <RoundBreakdown company={company} />
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold">What they test</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {company.key_topics.map((t) => (
            <span
              key={t}
              className="rounded-md border border-border bg-bg px-2.5 py-1 text-xs text-muted"
            >
              {topicLabel(t)}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold">How to prep</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{company.tips}</p>
      </section>

      <Link
        href={`/mock`}
        className="inline-block rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg hover:bg-white"
      >
        Run a {company.name} mock interview
      </Link>
    </div>
  );
}
