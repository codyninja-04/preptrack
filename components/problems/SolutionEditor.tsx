'use client';

import dynamic from 'next/dynamic';

// Monaco is heavy and browser-only, so it loads dynamically with SSR off. This
// is purely an editor for writing solutions, there is no execution or judging.
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-xl border border-border bg-bg text-sm text-muted">
      Loading editor...
    </div>
  ),
});

// Map our language values to Monaco's language ids where they differ.
const MONACO_LANG: Record<string, string> = {
  python: 'python',
  java: 'java',
  javascript: 'javascript',
  typescript: 'typescript',
  cpp: 'cpp',
  go: 'go',
  csharp: 'csharp',
};

export function SolutionEditor({
  value,
  onChange,
  language,
  height = 320,
  readOnly = false,
}: {
  value: string;
  onChange?: (value: string) => void;
  language: string;
  height?: number;
  readOnly?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <MonacoEditor
        height={height}
        theme="vs-dark"
        language={MONACO_LANG[language] || 'plaintext'}
        value={value}
        onChange={(v) => onChange?.(v ?? '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          padding: { top: 12, bottom: 12 },
          fontFamily: 'var(--font-mono), monospace',
        }}
      />
    </div>
  );
}
