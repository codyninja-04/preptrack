// Canonical topic list used by the problem logger, filters and the readiness
// algorithm. Keeping it in one place means a topic tag and the coverage score
// never disagree on spelling.

export const CORE_TOPICS = [
  'array',
  'string',
  'linked_list',
  'tree',
  'dynamic_programming',
  'graph',
  'binary_search',
] as const;

export const ALL_TOPICS = [
  ...CORE_TOPICS,
  'hash_table',
  'two_pointers',
  'sliding_window',
  'stack',
  'queue',
  'heap',
  'greedy',
  'backtracking',
  'bit_manipulation',
  'math',
  'trie',
  'union_find',
  'recursion',
  'sorting',
  'matrix',
  'intervals',
] as const;

export type Topic = (typeof ALL_TOPICS)[number];

// Turn 'dynamic_programming' into 'Dynamic Programming' for display.
export function topicLabel(topic: string): string {
  return topic
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export const LANGUAGES = ['python', 'java', 'javascript', 'typescript', 'cpp', 'go', 'csharp'] as const;
