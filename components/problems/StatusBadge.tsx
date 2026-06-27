import type { ProblemStatus } from '@/lib/types';

const META: Record<ProblemStatus, { label: string; className: string }> = {
  solved_clean: { label: 'Clean solve', className: 'bg-clean/15 text-clean' },
  solved_with_help: { label: 'With help', className: 'bg-review/15 text-review' },
  need_review: { label: 'Needs review', className: 'bg-hard/15 text-hard' },
  attempted: { label: 'Attempted', className: 'bg-unsolved/20 text-muted' },
};

export function StatusBadge({ status }: { status: ProblemStatus }) {
  const meta = META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export const STATUS_OPTIONS: { value: ProblemStatus; label: string }[] = [
  { value: 'solved_clean', label: 'Solved cleanly, no hints' },
  { value: 'solved_with_help', label: 'Solved with hints' },
  { value: 'need_review', label: 'Solved but needs review' },
  { value: 'attempted', label: 'Attempted, not solved' },
];
