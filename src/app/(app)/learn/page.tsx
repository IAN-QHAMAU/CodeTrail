import Link from 'next/link';
import { Clock, Lock, Route, Code2 } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getTrail, currentStage, nextLesson } from '@/lib/data/trail';
import { Card, ProgressBar } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { LessonStatusIcon, MasteryTag } from '@/components/lesson/status-icon';
import { CompanionNote } from '@/components/companions/companion';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Learn' };

export default async function LearnPage({ searchParams }: { searchParams: Promise<{ stage?: string }> }) {
  const { stage: stageParam } = await searchParams;
  const profile = await requireProfile();
  const trail = await getTrail(profile.id);
  const current = currentStage(trail);
  const next = nextLesson(trail);
  const selected = trail.find((s) => String(s.stage_number) === stageParam) ?? current ?? trail[0];

  if (!selected) {
    return <CompanionNote who="sprout" expression="thinking">No lessons are published yet. An admin can add them from the admin area.</CompanionNote>;
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-fern-deep">Learn</p>
          <h1 className="mt-1 text-3xl font-bold">Stage {selected.stage_number}: {selected.title}</h1>
          <p className="mt-1 text-slate-deep">{selected.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <ButtonLink href="/trail" variant="ghost" size="sm"><Route size={16} aria-hidden /> My Trail</ButtonLink>
          <ButtonLink href="/playground" variant="ghost" size="sm"><Code2 size={16} aria-hidden /> Playground</ButtonLink>
        </div>
      </header>

      <nav aria-label="Stages" className="-mx-4 mb-6 overflow-x-auto px-4">
        <ul className="flex gap-2">
          {trail.map((s) => (
            <li key={s.id}>
              <Link
                href={`/learn?stage=${s.stage_number}`}
                aria-current={s.id === selected.id ? 'page' : undefined}
                className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold', s.id === selected.id ? 'border-ink bg-ink text-paper' : 'border-line bg-card hover:border-ink/40', !s.unlocked && 'text-slate')}
              >
                {!s.unlocked && <Lock size={13} aria-label="Locked" />} Stage {s.stage_number}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Card className="mb-6 p-5">
        <div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold">{selected.completedCount} of {selected.lessonCount} lessons complete</span></div>
        <ProgressBar value={selected.lessonCount ? selected.completedCount / selected.lessonCount : 0} label="Stage progress" />
        {!selected.unlocked && <p className="mt-3 flex items-start gap-2 text-sm text-slate-deep"><Lock size={16} className="mt-0.5 shrink-0" aria-hidden /> {selected.lockReason} You can read the outline below.</p>}
      </Card>

      {selected.lessonCount === 0 && (
        <CompanionNote who="sprout" expression="thinking">Lessons for this stage are being written. The objectives and projects are on My Trail.</CompanionNote>
      )}

      <div className="space-y-6">
        {selected.modules.map((m) => (
          <section key={m.id}>
            <h2 className="mb-1 text-lg font-semibold">{m.title}</h2>
            {m.description && <p className="mb-3 text-sm text-slate-deep">{m.description}</p>}
            <Card className="divide-y divide-line">
              {m.lessons.map((l) => {
                const isNext = next?.id === l.id;
                const row = (
                  <>
                    <LessonStatusIcon status={l.status} locked={!selected.unlocked} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{l.title}</span>
                      <span className="block truncate text-sm text-slate-deep">{l.description}</span>
                    </span>
                    <MasteryTag mastery={l.mastery} />
                    {isNext && <span className="rounded-full bg-ember px-2 py-0.5 text-xs font-bold">Next</span>}
                    <span className="hidden items-center gap-1 text-sm text-slate-deep sm:flex"><Clock size={14} aria-hidden /> {l.estimated_minutes}m</span>
                  </>
                );
                return selected.unlocked ? (
                  <Link key={l.id} href={`/learn/${l.slug}`} className="flex items-center gap-3 p-4 hover:bg-paper">{row}</Link>
                ) : (
                  <div key={l.id} className="flex items-center gap-3 p-4 opacity-70">{row}</div>
                );
              })}
            </Card>
          </section>
        ))}
      </div>
    </div>
  );
}
