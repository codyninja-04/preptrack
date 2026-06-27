import { getSessionContext } from '@/lib/session';
import { COMPANY_LIST } from '@/lib/companies';
import { CompanyPrepCard } from '@/components/companies/CompanyPrepCard';

export default async function CompaniesPage() {
  const session = await getSessionContext();
  if (!session) return null;

  const targets = new Set(session.profile?.target_companies ?? []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
        <p className="mt-1 text-sm text-muted">
          How each Singapore tech company actually runs its interview loop, and what to focus
          on for each.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {COMPANY_LIST.map((c) => (
          <CompanyPrepCard key={c.slug} company={c} targeted={targets.has(c.slug)} />
        ))}
      </div>
    </div>
  );
}
