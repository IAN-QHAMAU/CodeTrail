import Link from 'next/link';
import { ArrowRight, CheckCircle2, Mic, PenLine, Repeat } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getLabOverview } from '@/lib/data/lab';
import { getTrail, currentStage } from '@/lib/data/trail';
import { getLabSuggestion } from '@/lib/data/suggestions';
import { CompanionNote } from '@/components/companions/companion';
import { ProgressBar } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { EXERCISE_LABEL, SPOKEN } from '@/lib/lab/meta';

export const metadata = { title: 'Communication Lab' };

export default async function LabPage() {
  const profile = await requireProfile();
  const trail = await getTrail(profile.id);
  const stage = currentStage(trail)?.stage_number ?? 1;
  const [tracks, suggestion] = await Promise.all([getLabOverview(profile.id), getLabSuggestion(profile.id, stage)]);
  const total = tracks.reduce((s, t) => s + t.lessons.length, 0);
  const done = tracks.reduce((s, t) => s + t.done, 0);

  return (
    <div>
      <header className="-mx-4 -mt-6 mb-8 bg-dusk px-4 pb-8 pt-8 md:-mx-8 md:-mt-10 md:rounded-b-[28px] md:px-8 md:pt-10">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-dusk-deep">Communication Lab</p>
        <h1 className="mt-1 max-w-2xl text-3xl font-bold md:text-4xl">Build it, then explain it.</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">Short, practical sessions on writing, speaking and working with people. Every activity has a structure to follow, a model answer and honest, rule-based feedback.</p>
        <div className="mt-5 flex max-w-md items-center gap-3">
          <ProgressBar value={total ? done / total : 0} tone="dusk" label="Lab activities tried" className="bg-white/70" />
          <span className="shrink-0 text-sm font-semibold text-dusk-deep">{done}/{total} tried</span>
        </div>
      </header>

      {suggestion ? (
        <div className="mb-10 flex flex-col gap-4 rounded-[var(--radius-card)] border border-dusk-deep/20 bg-card p-5 sm:flex-row sm:items-center">
          <CompanionNote who="echo" expression="encouraging" className="flex-1" tone="paper">
            <span className="block text-xs font-bold uppercase tracking-wider text-dusk-deep">Suggested for where you are</span>
            <span className="mt-1 block font-semibold">{suggestion.title}</span>
            <span className="block text-sm text-slate-deep">{suggestion.summary}</span>
          </CompanionNote>
          <ButtonLink href={`/lab/${suggestion.slug}`} variant="lab">Start · {suggestion.estimated_minutes} min <ArrowRight size={16} aria-hidden /></ButtonLink>
        </div>
      ) : (
        <CompanionNote who="echo" expression="celebrating" className="mb-10">You have tried every activity open to you. Going back to one you found hard is the best practice there is.</CompanionNote>
      )}

      <div className="space-y-10">
        {tracks.map((t) => (
          <section key={t.id} aria-labelledby={`track-${t.letter}`}>
            <div className="mb-3 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink font-display text-lg font-bold text-paper" aria-hidden>{t.letter}</span>
              <div>
                <h2 id={`track-${t.letter}`} className="text-xl font-semibold">{t.title}</h2>
                <p className="text-sm text-slate-deep">{t.description}</p>
              </div>
            </div>
            <ul className="grid gap-3 md:grid-cols-2">
              {t.lessons.map((l) => {
                const Icon = SPOKEN.has(l.exercise_type) ? Mic : l.exercise_type === 'rewrite' ? Repeat : PenLine;
                return (
                  <li key={l.id}>
                    <Link href={`/lab/${l.slug}`} className="flex h-full items-start gap-3 rounded-[var(--radius-card)] border border-line bg-card p-4 hover:border-dusk-deep/40">
                      <Icon size={18} className="mt-0.5 shrink-0 text-dusk-deep" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{l.title}</span>
                        <span className="mt-0.5 block text-sm text-slate-deep">{l.summary}</span>
                        <span className="mt-2 block text-xs font-semibold text-slate-deep">{EXERCISE_LABEL[l.exercise_type] ?? l.exercise_type} · {l.estimated_minutes} min{l.related_stage && l.related_stage > stage ? ` · best after Stage ${l.related_stage}` : ''}</span>
                      </span>
                      {l.best && (
                        <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs font-bold text-dusk-deep">
                          <CheckCircle2 size={16} aria-label="Tried" />
                          {l.best.score}%
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
