import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { anthropic, CLAUDE_MODEL, textFromResponse } from '@/lib/claude/client';
import { buildMockInterviewerPrompt } from '@/lib/claude/mock-interviewer';
import { getCompanyProfile } from '@/lib/companies';
import type { Json } from '@/lib/supabase/types';
import type { ChatMessage, RoundType } from '@/lib/types';

// POST /api/mock/start — create a session and get the interviewer's opening
// message, so the candidate lands in a conversation that is already underway.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = (await request.json()) as {
    company: string;
    round_type: RoundType;
    experience_level?: string;
  };

  const company = body.company || 'default';
  const roundType = body.round_type || 'technical_coding';
  const level = body.experience_level || 'entry';
  const companyName = getCompanyProfile(company)?.name || company;

  const systemPrompt = buildMockInterviewerPrompt(companyName, roundType, level);

  let opening = '';
  try {
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 700,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content:
            'Begin the interview now. Introduce yourself briefly, set the format, and ask your first question.',
        },
      ],
    });
    opening = textFromResponse(response);
  } catch (err) {
    console.error('Mock start failed', err);
    return NextResponse.json({ error: 'Could not reach the interviewer, try again' }, { status: 502 });
  }

  const firstMessage: ChatMessage = {
    role: 'assistant',
    content: opening,
    timestamp: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('mock_sessions')
    .insert({
      user_id: user.id,
      company,
      round_type: roundType,
      difficulty: getCompanyProfile(company)?.difficulty ?? null,
      messages: [firstMessage] as unknown as Json,
      status: 'active',
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ session: data });
}
