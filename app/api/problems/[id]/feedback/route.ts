import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { reviewSolution } from '@/lib/claude/solution-feedback';
import type { ProblemLog } from '@/lib/types';

// POST /api/problems/:id/feedback — run Claude over the saved solution, persist
// the score and feedback on the row, and return them.
export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { data } = await supabase
    .from('problem_logs')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  const problem = data as ProblemLog | null;
  if (!problem) return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
  if (!problem.solution_code) {
    return NextResponse.json({ error: 'Add a solution before requesting feedback' }, { status: 400 });
  }

  let result;
  try {
    result = await reviewSolution({
      problemTitle: problem.problem_title,
      difficulty: problem.difficulty,
      language: problem.solution_language,
      code: problem.solution_code,
      topics: problem.topics,
    });
  } catch (err) {
    console.error('Solution feedback failed', err);
    return NextResponse.json({ error: 'The reviewer could not be reached, try again' }, { status: 502 });
  }

  await supabase
    .from('problem_logs')
    .update({
      ai_feedback: result.feedback,
      ai_score: clampScore(result.score),
      time_complexity: problem.time_complexity || result.time_complexity,
      space_complexity: problem.space_complexity || result.space_complexity,
      updated_at: new Date().toISOString(),
    })
    .eq('id', problem.id)
    .eq('user_id', user.id);

  return NextResponse.json({ feedback: result.feedback, score: clampScore(result.score) });
}

function clampScore(score: number): number {
  return Math.max(1, Math.min(10, Math.round(score)));
}
