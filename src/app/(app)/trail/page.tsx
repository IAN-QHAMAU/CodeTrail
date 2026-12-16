import Link from 'next/link';
import { Check, Lock, ArrowRight, Clock, Hammer, Target } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getTrail, currentStage } from '@/lib/data/trail';
import { ProgressBar, Pill } from '@/components/ui/card';
import { cn, plural } from '@/lib/utils';

export const metadata = { title: 'My Trail' };

export default async function TrailPage() {
  const profile = await requireProfile();
  const trail = await getTrail(profile.id);
  const current = currentStage(trail);

  return (
    <div>
      <header className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-fern-deep">My Trail</p>
        <h1 className="mt-1 text-3xl font-bold">Six stages, at your pace</h1>
        <p className="mt-2 max-w-2xl text-slate-deep">The months are a guide, not a deadline. Each stage opens when you finish the lessons before it, and you can always go back.</p>
      </header>

      <ol className="relative space-y-6 before:absolute before:bottom-6 before:left-[23px] before:top-6 before:w-[3px] before:rounded-full before:bg-[repeating-linear-gradient(to_bottom,#79CBA4_0_6px,transparent_6px_12px)] md:before:left-[27px]">
        {trail.map((s) => {
          const done = s.lessonCount > 0 && s.completedCount === s.lessonCount;
          const isCurrent = current?.id === s.id;
          const projectsDone = s.projects.filter((p) => p.submission?.completion_status === 'submitted').length;
          return (
            <li key={s.id} className="relative flex gap-4 md:gap-6">
              <span
                className={cn(
                  'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] font-display text-lg font-bold md:h-14 md:w-14',
                  done ? 'border-ink bg-fern text-ink' : isCurrent ? 'border-ink bg-ember text-ink' : s.unlocked ? 'border-ink bg-card' : 'border-line bg-paper-deep text-slate',
                )}
                aria-hidden
              >
                {done ? <Check size={22} strokeWidth={3} /> : s.unlocked ? s.stage_number : <Lock size={18} />}
              </span>

              <article className={cn('flex-1 rounded-[var(--radius-card)] border bg-card p-5 md:p-6', isCurrent ? 'border-ink shadow-[var(--shadow-raised)]' : 'border-line', !s.unlocked && 'bg-paper')}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-deep">Stage {s.stage_number} · Month {s.stage_number}</p>
                    <h2 className="mt-1 text-xl font-bold">{s.title}</h2>
                    <p className="text-slate-deep">{s.subtitle}</p>
                  </div>
                  {isCurrent && <Pill tone="ember">You are here</Pill>}
                  {done && <Pill tone="fern">Complete</Pill>}
                </div>

                <p className="mt-3 text-[15px]">{s.description}</p>

                {s.unlocked ? (
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-sm"><span>{s.completedCount} of {s.lessonCount} lessons</span><span className="text-slate-deep">{projectsDone} of {s.projects.length} projects</span></div>
                    <ProgressBar value={s.lessonCount ? s.completedCount / s.lessonCount : 0} label={`Stage ${s.stage_number} progress`} />
                  </div>
                ) : (
                  <p className="mt-4 flex items-start gap-2 rounded-[var(--radius-control)] bg-paper-deep px-3 py-2 text-sm text-slate-deep"><Lock size={16} className="mt-0.5 shrink-0" aria-hidden /> {s.lockReason}</p>
                )}

                <details className="group mt-4">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-fern-deep [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Show objectives, projects and requirements</span>
                    <span className="hidden group-open:inline">Hide details</span>
                  </summary>
                  <div className="mt-4 grid gap-5 md:grid-cols-3">
                    <div>
                      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold"><Target size={15} aria-hidden /> You will learn to</h3>
                      <ul className="space-y-1.5 text-sm text-ink-soft">{s.learning_objectives.map((o) => <li key={o}>{o}</li>)}</ul>
                    </div>
                    <div>
                      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold"><Hammer size={15} aria-hidden /> Projects</h3>
                      <ul className="space-y-1.5 text-sm">
                        {s.projects.map((p) => (
                          <li key={p.id} className="flex items-center gap-1.5">
                            {p.submission?.completion_status === 'submitted' ? <Check size={14} className="text-fern-deep" aria-label="Submitted" /> : <span className="h-1.5 w-1.5 rounded-full bg-slate" aria-hidden />}
                            <Link href={`/build/${p.slug}`} className="hover:underline">{p.title}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="mb-2 text-sm font-bold">To complete this stage</h3>
                      <ul className="space-y-1.5 text-sm text-ink-soft">{s.completion_requirements.map((r) => <li key={r}>{r}</li>)}</ul>
                      <p className="mt-3 flex items-center gap-1 text-sm text-slate-deep"><Clock size={14} aria-hidden /> About {plural(s.estimated_weeks, 'week')}</p>
                    </div>
                  </div>
                </details>

                {s.unlocked && (
                  <Link href={`/learn?stage=${s.stage_number}`} className="mt-4 inline-flex items-center gap-1 text-sm font-bold hover:underline">
                    {done ? 'Revisit lessons' : 'Open lessons'} <ArrowRight size={15} aria-hidden />
                  </Link>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
