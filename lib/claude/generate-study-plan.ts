import { anthropic, CLAUDE_MODEL, textFromResponse } from './client';
import { getCompanyProfile } from '@/lib/companies';
import { topicLabel } from '@/lib/topics';

export interface StudyPlanInput {
  targetCompanies: string[];
  experienceLevel: string;
  primaryLanguage: string;
  weeksAvailable: number;
  studyHoursPerDay: number;
  topicCoverage: Record<string, number>;
  totalProblems: number;
  weakTopics: string[];
}

/**
 * Generates a week-by-week study plan as markdown, grounded in the user's real
 * logged progress and the curated company profiles, so the advice points at the
 * topics they are actually weak on rather than generic "grind LeetCode".
 */
export async function generateStudyPlan(input: StudyPlanInput): Promise<string> {
  const companyContext = input.targetCompanies
    .map((slug) => {
      const profile = getCompanyProfile(slug);
      if (!profile) return `- ${slug}`;
      return `- ${profile.name}: key topics ${profile.key_topics.join(', ')}; difficulty ${profile.difficulty}; ${profile.tips}`;
    })
    .join('\n');

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2500,
    system: `You are an interview prep coach for software engineers targeting Singapore tech companies. You build realistic, week-by-week study plans. You are specific and never pad with generic filler.

Rules:
- Output Markdown only
- Structure as "## Week 1", "## Week 2", and so on, one heading per week available
- Under each week use bullet points: topics to drill, a target number of problems, and one mock interview milestone where it fits
- Prioritise the candidate's weak topics early
- Tie advice to the specific companies they are targeting and the rounds those companies run
- Be honest about whether the timeline is tight for their level
- End with a short "## How to use this plan" section`,
    messages: [
      {
        role: 'user',
        content: `Build a ${input.weeksAvailable}-week study plan.

Candidate:
- Experience level: ${input.experienceLevel}
- Primary language: ${input.primaryLanguage}
- Study time: about ${input.studyHoursPerDay} hours per day
- Problems logged so far: ${input.totalProblems}
- Weak topics (fewer than 3 solved): ${input.weakTopics.map(topicLabel).join(', ') || 'none, good breadth'}
- Topic coverage: ${JSON.stringify(input.topicCoverage)}

Target companies:
${companyContext || '- No specific companies selected, plan for general SG tech interviews'}

Make it concrete and tailored to this exact situation.`,
      },
    ],
  });

  return textFromResponse(response);
}
