import { createClient } from '@/lib/supabase/server';
import { calculateReadinessScore, type ReadinessStats } from '@/lib/readiness/calculate-score';
import { CORE_TOPICS } from '@/lib/topics';
import type { ReadinessResult, ProblemLog, UserProfile } from '@/lib/types';

export interface UserStats {
  totalProblems: number;
  solvedClean: number;
  topicCoverage: Record<string, number>;
  weakTopics: string[];
  mockScoreAvg: number | null;
  streakDays: number;
  byDifficulty: Record<'easy' | 'medium' | 'hard', number>;
  dailyCounts: Record<string, number>; // YYYY-MM-DD -> problems logged that day
  readiness: ReadinessResult;
}

/**
 * Pulls a user's problem logs and mock scores and folds them into every number
 * the dashboard, readiness gauge and study plan need. One query each, then all
 * the aggregation happens here so the UI stays dumb.
 */
export async function getUserStats(userId: string, profile: UserProfile | null): Promise<UserStats> {
  const supabase = createClient();

  const { data: problemsData } = await supabase
    .from('problem_logs')
    .select('difficulty, status, topics, created_at')
    .eq('user_id', userId);

  const problems = (problemsData ?? []) as Pick<
    ProblemLog,
    'difficulty' | 'status' | 'topics' | 'created_at'
  >[];

  const { data: mocksData } = await supabase
    .from('mock_sessions')
    .select('overall_score')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .not('overall_score', 'is', null);

  const mockScores = (mocksData ?? [])
    .map((m) => m.overall_score)
    .filter((s): s is number => typeof s === 'number');

  const totalProblems = problems.length;
  const solvedClean = problems.filter((p) => p.status === 'solved_clean').length;

  const topicCoverage: Record<string, number> = {};
  const byDifficulty = { easy: 0, medium: 0, hard: 0 };
  const dailyCounts: Record<string, number> = {};

  for (const p of problems) {
    for (const t of p.topics ?? []) {
      topicCoverage[t] = (topicCoverage[t] || 0) + 1;
    }
    if (p.difficulty in byDifficulty) byDifficulty[p.difficulty] += 1;
    const day = p.created_at.slice(0, 10);
    dailyCounts[day] = (dailyCounts[day] || 0) + 1;
  }

  const weakTopics = CORE_TOPICS.filter((t) => (topicCoverage[t] || 0) < 3);

  const mockScoreAvg =
    mockScores.length > 0
      ? mockScores.reduce((a, b) => a + b, 0) / mockScores.length
      : null;

  const streakDays = computeStreak(dailyCounts);

  const statsForScore: ReadinessStats = {
    totalProblems,
    solvedClean,
    topicCoverage,
    mockScoreAvg,
    streakDays,
    targetCompanies: profile?.target_companies ?? [],
  };

  return {
    totalProblems,
    solvedClean,
    topicCoverage,
    weakTopics,
    mockScoreAvg,
    streakDays,
    byDifficulty,
    dailyCounts,
    readiness: calculateReadinessScore(statsForScore),
  };
}

// Counts consecutive days ending today (or yesterday) with at least one logged
// problem. Logging today keeps the streak warm even before you log tomorrow.
function computeStreak(dailyCounts: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  // Allow the streak to count from yesterday if nothing is logged yet today.
  if (!dailyCounts[isoDay(cursor)]) cursor.setDate(cursor.getDate() - 1);

  while (dailyCounts[isoDay(cursor)]) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}
