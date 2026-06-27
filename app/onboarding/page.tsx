import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

// Standalone onboarding, outside the (app) shell so there is no nav to escape
// to before a profile exists. Already-onboarded users are sent to the dashboard.
export default async function OnboardingPage() {
  const session = await getSessionContext();
  if (!session) redirect('/login');
  if (session.profile?.onboarding_complete) redirect('/dashboard');

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <h1 className="text-2xl font-bold tracking-tight">Set up your prep</h1>
      <p className="mt-2 text-sm text-muted">
        A few quick answers so PrepTrack can score your readiness and build a plan that fits
        your timeline.
      </p>
      <div className="mt-8">
        <OnboardingForm />
      </div>
    </main>
  );
}
