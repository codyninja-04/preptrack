import { CORE_TOPICS, topicLabel } from '@/lib/topics';
import type { ReadinessResult } from '@/lib/types';

export interface ReadinessStats {
  totalProblems: number;
  solvedClean: number;
  topicCoverage: Record<string, number>; // topic -> problems solved
  mockScoreAvg: number | null;
  streakDays: number;
  targetCompanies: string[];
}

/**
 * The readiness score is intentionally deterministic and never touches an LLM.
 * It rewards volume, quality, topic breadth and real mock performance, then
 * hands back the specific gaps so the dashboard can tell the user the truth
 * about whether they should be applying yet.
 */
export function calculateReadinessScore(stats: ReadinessStats): ReadinessResult {
  let score = 0;
  const gaps: string[] = [];

  // Volume (0-25 points): a baseline of 75 logged problems.
  const targetVolume = 75;
  const volumeScore = Math.min(25, (stats.totalProblems / targetVolume) * 25);
  score += volumeScore;
  if (stats.totalProblems < targetVolume) {
    gaps.push(`Solve ${targetVolume - stats.totalProblems} more problems to hit baseline`);
  }

  // Quality (0-25 points): ratio of clean solves to everything attempted.
  if (stats.totalProblems > 0) {
    const qualityRatio = stats.solvedClean / stats.totalProblems;
    score += qualityRatio * 25;
    if (qualityRatio < 0.5) {
      gaps.push('Over half your solves needed hints, focus on revisiting');
    }
  }

  // Topic coverage (0-30 points): at least 3 problems on each core topic.
  const coveredTopics = CORE_TOPICS.filter((t) => (stats.topicCoverage[t] || 0) >= 3);
  score += (coveredTopics.length / CORE_TOPICS.length) * 30;
  const uncoveredTopics = CORE_TOPICS.filter((t) => (stats.topicCoverage[t] || 0) < 3);
  if (uncoveredTopics.length > 0) {
    gaps.push(`Weak on: ${uncoveredTopics.map(topicLabel).join(', ')}`);
  }

  // Mock interview performance (0-20 points).
  if (stats.mockScoreAvg !== null) {
    score += (stats.mockScoreAvg / 10) * 20;
    if (stats.mockScoreAvg < 6) {
      gaps.push('Mock interview scores below 6, practice communicating your thought process');
    }
  } else {
    gaps.push('Run at least 2 mock interviews to gauge real readiness');
  }

  const label =
    score >= 80
      ? 'Ready to apply'
      : score >= 60
        ? 'Almost ready'
        : score >= 40
          ? 'Building foundation'
          : 'Just getting started';

  return { score: Math.round(score), label, gaps };
}
