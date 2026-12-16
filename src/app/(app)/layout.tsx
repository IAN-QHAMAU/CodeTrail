import Link from 'next/link';
import { Flame } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { SideNav, BottomNav } from '@/components/shell/nav';
import { NetworkStatus } from '@/components/shell/network-status';
import { QueueRunner } from '@/components/shell/queue-runner';
import { Logo } from '@/components/ui/logo';
import { Companion } from '@/components/companions/companion';
import { levelFromXp } from '@/lib/learning/levels';
import { signOut } from '@/app/actions/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  const { level } = levelFromXp(profile.total_xp);
  const name = profile.display_name ?? 'Learner';

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-card px-4 py-5 md:flex">
        <Link href="/home" className="mb-8 px-2" aria-label="CodeTrail home"><Logo /></Link>
        <SideNav isAdmin={profile.role === 'admin'} />
        <div className="mt-auto rounded-[var(--radius-card)] border border-line bg-paper p-3">
          <div className="flex items-center gap-3">
            <Companion who={profile.avatar ?? 'sprout'} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{name}</p>
              <p className="text-sm text-slate-deep">Level {level} · {profile.total_xp} XP</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2 text-sm">
            <Link href="/settings" className="font-semibold text-slate-deep hover:text-ink">Settings</Link>
            <span className="text-line">|</span>
            <form action={signOut}><button className="font-semibold text-slate-deep hover:text-ink">Sign out</button></form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <NetworkStatus />
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/home" aria-label="CodeTrail home"><Logo className="text-base" /></Link>
          <Link href="/progress" className="flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-sm font-bold">
            <Flame size={15} className="text-ember-deep" aria-hidden /> Lv {level}
          </Link>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-10">
          {children}
        </main>
      </div>
      <BottomNav />
      <QueueRunner />
    </div>
  );
}
