import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { anthropic, CLAUDE_MODEL, textFromResponse } from '@/lib/claude/client';
import { buildMockInterviewerPrompt, buildFeedbackPrompt } from '@/lib/claude/mock-interviewer';
import { getCompanyProfile } from '@/lib/companies';
import type { ChatMessage, MockSession } from '@/lib/types';

interface ParsedFeedback {
  overall_score: number;
  feedback_summary: string;
  strengths: string[];
  improvement_areas: string[];
}

// POST /api/mock/:id/end — grade the transcript, store the structured feedback
// on the session, mark it completed and hand the feedback back to the UI.
export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { data } = await supabase
    .from('mock_sessions')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  const mock = data as MockSession | null;
  if (!mock) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const history = (mock.messages as unknown as ChatMessage[]) ?? [];
  const companyName = getCompanyProfile(mock.company || '')?.name || mock.company || 'the company';
  const systemPrompt = buildMockInterviewerPrompt(
    companyName,
    mock.round_type || 'technical_coding',
    'entry'
  );

  let feedback: ParsedFeedback;
  try {
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 800,
      system: systemPrompt,
      messages: [
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content: buildFeedbackPrompt() },
      ],
    });
    feedback = parseFeedback(textFromResponse(response));
  } catch (err) {
    console.error('Mock grading failed', err);
    // Still close the session so it does not linger as active forever.
    await supabase
      .from('mock_sessions')
      .update({ status: 'abandoned', ended_at: new Date().toISOString() })
      .eq('id', mock.id)
      .eq('user_id', user.id);
    return NextResponse.json({ error: 'Could not grade the interview, try again' }, { status: 502 });
  }

  await supabase
    .from('mock_sessions')
    .update({
      status: 'completed',
      ended_at: new Date().toISOString(),
      overall_score: feedback.overall_score,
      feedback_summary: feedback.feedback_summary,
      strengths: feedback.strengths,
      improvement_areas: feedback.improvement_areas,
    })
    .eq('id', mock.id)
    .eq('user_id', user.id);

  return NextResponse.json({ feedback });
}

function parseFeedback(raw: string): ParsedFeedback {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned) as ParsedFeedback;
  return {
    overall_score: Math.max(1, Math.min(10, Math.round(parsed.overall_score))),
    feedback_summary: parsed.feedback_summary || '',
    strengths: parsed.strengths || [],
    improvement_areas: parsed.improvement_areas || [],
  };
}
