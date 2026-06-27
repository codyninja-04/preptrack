import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { anthropic, CLAUDE_MODEL, textFromResponse } from '@/lib/claude/client';
import { buildMockInterviewerPrompt } from '@/lib/claude/mock-interviewer';
import { getCompanyProfile } from '@/lib/companies';
import type { Json } from '@/lib/supabase/types';
import type { ChatMessage, MockSession } from '@/lib/types';

// POST /api/mock/:id/message — append the candidate's message, ask the
// interviewer for a reply, persist the whole transcript and return the reply.
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { content } = (await request.json()) as { content: string };
  if (!content?.trim()) {
    return NextResponse.json({ error: 'Empty message' }, { status: 400 });
  }

  const { data } = await supabase
    .from('mock_sessions')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  const mock = data as MockSession | null;
  if (!mock) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  if (mock.status !== 'active') {
    return NextResponse.json({ error: 'This interview has ended' }, { status: 400 });
  }

  const history = (mock.messages as unknown as ChatMessage[]) ?? [];
  const userMsg: ChatMessage = {
    role: 'user',
    content: content.trim(),
    timestamp: new Date().toISOString(),
  };
  const conversation = [...history, userMsg];

  const companyName = getCompanyProfile(mock.company || '')?.name || mock.company || 'the company';
  const systemPrompt = buildMockInterviewerPrompt(
    companyName,
    mock.round_type || 'technical_coding',
    'entry'
  );

  let reply = '';
  try {
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 900,
      system: systemPrompt,
      messages: conversation.map((m) => ({ role: m.role, content: m.content })),
    });
    reply = textFromResponse(response);
  } catch (err) {
    console.error('Mock message failed', err);
    return NextResponse.json({ error: 'The interviewer did not respond, try again' }, { status: 502 });
  }

  const assistantMsg: ChatMessage = {
    role: 'assistant',
    content: reply,
    timestamp: new Date().toISOString(),
  };
  const updated = [...conversation, assistantMsg];

  await supabase
    .from('mock_sessions')
    .update({ messages: updated as unknown as Json })
    .eq('id', mock.id)
    .eq('user_id', user.id);

  return NextResponse.json({ message: assistantMsg });
}
