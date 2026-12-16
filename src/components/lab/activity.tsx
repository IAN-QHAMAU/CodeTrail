'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { ArrowLeft, Check, ChevronDown, Info, Loader2, RotateCcw, Timer, Trophy, X } from 'lucide-react';
import type { LabLesson } from '@/lib/types';
import { assess, CRITERION_LABEL, words, type LabFeedback } from '@/lib/lab/assess';
import { submitLab } from '@/app/actions/lab';
import { EXERCISE_LABEL, SPOKEN } from '@/lib/lab/meta';
import { loadDraft, saveDraft, clearDraft } from '@/lib/offline/queue';
import type { LabSubmission } from '@/lib/data/lab';
import { CompanionNote } from '@/components/companions/companion';
import { Button } from '@/components/ui/button';
import { Card, Notice, Pill } from '@/components/ui/card';
import { Recorder } from './recorder';
import { cn } from '@/lib/utils';

const BADGE: Record<string, string> = { first_lab: 'First words', five_labs: 'Finding your voice', lab_retry: 'Second draft' };

export function LabActivity({ lesson, track, submissions }: { lesson: LabLesson; track: { letter: string; title: string }; submissions: LabSubmission[] }) {
  const spoken = SPOKEN.has(lesson.exercise_type);
  const draftKey = `lab:${lesson.id}`;
  const last = submissions[submissions.length - 1] ?? null;
  const [text, setText] = useState(lesson.starter_text ?? '');
  const [checked, setChecked] = useState<number[]>([]);
  const [history, setHistory] = useState(submissions);
  const [result, setResult] = useState<{ feedback: LabFeedback; xp: number; achievements: string[]; attempt: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [showModel, setShowModel] = useState(false);
  const [timerOn, setTimerOn] = useState(false);
  const [left, setLeft] = useState(lesson.time_limit_seconds ?? 0);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = loadDraft(draftKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (d) setText(d);
  }, [draftKey]);

  useEffect(() => {
    if (!timerOn) return;
    const t = setInterval(() => setLeft((s) => (s <= 1 ? (setTimerOn(false), 0) : s - 1)), 1000);
    return () => clearInterval(t);
  }, [timerOn]);

  const count = words(text);
  const allCriteria = useMemo(() => assess(lesson, '', []).results, [lesson]);

  const update = (v: string) => {
    setText(v);
    saveDraft(draftKey, v);
  };

  const submit = () => {
    setError(null);
    if (!navigator.onLine) {
      setError('You are offline. Your draft is saved on this device; submit it when you are back online.');
      return;
    }
    start(async () => {
      const r = await submitLab(lesson.id, text, checked, (Date.now() - startedAt.current) / 60000);
      if (!r.ok) return setError(r.error);
      setResult({ feedback: r.data.feedback, xp: r.data.xp_awarded, achievements: r.data.achievements, attempt: r.data.attempt });
      setHistory((h) => [...h, { id: String(r.data.attempt), response: text, feedback: r.data.feedback, score: r.data.feedback.score, attempt_number: r.data.attempt, submitted_at: new Date().toISOString() }]);
      clearDraft(draftKey);
      setShowModel(true);
      requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    });
  };

  const tryAgain = () => {
    setResult(null);
    setChecked([]);
    setShowModel(false);
    startedAt.current = Date.now();
    setLeft(lesson.time_limit_seconds ?? 0);
  };

  const previous = result ? history[history.length - 2] ?? null : last;
  const c = lesson.content;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/lab" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-deep hover:text-ink"><ArrowLeft size={15} aria-hidden /> Communication Lab</Link>
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-dusk-deep">Track {track.letter} · {track.title}</p>
      <h1 className="mt-1 text-3xl font-bold">{lesson.title}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        <Pill tone="dusk">{EXERCISE_LABEL[lesson.exercise_type]}</Pill>
        <Pill>{lesson.estimated_minutes} min</Pill>
        {history.length > 0 && <Pill tone="ink">Best so far: {Math.max(...history.map((h) => h.score))}%</Pill>}
      </div>

      {c.intro && <CompanionNote who="echo" expression="neutral" className="mt-6">{c.intro}</CompanionNote>}

      {c.framework && (
        <section className="mt-6 rounded-[var(--radius-card)] border border-dusk-deep/20 bg-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-dusk-deep">The structure</p>
          <h2 className="mt-1 text-xl font-semibold">{c.framework.name}</h2>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {c.framework.steps.map((s, i) => (
              <li key={s} className="flex gap-3 rounded-[var(--radius-control)] bg-dusk/60 px-3 py-2.5 text-[15px]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-dusk-deep text-xs font-bold text-white">{i + 1}</span>{s}
              </li>
            ))}
          </ol>
        </section>
      )}

      {c.key_points && c.key_points.length > 0 && (
        <ul className="mt-5 space-y-1.5">{c.key_points.map((k) => <li key={k} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-dusk-deep" aria-hidden />{k}</li>)}</ul>
      )}

      {c.before && c.after && (
        <section className="mt-6 grid gap-3 md:grid-cols-2" aria-label="Before and after example">
          <figure className="rounded-[var(--radius-card)] border border-line bg-paper-deep p-4">
            <figcaption className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-deep">Before</figcaption>
            <p className="whitespace-pre-line text-[15px] text-ink-soft">{c.before}</p>
          </figure>
          <figure className="rounded-[var(--radius-card)] border border-dusk-deep/30 bg-card p-4">
            <figcaption className="mb-2 text-xs font-bold uppercase tracking-wider text-dusk-deep">After</figcaption>
            <p className="whitespace-pre-line text-[15px]">{c.after}</p>
          </figure>
          {c.why && <p className="text-sm text-slate-deep md:col-span-2"><strong className="text-ink">Why it works:</strong> {c.why}</p>}
        </section>
      )}

      <section className="mt-10" aria-labelledby="task">
        <Card className="p-5">
          <h2 id="task" className="text-lg font-semibold">Your turn</h2>
          {lesson.scenario && <p className="mt-2 text-ink-soft"><strong className="text-ink">Scenario:</strong> {lesson.scenario}</p>}
          {lesson.audience && <p className="mt-1 text-ink-soft"><strong className="text-ink">Audience:</strong> {lesson.audience}</p>}
          <p className="mt-3 rounded-[var(--radius-control)] bg-dusk/60 px-4 py-3 font-semibold">{lesson.prompt}</p>

          {lesson.time_limit_seconds && (
            <div className="mt-4 flex items-center gap-3">
              <Button size="sm" variant="ghost" onClick={() => { if (!timerOn && left === 0) setLeft(lesson.time_limit_seconds!); setTimerOn((v) => !v); }}>
                <Timer size={15} aria-hidden /> {timerOn ? 'Pause timer' : left === lesson.time_limit_seconds ? `Start ${lesson.time_limit_seconds}s timer` : left === 0 ? 'Restart timer' : 'Resume timer'}
              </Button>
              <span className={cn('font-mono text-lg font-bold', left <= 10 && timerOn && 'text-danger')} aria-live={left <= 10 ? 'polite' : 'off'}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
              {left === 0 && !timerOn && <span className="text-sm text-slate-deep">Time. Wrap up your last sentence.</span>}
            </div>
          )}

          {spoken && <div className="mt-4"><Recorder limit={lesson.time_limit_seconds} /></div>}

          <label htmlFor="response" className="mt-5 block text-sm font-semibold">
            {spoken ? 'Type the main points of what you said' : lesson.exercise_type === 'rewrite' ? 'Rewrite the message below' : 'Your response'}
          </label>
          <textarea
            id="response"
            value={text}
            onChange={(e) => update(e.target.value)}
            rows={lesson.exercise_type === 'rewrite' || (lesson.min_words ?? 0) > 80 ? 10 : 7}
            maxLength={8000}
            disabled={Boolean(result)}
            className="mt-1 w-full rounded-[var(--radius-control)] border border-line bg-paper px-3 py-2.5 text-[16px] leading-relaxed disabled:opacity-70"
          />
          <p className={cn('mt-1 text-xs', lesson.max_words && count > lesson.max_words ? 'text-danger' : 'text-slate-deep')}>
            {count} {count === 1 ? 'word' : 'words'}
            {lesson.min_words || lesson.max_words ? ` · aim for ${lesson.min_words ?? 0}${lesson.max_words ? ` to ${lesson.max_words}` : '+'}` : ''}
            {' · '}draft saved on this device
          </p>

          <details className="mt-4 rounded-[var(--radius-control)] border border-line bg-paper px-4 py-3 text-sm">
            <summary className="flex cursor-pointer items-center gap-2 font-semibold"><Info size={15} aria-hidden /> What the automatic checks look for <ChevronDown size={14} className="ml-auto" aria-hidden /></summary>
            <ul className="mt-2 space-y-1 text-slate-deep">{allCriteria.map((r) => <li key={r.id}>· {r.label} <span className="text-xs">({CRITERION_LABEL[r.criterion]})</span></li>)}</ul>
            <p className="mt-2 text-xs text-slate-deep">These rules check structure and key elements, not meaning. A response can pass them and still be unclear, which is why you also review it yourself and compare with a model answer.</p>
          </details>

          {!result && (
            <fieldset className="mt-5">
              <legend className="text-sm font-semibold">Self-review: tick what is honestly true</legend>
              <ul className="mt-2 space-y-1">
                {lesson.self_review.map((s, i) => (
                  <li key={s}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] px-2 py-1.5 hover:bg-paper">
                      <input type="checkbox" checked={checked.includes(i)} onChange={() => setChecked((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]))} className="mt-1 h-4 w-4 accent-[var(--color-dusk-deep)]" />
                      <span>{s}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}

          {error && <Notice tone="danger" className="mt-4">{error}</Notice>}
          {!result && (
            <div className="mt-5 flex justify-end">
              <Button variant="lab" size="lg" onClick={submit} disabled={pending || count === 0}>{pending && <Loader2 size={18} className="animate-spin" aria-hidden />} Get feedback</Button>
            </div>
          )}
        </Card>
      </section>

      {result && (
        <section ref={feedbackRef} className="mt-8 scroll-mt-20 space-y-5 animate-rise" aria-live="polite" aria-labelledby="fb">
          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-ink p-5 text-paper sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-4 border-dusk">
              <span className="font-display text-2xl font-bold">{result.feedback.score}</span>
              <span className="text-[10px] uppercase tracking-wider text-paper/70">of 100</span>
            </div>
            <div>
              <h2 id="fb" className="text-xl font-semibold">Attempt {result.attempt} feedback</h2>
              <p className="text-sm text-paper/80">Automatic checks {result.feedback.auto_score}% (80% of the score) · Your self-review {result.feedback.self_score}% (20%)</p>
              <p className="mt-1 text-sm text-paper/80">{result.xp > 0 ? `+${result.xp} XP` : 'Practice round, no extra XP'}{result.achievements.length > 0 && <> · <Trophy size={13} className="inline" aria-hidden /> {result.achievements.map((a) => BADGE[a] ?? a).join(', ')}</>}</p>
            </div>
          </div>

          <CompanionNote who="echo" expression={result.feedback.auto_score >= 80 ? 'celebrating' : result.feedback.auto_score >= 50 ? 'encouraging' : 'thinking'}>
            {result.feedback.auto_score >= 80 ? 'Strong structure. Now compare with the model answer: is yours as clear to the reader?' : result.feedback.auto_score >= 50 ? 'Good foundation. Fix the points below and try again; second drafts are where it gets good.' : 'Let us rebuild this one using the structure above. Every good writer rewrites.'}
          </CompanionNote>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <h3 className="mb-3 font-semibold text-fern-deep">What worked</h3>
              {result.feedback.strengths.length ? <ul className="space-y-2 text-[15px]">{result.feedback.strengths.map((s) => <li key={s} className="flex gap-2"><Check size={17} className="mt-0.5 shrink-0 text-fern-deep" aria-hidden />{s}</li>)}</ul> : <p className="text-sm text-slate-deep">None of the checks passed yet. That is fine; use the structure and try again.</p>}
            </Card>
            <Card className="p-5">
              <h3 className="mb-3 font-semibold text-ember-deep">What to improve</h3>
              {result.feedback.improvements.length ? (
                <ul className="space-y-3 text-[15px]">{result.feedback.improvements.map((s) => <li key={s.text}><p className="flex gap-2"><X size={17} className="mt-0.5 shrink-0 text-ember-deep" aria-hidden />{s.text}</p><p className="ml-6 mt-0.5 text-sm text-slate-deep">Why: {s.why}</p></li>)}</ul>
              ) : <p className="text-sm text-slate-deep">Every automatic check passed. The model answer is the next thing to compare against.</p>}
            </Card>
          </div>

          <Card className="p-5">
            <h3 className="mb-2 font-semibold">By area</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {Object.entries(groupBy(result.feedback)).map(([k, v]) => (
                <li key={k} className="flex items-center justify-between rounded-[var(--radius-control)] bg-paper px-3 py-2 text-sm">
                  <span className="font-semibold">{CRITERION_LABEL[k as keyof typeof CRITERION_LABEL]}</span>
                  <span className={cn('font-bold', v.passed === v.total ? 'text-fern-deep' : 'text-ember-deep')}>{v.passed}/{v.total}</span>
                </li>
              ))}
            </ul>
          </Card>

          {previous && previous.feedback?.results && (
            <Card className="p-5">
              <h3 className="mb-3 font-semibold">Compared with attempt {previous.attempt_number}</h3>
              <p className="mb-3 text-sm text-slate-deep">Score {previous.score} → {result.feedback.score} · {previous.feedback.words} → {result.feedback.words} words</p>
              <div className="grid gap-3 md:grid-cols-2">
                <p className="whitespace-pre-line rounded-[var(--radius-control)] bg-paper-deep p-3 text-sm text-ink-soft">{previous.response}</p>
                <p className="whitespace-pre-line rounded-[var(--radius-control)] border border-dusk-deep/30 bg-card p-3 text-sm">{text}</p>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <button type="button" onClick={() => setShowModel((v) => !v)} aria-expanded={showModel} className="flex w-full items-center justify-between font-semibold">
              Model answer <ChevronDown size={18} className={cn('transition-transform', showModel && 'rotate-180')} aria-hidden />
            </button>
            {showModel && (
              <>
                <p className="mt-3 whitespace-pre-line rounded-[var(--radius-control)] bg-dusk/60 p-4 text-[15px]">{lesson.model_answer}</p>
                <p className="mt-2 text-sm text-slate-deep">One good way to do it, not the only way. Look at how it is structured more than the exact words.</p>
              </>
            )}
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button variant="lab" onClick={tryAgain}><RotateCcw size={16} aria-hidden /> Try again</Button>
            <Link href="/lab" className="inline-flex items-center px-3 text-sm font-semibold text-slate-deep hover:text-ink">Back to the Lab</Link>
          </div>
        </section>
      )}
    </div>
  );
}

function groupBy(f: LabFeedback) {
  const out: Record<string, { passed: number; total: number }> = {};
  for (const r of f.results) {
    out[r.criterion] ??= { passed: 0, total: 0 };
    out[r.criterion].total++;
    if (r.passed) out[r.criterion].passed++;
  }
  return out;
}
