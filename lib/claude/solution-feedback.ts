import { anthropic, CLAUDE_MODEL, textFromResponse } from './client';

export interface SolutionFeedback {
  score: number; // 1-10
  feedback: string; // markdown
  time_complexity: string;
  space_complexity: string;
}

/**
 * Reviews a single logged solution like a thoughtful interviewer would: is it
 * correct, is it idiomatic, could it be tighter, and what is the real
 * complexity. Returns a structured result the problem detail page renders.
 */
export async function reviewSolution(input: {
  problemTitle: string;
  difficulty: string;
  language: string;
  code: string;
  topics: string[];
}): Promise<SolutionFeedback> {
  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1200,
    system: `You are a senior engineer reviewing a candidate's interview solution. You are encouraging but honest. You judge correctness first, then clarity, then efficiency. You always state the real time and space complexity, even when the candidate guessed wrong.

Respond with ONLY valid JSON in exactly this shape, no markdown fences:
{
  "score": <integer 1-10>,
  "feedback": "<markdown feedback, 3-6 short paragraphs or bullets: what's good, what an interviewer would push on, one concrete improvement>",
  "time_complexity": "<big-O, e.g. O(n log n)>",
  "space_complexity": "<big-O>"
}`,
    messages: [
      {
        role: 'user',
        content: `Problem: ${input.problemTitle} (${input.difficulty})
Topics: ${input.topics.join(', ') || 'unspecified'}
Language: ${input.language}

Solution:
\`\`\`${input.language}
${input.code}
\`\`\``,
      },
    ],
  });

  const raw = textFromResponse(response).trim();
  const parsed = JSON.parse(stripFences(raw)) as SolutionFeedback;
  return parsed;
}

// Claude usually obeys "no fences" but we strip them defensively just in case.
function stripFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}
