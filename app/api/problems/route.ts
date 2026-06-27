import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Difficulty, ProblemStatus } from '@/lib/types';

// POST /api/problems — log a new problem for the signed-in user.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = (await request.json()) as {
    problem_title: string;
    leetcode_id?: number | null;
    difficulty: Difficulty;
    topics: string[];
    companies?: string[];
    status?: ProblemStatus;
    time_taken_minutes?: number | null;
    solution_code?: string | null;
    solution_language?: string;
    time_complexity?: string | null;
    space_complexity?: string | null;
    notes?: string | null;
    is_starred?: boolean;
  };

  if (!body.problem_title?.trim()) {
    return NextResponse.json({ error: 'A problem title is required' }, { status: 400 });
  }
  if (!body.topics?.length) {
    return NextResponse.json({ error: 'At least one topic is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('problem_logs')
    .insert({
      user_id: user.id,
      problem_title: body.problem_title.trim(),
      leetcode_id: body.leetcode_id ?? null,
      difficulty: body.difficulty,
      topics: body.topics,
      companies: body.companies ?? null,
      status: body.status ?? 'attempted',
      time_taken_minutes: body.time_taken_minutes ?? null,
      solution_code: body.solution_code ?? null,
      solution_language: body.solution_language ?? 'python',
      time_complexity: body.time_complexity ?? null,
      space_complexity: body.space_complexity ?? null,
      notes: body.notes ?? null,
      is_starred: body.is_starred ?? false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ problem: data });
}
