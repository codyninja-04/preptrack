'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <button
      onClick={signOut}
      className="rounded-full border border-border px-4 py-2.5 text-sm font-medium text-muted hover:border-hard hover:text-hard"
    >
      Sign out
    </button>
  );
}
