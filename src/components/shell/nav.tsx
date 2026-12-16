'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Route, BookOpen, Hammer, MessagesSquare, Newspaper, ChartNoAxesColumn, Shield, UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';

const MAIN = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/trail', label: 'My Trail', icon: Route },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/build', label: 'Build', icon: Hammer },
  { href: '/lab', label: 'Communication Lab', icon: MessagesSquare, tone: 'dusk' },
  { href: '/pulse', label: 'Tech Pulse', icon: Newspaper },
  { href: '/progress', label: 'My Progress', icon: ChartNoAxesColumn },
];

const MOBILE = [
  { href: '/home', label: 'Home', icon: Home, match: ['/home'] },
  { href: '/learn', label: 'Learn', icon: BookOpen, match: ['/learn', '/trail', '/playground'] },
  { href: '/lab', label: 'Lab', icon: MessagesSquare, match: ['/lab'] },
  { href: '/pulse', label: 'Pulse', icon: Newspaper, match: ['/pulse'] },
  { href: '/progress', label: 'Me', icon: UserRound, match: ['/progress', '/build', '/settings'] },
];

const isActive = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function SideNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {MAIN.map(({ href, label, icon: Icon, tone }) => {
        const active = isActive(path, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-[15px] font-semibold transition-colors',
              active ? (tone === 'dusk' ? 'bg-dusk text-dusk-deep' : 'bg-mint text-fern-deep') : 'text-ink-soft hover:bg-paper-deep',
            )}
          >
            <Icon size={19} strokeWidth={1.75} aria-hidden />
            {label}
          </Link>
        );
      })}
      {isAdmin && (
        <Link href="/admin" aria-current={isActive(path, '/admin') ? 'page' : undefined} className={cn('mt-4 flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-[15px] font-semibold', isActive(path, '/admin') ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper-deep')}>
          <Shield size={19} strokeWidth={1.75} aria-hidden /> Admin
        </Link>
      )}
    </nav>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {MOBILE.map(({ href, label, icon: Icon, match }) => {
          const active = match.some((m) => isActive(path, m));
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? 'page' : undefined} className={cn('flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold', active ? 'text-ink' : 'text-slate-deep')}>
                <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition-colors', active && (href === '/lab' ? 'bg-dusk' : 'bg-mint'))}>
                  <Icon size={20} strokeWidth={active ? 2.1 : 1.75} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
