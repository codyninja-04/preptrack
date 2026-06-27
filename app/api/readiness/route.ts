import { NextResponse } from 'next/server';
import { getSessionContext } from '@/lib/session';
import { getUserStats } from '@/lib/stats';

// GET /api/readiness — the current readiness score and the headline stats behind
// it. Handy for the dashboard or any future widget that wants the number.
export async function GET() {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const stats = await getUserStats(session.userId, session.profile);

  return NextResponse.json({
    readiness: stats.readiness,
    totalProblems: stats.totalProblems,
    solvedClean: stats.solvedClean,
    mockScoreAvg: stats.mockScoreAvg,
    streakDays: stats.streakDays,
  });
}
