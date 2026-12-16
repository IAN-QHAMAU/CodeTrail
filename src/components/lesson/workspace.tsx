'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, CloudOff, Loader2, MessagesSquare, Newspaper, Trophy } from 'lucide-react';
import type { Block, Exercise, Lesson } from '@/lib/types';
import { startLesson, completeLesson, type CompletionResult } from '@/app/actions/learning';
import { enqueue } from '@/lib/offline/queue';
import { BlockView } from './blocks';
import { ExerciseCard, type ExerciseState } from './exercise';
import { CompanionNote, type Expression } from '@/components/companions/companion';
import { Button, ButtonLink } from '@/components/ui/button';
import { Notice, ProgressBar } from '@/components/ui/card';
import { MASTERY_LABEL, MASTERY_HELP } from '@/lib/learning/levels';
import type { Mastery } from '@/lib/types';

const INTRO: Record<Lesson['companion'], { line: string; expression: Expression }> = {
  sprout: { line: 'One idea at a time. Read, try, and ask for a hint whenever you want one.', expression: 'encouraging' },
  pixel: { line: 'This one is hands-on. Break things freely; the reset button is right there.', expression: 'encouraging' },
  byte: { line: 'If something goes wrong, that is normal. We will work out why together.', expression: 'neutral' },
};

const ACHIEVEMENT_NAMES: Record<string, string> = { first_lesson: 'First step', ten_lessons: 'Finding your stride', first_revision: 'It stuck' };

export function LessonWorkspace({
  lesson, blocks, exercises, attempts, status, stageNumber, moduleTitle, prev, next, links, revise,
}: {
  lesson: Lesson;
  blocks: Block[];
  exercises: Exercise[];
  attempts: Record<string, { attempts: number; correct: boolean }>;
  status: 'not_started' | 'started' | 'completed';
  stageNumber: number;
  moduleTitle: string;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
  links: { message: string; href: string; kind: 'lab' | 'article' }[];
  revise: boolean;
}) {
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);
  const [states, setStates] = useState<Record<string, ExerciseState>>({});
  const [completing, setCompleting] = useState(false);
  const [completion, setCompletion] = useState<CompletionResult | null>(null);
  const [queued, setQueued] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'completed' && navigator.onLine) void startLesson(lesson.id);
  }, [lesson.id, status]);

  const onState = useCallback((id: string, s: ExerciseState) => setStates((prev) => (prev[id] === s ? prev : { ...prev, [id]: s })), []);
  const done = useMemo(() => exercises.filter((e) => states[e.id] === 'resolved' || states[e.id] === 'queued').length, [exercises, states]);
  const allDone = done === exercises.length;
  const byOrder = useMemo(() => new Map(exercises.map((e) => [e.exercise_order, e])), [exercises]);

  async function finish() {
    setError(null);
    const minutes = Math.min(Math.max((Date.now() - started.current) / 60000, 1), 120);
    if (!navigator.onLine) {
      enqueue({ kind: 'complete_lesson', lessonId: lesson.id, minutes });
      setQueued(true);
      return;
    }
    setCompleting(true);
    const r = await completeLesson(lesson.id, minutes);
    setCompleting(false);
    if (!r.ok) {
      setError('We could not save your progress just now. Please try again.');
      return;
    }
    setCompletion(r.data);
  }

  const intro = INTRO[lesson.companion];

  return (
    <article className="mx-auto max-w-3xl">
      <nav className="mb-4 flex items-center gap-2 text-sm text-slate-deep" aria-label="Breadcrumb">
        <Link href={`/learn?stage=${stageNumber}`} className="hover:text-ink hover:underline">Stage {stageNumber}</Link>
        <span aria-hidden>/</span>
        <span className="truncate">{moduleTitle}</span>
      </nav>

      <header className="sticky top-[57px] z-20 -mx-4 mb-6 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:top-0 md:-mx-8 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="truncate text-lg font-bold md:text-xl">{lesson.title}</h1>
          <span className="flex shrink-0 items-center gap-1 text-sm text-slate-deep"><Clock size={14} aria-hidden /> {lesson.estimated_minutes} min</span>
        </div>
        {exercises.length > 0 && (
          <div className="mt-2 flex items-center gap-3">
            <ProgressBar value={done / exercises.length} label="Exercises completed" className="flex-1" />
            <span className="text-xs font-semibold text-slate-deep">{done}/{exercises.length} practice</span>
          </div>
        )}
      </header>

      {revise && status === 'completed' ? (
        <CompanionNote who="sprout" expression="encouraging" className="mb-8">Revision time. Skim the lesson, redo the practice, then mark it reviewed. This is how it sticks.</CompanionNote>
      ) : (
        <CompanionNote who={lesson.companion} expression={intro.expression} className="mb-8">{intro.line}</CompanionNote>
      )}

      {lesson.description && <p className="mb-8 text-lg text-ink-soft">{lesson.description}</p>}

      <div className="space-y-8">
        {blocks.map((b) => {
          if (b.block_type === 'exercise') {
            const ex = byOrder.get(Number((b.content as { ref?: number }).ref));
            return ex ? <ExerciseCard key={b.id} exercise={ex} number={ex.exercise_order} previously={attempts[ex.id]} onState={onState} /> : null;
          }
          return <BlockView key={b.id} block={b} />;
        })}
      </div>

      <section className="mt-12 rounded-[var(--radius-card)] border border-line bg-card p-6" aria-live="polite">
        {completion ? (
          <div className="space-y-5 animate-rise">
            <CompanionNote who="sprout" expression="celebrating">
              {completion.revision ? 'Revision done. Spacing it out like this is what makes it stick.' : completion.xp_awarded > 0 ? `Lesson complete! +${completion.xp_awarded} XP.` : 'Reviewed again. Revisiting is always worth it.'}
            </CompanionNote>
            <div className="rounded-[var(--radius-control)] bg-paper px-4 py-3">
              <p className="text-sm font-bold">Mastery: {MASTERY_LABEL[completion.mastery as Mastery]}</p>
              <p className="text-sm text-slate-deep">{MASTERY_HELP[completion.mastery as Mastery]} {completion.mastery !== 'confident' && 'A short revision will come back in a day or two.'}</p>
            </div>
            {completion.achievements.length > 0 && (
              <p className="flex items-center gap-2 font-semibold"><Trophy size={18} className="text-ember-deep" aria-hidden /> New achievement: {completion.achievements.map((a) => ACHIEVEMENT_NAMES[a] ?? a).join(', ')}</p>
            )}
            {links.length > 0 && (
              <ul className="space-y-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={`flex items-center gap-3 rounded-[var(--radius-control)] border px-4 py-3 text-[15px] hover:border-ink/40 ${l.kind === 'lab' ? 'border-dusk-deep/20 bg-dusk' : 'border-line bg-paper'}`}>
                      {l.kind === 'lab' ? <MessagesSquare size={18} className="shrink-0 text-dusk-deep" aria-hidden /> : <Newspaper size={18} className="shrink-0" aria-hidden />}
                      <span className="flex-1">{l.message}</span>
                      <ArrowRight size={16} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-3">
              {next ? <ButtonLink href={`/learn/${next.slug}`} variant="primary">Next: {next.title} <ArrowRight size={18} aria-hidden /></ButtonLink> : <ButtonLink href="/build" variant="primary">Go build something <ArrowRight size={18} aria-hidden /></ButtonLink>}
              <ButtonLink href="/home" variant="ghost">Back home</ButtonLink>
            </div>
          </div>
        ) : queued ? (
          <Notice tone="ember"><span className="inline-flex items-center gap-2"><CloudOff size={16} aria-hidden /> Saved on this device. Your completion will sync when you are back online.</span></Notice>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{allDone ? (status === 'completed' ? 'Ready to mark this reviewed?' : 'Ready to finish?') : 'Finish the practice to complete this lesson'}</p>
              <p className="text-sm text-slate-deep">{allDone ? 'Your progress and XP are saved to your account.' : `${exercises.length - done} practice ${exercises.length - done === 1 ? 'item' : 'items'} left. Two honest tries count, even if they are not right.`}</p>
            </div>
            <Button variant="primary" size="lg" onClick={finish} disabled={!allDone || completing}>
              {completing && <Loader2 size={18} className="animate-spin" aria-hidden />}
              {status === 'completed' ? 'Mark reviewed' : 'Complete lesson'}
            </Button>
          </div>
        )}
        {error && <Notice tone="danger" className="mt-4">{error}</Notice>}
      </section>

      <nav className="mt-8 flex justify-between gap-3" aria-label="Lesson navigation">
        {prev ? <ButtonLink href={`/learn/${prev.slug}`} variant="quiet" size="sm"><ArrowLeft size={16} aria-hidden /> {prev.title}</ButtonLink> : <span />}
        {next && !completion ? <ButtonLink href={`/learn/${next.slug}`} variant="quiet" size="sm">{next.title} <ArrowRight size={16} aria-hidden /></ButtonLink> : <span />}
      </nav>
    </article>
  );
}
