import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { ProblemStatus } from '@/lib/types';

// PATCH /api/problems/:id — update editable fields on a problem. RLS makes sure
// a user can only ever touch their own rows, but we still scope by user_id.
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = (await request.json()) as {
    status?: ProblemStatus;
    is_starred?: boolean;
    notes?: string | null;
    solution_code?: string | null;
  };

  const { data, error } = await supabase
    .from('problem_logs')
    .update({
      updated_at: new Date().toISOString(),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.is_starred !== undefined && { is_starred: body.is_starred }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.solution_code !== undefined && { solution_code: body.solution_code }),
    })
    .eq('id', params.id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ problem: data });
}

// DELETE /api/problems/:id — remove a problem from the log.
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { error } = await supabase
    .from('problem_logs')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
