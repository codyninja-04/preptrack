import type { Difficulty } from '@/lib/types';

const STYLES: Record<Difficulty, string> = {
  easy: 'bg-easy/15 text-easy',
  medium: 'bg-medium/15 text-medium',
  hard: 'bg-hard/15 text-hard',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLES[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}
