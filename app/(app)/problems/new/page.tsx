import { getSessionContext } from '@/lib/session';
import { NewProblemForm } from '@/components/problems/NewProblemForm';

export default async function NewProblemPage() {
  const session = await getSessionContext();
  if (!session) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Log a problem</h1>
        <p className="mt-1 text-sm text-muted">
          Capture what you solved, how it went, and your solution. You can get AI feedback on
          the solution afterwards.
        </p>
      </header>
      <NewProblemForm defaultLanguage={session.profile?.primary_language || 'python'} />
    </div>
  );
}
