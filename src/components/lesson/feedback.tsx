'use client';

import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import type { ExerciseResult } from '@/lib/types';
import { CompanionNote } from '@/components/companions/companion';
import { CodeBlock } from '@/components/ui/code-block';
import { Button } from '@/components/ui/button';

/** Progressive hints: one at a time, only when asked. */
export function Hints({ hints, autoReveal = 0 }: { hints: string[]; autoReveal?: number }) {
  const [shown, setShown] = useState(0);
  const visible = Math.max(shown, Math.min(autoReveal, hints.length));
  if (!hints.length) return null;
  return (
    <div className="mt-3 space-y-2">
      {hints.slice(0, visible).map((h, i) => (
        <p key={i} className="flex gap-2 rounded-[var(--radius-control)] border border-ember/40 bg-ember-soft px-3 py-2 text-sm">
          <Lightbulb size={16} className="mt-0.5 shrink-0 text-ember-deep" aria-hidden />
          <span><strong>Hint {i + 1}:</strong> {h}</span>
        </p>
      ))}
      {visible < hints.length && (
        <Button variant="quiet" size="sm" onClick={() => setShown(visible + 1)}>
          <Lightbulb size={15} aria-hidden /> {visible === 0 ? 'Show a hint' : 'Another hint'}
        </Button>
      )}
    </div>
  );
}

export function ResultFeedback({ result, hints, language, failing }: { result: ExerciseResult | null; hints: string[]; language?: string | null; failing?: string[] }) {
  if (!result) return null;
  if (result.correct) {
    return (
      <div className="mt-4 space-y-3" aria-live="polite">
        <CompanionNote who="pixel" expression="celebrating" size={48}>
          {result.xp_awarded > 0 ? `That's it. +${result.xp_awarded} XP.` : 'Correct.'}
        </CompanionNote>
        {result.explanation && <p className="rounded-[var(--radius-control)] bg-mint px-4 py-3 text-[15px]"><strong>Why:</strong> {result.explanation}</p>}
      </div>
    );
  }
  return (
    <div className="mt-4 space-y-3" aria-live="polite">
      <CompanionNote who="byte" expression={result.attempt >= 2 ? 'thinking' : 'concerned'} size={48}>
        {result.feedback ?? (failing?.length ? 'Close. A few checks are not passing yet.' : 'Not quite. Let\'s look at why.')}
      </CompanionNote>
      {failing && failing.length > 0 && (
        <ul className="space-y-1 rounded-[var(--radius-control)] border border-line bg-paper px-4 py-3 text-sm">
          {failing.map((f) => <li key={f} className="flex gap-2"><span className="text-danger" aria-hidden>✕</span>{f}</li>)}
        </ul>
      )}
      {result.explanation && <p className="rounded-[var(--radius-control)] bg-paper-deep px-4 py-3 text-[15px]"><strong>Explanation:</strong> {result.explanation}</p>}
      {!result.explanation && <Hints hints={hints} autoReveal={Math.min(result.attempt, hints.length)} />}
      {result.solution && (
        <details className="rounded-[var(--radius-control)] border border-line">
          <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">Show a sample solution</summary>
          <div className="p-3"><CodeBlock code={result.solution} language={language ?? 'html'} /></div>
        </details>
      )}
    </div>
  );
}
