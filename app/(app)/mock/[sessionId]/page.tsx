import { notFound } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { MockInterviewChat } from '@/components/mock/MockInterviewChat';
import type { MockFeedback } from '@/components/mock/FeedbackReport';
import type { MockSession, ChatMessage } from '@/lib/types';

export default async function MockSessionPage({ params }: { params: { sessionId: string } }) {
  const session = await getSessionContext();
  if (!session) return null;

  const supabase = createClient();
  const { data } = await supabase
    .from('mock_sessions')
    .select('*')
    .eq('id', params.sessionId)
    .eq('user_id', session.userId)
    .maybeSingle();

  const mock = data as MockSession | null;
  if (!mock) notFound();

  const messages = (mock.messages as unknown as ChatMessage[]) ?? [];
  const completed = mock.status === 'completed';
  const feedback: MockFeedback | null = completed
    ? {
        overall_score: mock.overall_score ?? 0,
        feedback_summary: mock.feedback_summary ?? '',
        strengths: mock.strengths ?? [],
        improvement_areas: mock.improvement_areas ?? [],
      }
    : null;

  return (
    <div className="-mx-4 -my-6 md:-mx-8 md:-my-10">
      <MockInterviewChat
        sessionId={mock.id}
        company={mock.company || 'default'}
        roundType={mock.round_type || 'technical_coding'}
        startedAt={mock.created_at}
        initialMessages={messages}
        defaultLanguage={session.profile?.primary_language || 'python'}
        alreadyCompleted={completed}
        initialFeedback={feedback}
      />
    </div>
  );
}
