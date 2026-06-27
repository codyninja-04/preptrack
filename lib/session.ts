import { createClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/lib/types';

export interface SessionContext {
  userId: string;
  email: string | null;
  profile: UserProfile | null;
}

/**
 * Resolve the signed-in user and their PrepTrack profile in one call.
 *
 * Returns null when nobody is signed in. A signed-in user with no profile row
 * yet (or onboarding not finished) still resolves, with profile possibly null,
 * so callers can decide whether to push them into onboarding.
 */
export async function getSessionContext(): Promise<SessionContext | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profile as UserProfile) ?? null,
  };
}
