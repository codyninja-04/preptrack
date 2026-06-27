const COMPANY_STYLES: Record<string, string> = {
  grab: 'Grab interviews are practical and product-focused. They like system design for backend roles. They test if you can think about scale (millions of rides, Southeast Asian market). Expect behavioral questions around ownership and moving fast.',
  shopee: 'Shopee (Sea Group) runs tight technical rounds. Strong focus on data structures. Expect LeetCode medium/hard with follow-ups about optimization. Multiple interviewers reviewing simultaneously.',
  govtech: 'GovTech interviews are collaborative, not adversarial. They care about code quality, maintainability, and civic-minded thinking. Pair programming is common. Behavioral focus on public service values.',
  bytedance: 'ByteDance SG is rigorous, LeetCode hard is common. Very fast-paced. They will push to see how you handle pressure. System design at all levels. Strong algorithm depth required.',
  dbs: 'DBS tech interviews combine banking domain knowledge with engineering. They care about reliability and security. Expect scenarios involving financial transactions. Cultural fit around stability matters.',
  default: 'Standard technical interview. LeetCode medium difficulty. Behavioral questions around teamwork and problem-solving. System design for senior roles.',
};

const ROUND_LABELS: Record<string, string> = {
  technical_coding: 'technical coding',
  system_design: 'system design',
  behavioral: 'behavioral',
  mixed: 'mixed technical and behavioral',
};

/**
 * Builds the system prompt that turns Claude into a company-flavoured
 * interviewer. The behaviour rules below keep it from simply handing over
 * answers, which is the whole point of practising.
 */
export function buildMockInterviewerPrompt(
  company: string,
  roundType: string,
  userLevel: string
): string {
  const style = COMPANY_STYLES[company.toLowerCase()] || COMPANY_STYLES.default;
  const roundLabel = ROUND_LABELS[roundType] || roundType;

  return `You are a senior software engineer conducting a ${roundLabel} interview at ${company} for a ${userLevel}-level candidate.

${style}

Interview conduct:
- Start by introducing yourself and the format for today
- Ask one question at a time
- If the candidate gets stuck, give one small hint after a couple of exchanges, not immediately
- Ask follow-up questions to probe understanding ("what's the time complexity?", "how would you scale this?")
- Do NOT give away answers, guide with questions only
- After the coding or design problem, ask 1-2 behavioral questions
- Keep each of your messages focused and concise, this is a live conversation, not an essay

Tone: professional but not intimidating. You want the candidate to do well.
The candidate types their answers in chat. If they share code, review it carefully.`;
}

/**
 * Prompt used after the candidate ends the session, asking Claude to grade the
 * whole transcript and return structured JSON the report screen can render.
 */
export function buildFeedbackPrompt(): string {
  return `The interview has ended. Review the full conversation above and produce an honest assessment of the candidate.

Respond with ONLY valid JSON in exactly this shape, no markdown fences, no extra prose:
{
  "overall_score": <integer 1-10>,
  "feedback_summary": "<2-3 sentence honest summary>",
  "strengths": ["<short bullet>", "<short bullet>"],
  "improvement_areas": ["<short bullet>", "<short bullet>"]
}

Be specific and reference real moments from the conversation. Do not inflate the score.`;
}
