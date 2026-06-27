import { getSessionContext } from '@/lib/session';
import { SettingsForm } from '@/components/settings/SettingsForm';
import { SignOutButton } from '@/components/settings/SignOutButton';

export default async function SettingsPage() {
  const session = await getSessionContext();
  if (!session?.profile) return null;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted">{session.email}</p>
        </div>
        <SignOutButton />
      </header>

      <SettingsForm profile={session.profile} />
    </div>
  );
}
