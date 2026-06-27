import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';

// Magic link landing point. Exchanges the auth code for a session, then routes
// the user to onboarding if they have not finished it, otherwise the dashboard.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  const session = await getSessionContext();
  const destination =
    session?.profile?.onboarding_complete ? '/dashboard' : '/onboarding';
  return NextResponse.redirect(`${origin}${destination}`);
}
