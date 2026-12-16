'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, CloudOff, Loader2 } from 'lucide-react';
import type { Exercise, ExerciseResult } from '@/lib/types';
import { submitExercise } from '@/app/actions/learning';
import { enqueue, loadDraft, saveDraft } from '@/lib/offline/queue';
import { Playground, type CheckResult } from '@/components/playground/playground';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { Notice } from '@/components/ui/card';
import { Hints, ResultFeedback } from './feedback';
import { cn } from '@/lib/utils';

export type ExerciseState = 'open' | 'resolved' | 'queued';

const TYPE_LABEL: Record<Exercise['exercise_type'], string> = {
  multiple_choice: 'Knowledge check',
  predict_output: 'Predict the output',
  fill_in_code: 'Fill in the code',
  code: 'Coding exercise',
  debug: 'Debugging challenge',
};

export function ExerciseCard({ exercise, number, previously, onState }: { exercise: Exercise; number: number; previously?: { attempts: number; correct: boolean }; onState: (id: string, s: ExerciseState) => void }) {
  const [result, setResult] = useState<ExerciseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [queued, setQueued] = useState(false);
  const [failing, setFailing] = useState<string[]>([]);
  const [choice, setChoice] = useState('');
  const [text, setText] = useState('');
  const blanks = (exercise.starter_code ?? '').split('___').length - 1;
  const [fills, setFills] = useState<string[]>(() => Array(blanks).fill(''));
  const draftKey = `ex:${exercise.id}`;
  const [code, setCode] = useState(exercise.starter_code ?? '');

  useEffect(() => {
    const d = loadDraft(draftKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (d !== null && (exercise.exercise_type === 'code' || exercise.exercise_type === 'debug')) setCode(d);
  }, [draftKey, exercise.exercise_type]);

  useEffect(() => {
    if (previously?.correct) onState(exercise.id, 'resolved');
  }, [previously?.correct, exercise.id, onState]);

  async function send(answer: unknown, clientPassed?: boolean) {
    setError(null);
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      enqueue({ kind: 'exercise', exerciseId: exercise.id, answer, clientPassed });
      setQueued(true);
      onState(exercise.id, 'queued');
      return;
    }
    setPending(true);
    const r = await submitExercise(exercise.id, answer, clientPassed);
    setPending(false);
    if (!r.ok) {
      setError('We could not check that just now. Your answer is still here; try again in a moment.');
      return;
    }
    setResult(r.data);
    if (r.data.correct || r.data.attempt >= 2) onState(exercise.id, 'resolved');
  }

  const solved = result?.correct || (previously?.correct && !result);

  return (
    <section className={cn('rounded-[var(--radius-card)] border bg-card p-5', solved ? 'border-fern/60' : 'border-line')} aria-labelledby={`ex-${exercise.id}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-fern-deep">{TYPE_LABEL[exercise.exercise_type]} · {number}</p>
        {solved && <span className="inline-flex items-center gap-1 text-sm font-semibold text-fern-deep"><CheckCircle2 size={16} aria-hidden /> Done</span>}
      </div>
      <h3 id={`ex-${exercise.id}`} className="whitespace-pre-line text-[17px] font-semibold leading-snug">{exercise.instructions}</h3>

      {(exercise.exercise_type === 'multiple_choice') && (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (choice) void send(choice); }}>
          <fieldset className="grid gap-2">
            <legend className="sr-only">Choose one answer</legend>
            {(exercise.options ?? []).map((o) => (
              <label key={o.id} className={cn('flex cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-4 py-3 transition-colors', choice === o.id ? 'border-ink bg-paper' : 'border-line hover:border-ink/40')}>
                <input type="radio" name={`mc-${exercise.id}`} value={o.id} checked={choice === o.id} onChange={() => setChoice(o.id)} className="h-4 w-4 accent-[#17212B]" />
                <span>{o.text}</span>
              </label>
            ))}
          </fieldset>
          <Button type="submit" variant="secondary" className="mt-4" disabled={!choice || pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Check answer</Button>
        </form>
      )}

      {exercise.exercise_type === 'predict_output' && (
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send(text.trim()); }}>
          <label htmlFor={`po-${exercise.id}`} className="sr-only">Your answer</label>
          <Input id={`po-${exercise.id}`} value={text} onChange={(e) => setText(e.target.value)} placeholder="Your answer" className="max-w-xs font-mono" autoComplete="off" />
          <Button type="submit" variant="secondary" disabled={!text.trim() || pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Check</Button>
        </form>
      )}

      {exercise.exercise_type === 'fill_in_code' && (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); void send(fills.map((f) => f.trim())); }}>
          <pre className="overflow-x-auto rounded-[var(--radius-control)] border border-line bg-paper px-4 py-3 font-mono text-[14px] leading-8">
            {(exercise.starter_code ?? '').split('___').map((part, i, arr) => (
              <span key={i}>
                {part}
                {i < arr.length - 1 && (
                  <input
                    aria-label={`Blank ${i + 1}`}
                    value={fills[i]}
                    onChange={(e) => setFills((f) => f.map((v, j) => (j === i ? e.target.value : v)))}
                    className="mx-0.5 w-28 rounded border border-ember bg-ember-soft px-1.5 py-0.5 font-mono text-[14px] focus:border-ink focus:outline-none"
                    autoComplete="off"
                    spellCheck={false}
                  />
                )}
              </span>
            ))}
          </pre>
          <Button type="submit" variant="secondary" className="mt-4" disabled={fills.some((f) => !f.trim()) || pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Check</Button>
        </form>
      )}

      {(exercise.exercise_type === 'code' || exercise.exercise_type === 'debug') && (
        <div className="mt-4">
          <Playground
            code={code}
            onCode={(v) => { setCode(v); saveDraft(draftKey, v); }}
            language={(exercise.language ?? 'html') as 'html'}
            starter={exercise.starter_code ?? ''}
            checks={exercise.checks ?? []}
            checking={pending}
            label={`Code for exercise ${number}`}
            onChecked={(r: { results: CheckResult[]; error: string | null } | null) => {
              if (!r) {
                setFailing(['Your code did not finish running. Check for a loop that never ends, then try again.']);
                return;
              }
              const fails = r.results.filter((x) => !x.ok).map((x) => x.message);
              if (r.error) fails.unshift(`Your code has an error: ${r.error}`);
              setFailing(fails);
              void send({ code }, fails.length === 0);
            }}
          />
        </div>
      )}

      {!result && !solved && <Hints hints={exercise.hints} />}
      {queued && <Notice tone="ember" className="mt-4"><span className="inline-flex items-center gap-2"><CloudOff size={16} aria-hidden /> Saved on this device. We will check it when you are back online.</span></Notice>}
      {error && <Notice tone="danger" className="mt-4">{error}</Notice>}
      <ResultFeedback result={result} hints={exercise.hints} language={exercise.language} failing={result && !result.correct ? failing : undefined} />
      {result && !result.correct && result.attempt < 2 && <p className="mt-3 text-sm text-slate-deep">Have another go. After two tries the full explanation and a sample solution appear.</p>}
    </section>
  );
}
