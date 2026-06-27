import Link from 'next/link';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { StartMockForm } from '@/components/mock/StartMockForm';
import { getCompanyProfile } from '@/lib/companies';
import type { MockSession } from '@/lib/types';

export default async function MockPage() {
  const session = await getSessionContext();
  if (!session) return null;

  const supabase = createClient();
  const { data } = await supabase
    .from('mock_sessions')
    .select('*')
    .eq('user_id', session.userId)
    .order('created_at', { ascending: false })
    .limit(8);
  const past = (data as MockSession[]) ?? [];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Mock interview</h1>
        <p className="mt-1 text-sm text-muted">
          Practise a round in the real style of each company, then get graded on how you
          communicated and solved.
        </p>
      </header>

      <StartMockForm
        defaultCompanies={session.profile?.target_companies ?? []}
        experienceLevel={session.profile?.experience_level ?? 'entry'}
      />

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold">Past sessions</h2>
          <div className="space-y-2">
            {past.map((m) => (
              <Link
                key={m.id}
                href={`/mock/${m.id}`}
                className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 transition hover:border-muted"
              >
                <div>
                  <p className="text-sm font-medium text-ink">
                    {getCompanyProfile(m.company || '')?.name || m.company} ·{' '}
                    <span className="capitalize text-muted">
                      {(m.round_type || '').replace('_', ' ')}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {new Date(m.created_at).toLocaleDateString()} ·{' '}
                    <span className="capitalize">{m.status}</span>
                  </p>
                </div>
                {m.overall_score !== null && (
                  <span className="text-sm font-semibold text-ink">{m.overall_score}/10</span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
