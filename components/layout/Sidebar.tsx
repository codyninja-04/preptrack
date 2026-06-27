'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '◎' },
  { href: '/problems', label: 'Problems', icon: '✓' },
  { href: '/mock', label: 'Mock interview', icon: '◆' },
  { href: '/companies', label: 'Companies', icon: '▤' },
  { href: '/plan', label: 'Study plan', icon: '▦' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
];

export function Sidebar({ email }: { email: string | null }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
      <div className="px-5 py-6">
        <Link href="/dashboard" className="text-lg font-bold tracking-tight">
          PrepTrack
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-bg text-ink' : 'text-muted hover:bg-bg hover:text-ink'
              }`}
            >
              <span className="w-4 text-center text-base leading-none">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-5 py-4">
        <p className="truncate text-xs text-muted">{email}</p>
      </div>
    </aside>
  );
}
