import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { Sidebar } from '@/components/layout/Sidebar';
import { BottomNav } from '@/components/layout/BottomNav';

// Shell for every signed-in page. Requires auth, and bounces users who have not
// finished onboarding into it so the rest of the app can assume a profile.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const session = await getSessionContext();
  if (!session?.profile?.onboarding_complete) redirect('/onboarding');

  return (
    <div className="min-h-screen md:flex">
      <Sidebar email={session.email} />
      <main className="flex-1 pb-24 md:pb-0">
        <div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-10">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}
