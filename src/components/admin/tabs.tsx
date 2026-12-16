'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/curriculum', label: 'Curriculum' },
  { href: '/admin/lab', label: 'Communication Lab' },
  { href: '/admin/pulse', label: 'Tech Pulse' },
  { href: '/admin/facts', label: 'Trail Notes' },
];

export function AdminTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Admin sections" className="-mx-4 mb-8 mt-2 overflow-x-auto border-b border-line px-4">
      <ul className="flex gap-5 text-sm font-semibold">
        {TABS.map((t) => {
          const active = t.href === '/admin' ? path === '/admin' : path.startsWith(t.href);
          return <li key={t.href}><Link href={t.href} aria-current={active ? 'page' : undefined} className={cn('block whitespace-nowrap py-3', active ? 'border-b-2 border-ink text-ink' : 'text-slate-deep hover:text-ink')}>{t.label}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
