import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';

// Public landing page. If you are already signed in, skip straight into the app.
export default async function HomePage() {
  const session = await getSessionContext();
  if (session) redirect('/dashboard');

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header className="flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight">PrepTrack</span>
        <Link
          href="/login"
          className="rounded-full border border-border px-4 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Sign in
        </Link>
      </header>

      <section className="mt-24">
        <p className="text-sm font-medium uppercase tracking-widest text-muted">
          Interview prep, measured honestly
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Know when you are
          <br />
          actually ready to apply.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          PrepTrack turns the LeetCode grind into a plan. Log every problem, run AI mock
          interviews in the style of Grab, Shopee, GovTech and ByteDance, and watch a single
          readiness score tell you the truth about where you stand.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-bg hover:bg-white"
          >
            Start prepping
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-border px-6 py-3 text-sm font-medium hover:border-ink"
          >
            Sign in
          </Link>
        </div>
      </section>

      <section className="mt-24 grid gap-5 sm:grid-cols-3">
        {[
          {
            title: 'A real problem log',
            body: 'Track difficulty, topics, time taken and clean-solve rate. The streak calendar keeps you honest day to day.',
          },
          {
            title: 'Mock interviews that feel real',
            body: 'Claude runs the round in each company’s actual style, then grades your communication and approach.',
          },
          {
            title: 'A readiness score, not vibes',
            body: 'Volume, quality, topic coverage and mock performance fold into one number with the exact gaps to close.',
          },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="text-sm font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="mt-24 text-sm text-muted">
        Built for engineers targeting Singapore tech. Manual problem logging, no LeetCode
        account needed.
      </footer>
    </main>
  );
}
