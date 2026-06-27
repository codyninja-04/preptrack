import { topicLabel } from '@/lib/topics';

export function TopicTag({ topic }: { topic: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-bg px-2 py-0.5 text-xs text-muted">
      {topicLabel(topic)}
    </span>
  );
}
