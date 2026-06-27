'use client';

import { useState } from 'react';
import { SolutionEditor } from '@/components/problems/SolutionEditor';
import { LANGUAGES } from '@/lib/topics';

// Optional scratch editor shown beside the chat during coding rounds. It does
// not run code, it is just a comfortable place to write before pasting into the
// conversation. "Send to interviewer" drops the code into the chat input.
export function CodeSandbox({
  defaultLanguage,
  onSend,
}: {
  defaultLanguage: string;
  onSend: (code: string, language: string) => void;
}) {
  const [language, setLanguage] = useState(defaultLanguage);
  const [code, setCode] = useState('');

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border border-border bg-bg px-2 py-1 text-xs capitalize outline-none focus:border-ink"
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l} className="capitalize">
              {l}
            </option>
          ))}
        </select>
        <button
          onClick={() => code.trim() && onSend(code, language)}
          className="rounded-full bg-ink px-3 py-1 text-xs font-medium text-bg hover:bg-white"
        >
          Send to interviewer
        </button>
      </div>
      <div className="flex-1">
        <SolutionEditor value={code} onChange={setCode} language={language} height={500} />
      </div>
    </div>
  );
}
