import type { Config } from 'tailwindcss';

// PrepTrack runs on a dark, focused palette. The colors below are the source of
// truth for status and difficulty across the app, mirrored from CLAUDE.md so a
// difficulty badge and a chart series always agree on what "medium" looks like.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#111827',
        surface: '#1F2937',
        border: '#374151',
        ink: '#F9FAFB',
        muted: '#9CA3AF',

        // Problem status
        clean: '#16A34A',
        review: '#D97706',
        unsolved: '#6B7280',

        // Difficulty
        easy: '#22C55E',
        medium: '#F59E0B',
        hard: '#EF4444',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
