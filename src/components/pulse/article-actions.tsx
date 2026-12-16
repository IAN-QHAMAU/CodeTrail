'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { markArticleRead, submitQuiz, type QuizResult } from '@/app/actions/pulse';
import type { QuizQuestion } from '@/lib/data/pulse';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/card';
import { CompanionNote } from '@/components/companions/companion';
import { cn } from '@/lib/utils';

export function MarkRead({ articleId, initial }: { articleId: string; initial: boolean }) {
  const [read, setRead] = useState(initial);
  const [xp, setXp] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (read) {
    return <p className="inline-flex items-center gap-2 font-semibold text-fern-deep" role="status"><CheckCircle2 size={18} aria-hidden /> Read{xp > 0 && ` · +${xp} XP`}</p>;
  }
  return (
    <div>
      <Button variant="secondary" disabled={pending} onClick={() => start(async () => {
        const r = await markArticleRead(articleId);
        if (!r.ok) return setError('Could not save just now. Try again in a moment.');
        setRead(true);
        setXp(r.data.xp_awarded);
      })}>
        {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} I&apos;ve read this
      </Button>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

export function Quiz({ articleId, questions, last }: { articleId: string; questions: QuizQuestion[]; last: { score: number; total: number } | null }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const complete = questions.every((q) => answers[q.id]);

  const submit = () =>
    start(async () => {
      setError(null);
      const r = await submitQuiz(articleId, answers);
      if (!r.ok) return setError('Could not check your answers just now. Try again in a moment.');
      setResult(r.data);
    });

  return (
    <div className="space-y-5">
      {last && !result && <p className="text-sm text-slate-deep">Last time: {last.score} of {last.total}. Try again any time.</p>}
      {questions.map((q, qi) => {
        const r = result?.results[q.id];
        return (
          <fieldset key={q.id}>
            <legend className="mb-2 font-semibold">{qi + 1}. {q.question}</legend>
            <div className="space-y-2">
              {q.options.map((o) => {
                const chosen = answers[q.id] === o.id;
                const correct = r && r.correct_option === o.id;
                const wrong = r && chosen && !r.correct;
                return (
                  <label key={o.id} className={cn('flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border px-3 py-2.5 text-[15px]', correct ? 'border-fern bg-mint' : wrong ? 'border-danger/40 bg-danger-soft' : chosen ? 'border-ink bg-paper' : 'border-line bg-card hover:border-ink/30', result && 'cursor-default')}>
                    <input type="radio" name={q.id} value={o.id} checked={chosen} disabled={Boolean(result)} onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))} className="mt-1 accent-[var(--color-ink)]" />
                    <span>{o.text}</span>
                  </label>
                );
              })}
            </div>
            {r && <p className="mt-2 text-sm text-ink-soft"><strong>{r.correct ? 'Right.' : 'Not quite.'}</strong> {r.explanation}</p>}
          </fieldset>
        );
      })}
      {error && <Notice tone="danger">{error}</Notice>}
      {result ? (
        <div className="flex flex-wrap items-center gap-4">
          <CompanionNote who="flux" expression={result.score === result.total ? 'celebrating' : 'encouraging'} size={44} className="flex-1">
            {result.score} of {result.total}.{result.xp_awarded > 0 && ` +${result.xp_awarded} XP.`} {result.score === result.total ? 'You understood it.' : 'Read the explanations above; they are the useful part.'}
          </CompanionNote>
          <Button variant="ghost" size="sm" onClick={() => { setResult(null); setAnswers({}); }}>Try again</Button>
        </div>
      ) : (
        <Button variant="secondary" onClick={submit} disabled={!complete || pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Check answers</Button>
      )}
    </div>
  );
}
