import Link from 'next/link';
import { getSessionContext } from '@/lib/session';
import { getUserStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';
import { ReadinessGauge } from '@/components/dashboard/ReadinessGauge';
import { StreakCalendar } from '@/components/dashboard/StreakCalendar';
import { TopicProgress } from '@/components/dashboard/TopicProgress';
import { StudyPlanWidget } from '@/components/dashboard/StudyPlanWidget';
import type { StudyPlan } from '@/lib/types';

export default async function DashboardPage() {
  const session = await getSessionContext();
  // The (app) layout guarantees a session, but TypeScript does not know that.
  if (!session) return null;

  const stats = await getUserStats(session.userId, session.profile);

  const supabase = createClient();
  const { data: planData } = await supabase
    .from('study_plans')
    .select('*')
    .eq('user_id', session.userId)
    .eq('is_current', true)
    .order('generated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const plan = (planData as StudyPlan) ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {stats.totalProblems} problems logged · {stats.solvedClean} clean solves
          </p>
        </div>
        <Link
          href="/problems/new"
          className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-bg hover:bg-white"
        >
          Log a problem
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <ReadinessGauge readiness={stats.readiness} />
        <div className="space-y-6">
          <StatRow stats={stats} />
          <StudyPlanWidget plan={plan} />
        </div>
      </div>

      <StreakCalendar dailyCounts={stats.dailyCounts} streakDays={stats.streakDays} />
      <TopicProgress topicCoverage={stats.topicCoverage} />
    </div>
  );
}

function StatRow({
  stats,
}: {
  stats: { byDifficulty: Record<'easy' | 'medium' | 'hard', number>; mockScoreAvg: number | null };
}) {
  const items = [
    { label: 'Easy', value: stats.byDifficulty.easy, color: '#22C55E' },
    { label: 'Medium', value: stats.byDifficulty.medium, color: '#F59E0B' },
    { label: 'Hard', value: stats.byDifficulty.hard, color: '#EF4444' },
    {
      label: 'Mock avg',
      value: stats.mockScoreAvg !== null ? stats.mockScoreAvg.toFixed(1) : '—',
      color: '#9CA3AF',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 rounded-2xl border border-border bg-surface p-4">
      {items.map((item) => (
        <div key={item.label} className="text-center">
          <p className="text-2xl font-bold tabular-nums" style={{ color: item.color }}>
            {item.value}
          </p>
          <p className="mt-1 text-xs text-muted">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
