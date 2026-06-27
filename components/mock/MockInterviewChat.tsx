'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TimerBar } from './TimerBar';
import { CodeSandbox } from './CodeSandbox';
import { FeedbackReport, type MockFeedback } from './FeedbackReport';
import { getCompanyProfile } from '@/lib/companies';
import type { ChatMessage } from '@/lib/types';

const ROUND_LABELS: Record<string, string> = {
  technical_coding: 'Technical coding',
  system_design: 'System design',
  behavioral: 'Behavioral',
  mixed: 'Mixed',
};

export function MockInterviewChat({
  sessionId,
  company,
  roundType,
  startedAt,
  initialMessages,
  defaultLanguage,
  alreadyCompleted,
  initialFeedback,
}: {
  sessionId: string;
  company: string;
  roundType: string;
  startedAt: string;
  initialMessages: ChatMessage[];
  defaultLanguage: string;
  alreadyCompleted: boolean;
  initialFeedback: MockFeedback | null;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [ending, setEnding] = useState(false);
  const [feedback, setFeedback] = useState<MockFeedback | null>(initialFeedback);
  const [done, setDone] = useState(alreadyCompleted);
  const [showCode, setShowCode] = useState(roundType === 'technical_coding');
  const scrollRef = useRef<HTMLDivElement>(null);

  const companyName = getCompanyProfile(company)?.name || company;
  const showCodeOption = roundType === 'technical_coding' || roundType === 'mixed' || roundType === 'system_design';

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || sending || done) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const res = await fetch(`/api/mock/${sessionId}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });

    if (!res.ok) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, something went wrong on my end. Try sending that again.',
          timestamp: new Date().toISOString(),
        },
      ]);
      setSending(false);
      return;
    }

    const data = await res.json();
    setMessages((prev) => [...prev, data.message as ChatMessage]);
    setSending(false);
  }

  async function endInterview() {
    if (ending) return;
    if (!confirm('End the interview and get your feedback?')) return;
    setEnding(true);
    const res = await fetch(`/api/mock/${sessionId}/end`, { method: 'POST' });
    if (!res.ok) {
      setEnding(false);
      return;
    }
    const data = await res.json();
    setFeedback(data.feedback as MockFeedback);
    setDone(true);
    setEnding(false);
  }

  function sendCode(code: string, language: string) {
    void send('```' + language + '\n' + code + '\n```');
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col md:h-screen">
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/mock" className="text-sm text-muted hover:text-ink">
            ←
          </Link>
          <div>
            <p className="text-sm font-semibold">{companyName}</p>
            <p className="text-xs text-muted">{ROUND_LABELS[roundType] || roundType}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <TimerBar startedAt={startedAt} />
          {showCodeOption && (
            <button
              onClick={() => setShowCode((s) => !s)}
              className="hidden rounded-full border border-border px-3 py-1.5 text-xs text-muted hover:border-ink hover:text-ink md:inline"
            >
              {showCode ? 'Hide editor' : 'Show editor'}
            </button>
          )}
          {!done && (
            <button
              onClick={endInterview}
              disabled={ending}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted hover:border-hard hover:text-hard disabled:opacity-60"
            >
              {ending ? 'Grading...' : 'End interview'}
            </button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <section className="flex min-w-0 flex-1 flex-col">
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
            {messages.map((m, i) => (
              <Bubble key={i} message={m} companyName={companyName} />
            ))}
            {sending && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <span className="h-2 w-2 animate-pulse rounded-full bg-muted" />
                {companyName} is thinking...
              </div>
            )}
          </div>

          {!done && (
            <div className="border-t border-border p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(input);
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void send(input);
                    }
                  }}
                  rows={2}
                  placeholder="Type your answer... (Enter to send, Shift+Enter for newline)"
                  className="flex-1 resize-none rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-ink"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-bg hover:bg-white disabled:opacity-60"
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </section>

        {showCode && showCodeOption && (
          <aside className="hidden w-1/2 border-l border-border md:block">
            <CodeSandbox defaultLanguage={defaultLanguage} onSend={sendCode} />
          </aside>
        )}
      </div>

      {done && feedback && <FeedbackReport feedback={feedback} />}
    </div>
  );
}

function Bubble({ message, companyName }: { message: ChatMessage; companyName: string }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] ${isUser ? 'text-right' : ''}`}>
        <p className="mb-1 text-xs text-muted">{isUser ? 'You' : companyName}</p>
        <div
          className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
            isUser ? 'bg-ink text-bg' : 'border border-border bg-surface text-ink'
          }`}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}
