'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { ArrowLeft, Check, Flag, Lightbulb, Loader2, Trophy } from 'lucide-react';
import type { Project, ProjectSubmission } from '@/lib/types';
import { saveProject, submitProject, type ProjectDraft } from '@/app/actions/projects';
import { Button } from '@/components/ui/button';
import { Card, Notice, Pill, ProgressBar } from '@/components/ui/card';
import { CompanionNote } from '@/components/companions/companion';
import { SKILL_LABEL } from '@/lib/learning/levels';
import { cn } from '@/lib/utils';

const REFLECTION_PROMPTS = ['What does it do, in one sentence?', 'What was the hardest part, and how did you get past it?', 'What would you improve with another day?'];

export function ProjectWorkshop({ project, submission, stageNumber, stageTitle }: { project: Project; submission: ProjectSubmission | null; stageNumber: number; stageTitle: string }) {
  const [draft, setDraft] = useState<ProjectDraft>({
    projectId: project.id,
    projectUrl: submission?.project_url ?? '',
    repoUrl: submission?.repo_url ?? '',
    description: submission?.description ?? '',
    reflection: submission?.reflection ?? '',
    checklist: submission?.checklist ?? [],
  });
  const [submitted, setSubmitted] = useState(submission?.completion_status === 'submitted');
  const [message, setMessage] = useState<{ tone: 'fern' | 'danger'; text: string } | null>(null);
  const [reward, setReward] = useState<{ xp_awarded: number; achievements: string[] } | null>(null);
  const [saving, startSave] = useTransition();
  const [sending, startSubmit] = useTransition();
  const [showHints, setShowHints] = useState(false);

  const set = <K extends keyof ProjectDraft>(k: K, v: ProjectDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setMessage(null);
  };
  const toggle = (i: number) => set('checklist', draft.checklist.includes(i) ? draft.checklist.filter((x) => x !== i) : [...draft.checklist, i]);

  const reflectionOk = draft.reflection.trim().length >= 40;
  const linkOk = Boolean(draft.projectUrl.trim() || draft.repoUrl.trim());
  const allTicked = project.requirements.every((_, i) => draft.checklist.includes(i));
  const ready = reflectionOk && linkOk && allTicked;

  const save = () =>
    startSave(async () => {
      const r = await saveProject(draft);
      setMessage(r.ok ? { tone: 'fern', text: 'Saved to your account.' } : { tone: 'danger', text: r.error });
    });

  const submit = () =>
    startSubmit(async () => {
      const r = await submitProject(draft);
      if (!r.ok) return setMessage({ tone: 'danger', text: r.error });
      setSubmitted(true);
      setReward(r.data);
      setMessage(null);
    });

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/build" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-deep hover:text-ink"><ArrowLeft size={15} aria-hidden /> All projects</Link>
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-fern-deep">Stage {stageNumber} · {stageTitle}</p>
      <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold">{project.is_final && <Flag className="text-ember-deep" aria-label="Final project" />}{project.title}</h1>
      <p className="mt-3 text-lg text-ink-soft">{project.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill>About {project.estimated_hours} hours</Pill>
        <Pill>{project.difficulty}</Pill>
        {project.skills.map((s) => <Pill key={s} tone="fern">{SKILL_LABEL[s] ?? s}</Pill>)}
        {submitted && <Pill tone="ink"><Check size={12} aria-hidden /> Submitted</Pill>}
      </div>

      {reward && (
        <div className="mt-6 animate-rise">
          <CompanionNote who="pixel" expression="celebrating">
            {reward.xp_awarded > 0 ? `Shipped! +${reward.xp_awarded} XP. ` : 'Updated. '}
            This is now in your portfolio.{reward.achievements.length > 0 && ' You also earned a new achievement.'}
          </CompanionNote>
          {reward.achievements.length > 0 && <p className="mt-2 flex items-center gap-2 text-sm font-semibold"><Trophy size={16} className="text-ember-deep" aria-hidden /> Check My Progress to see it.</p>}
        </div>
      )}

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">What you will practise</h2>
          <ul className="space-y-2 text-[15px]">{project.objectives.map((o) => <li key={o} className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fern-deep" aria-hidden />{o}</li>)}</ul>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Suggested milestones</h2>
          <ol className="space-y-2 text-[15px]">{project.milestones.map((m, i) => <li key={m} className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-paper">{i + 1}</span>{m}</li>)}</ol>
        </Card>
      </section>

      <section className="mt-6">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-semibold">Requirements checklist</h2>
            <span className="text-sm text-slate-deep">{draft.checklist.length}/{project.requirements.length}</span>
          </div>
          <ProgressBar value={project.requirements.length ? draft.checklist.length / project.requirements.length : 0} label="Requirements ticked" className="mb-4" />
          <ul className="space-y-1">
            {project.requirements.map((r, i) => {
              const on = draft.checklist.includes(i);
              return (
                <li key={r}>
                  <label className={cn('flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] px-2 py-2 hover:bg-paper', on && 'text-ink')}>
                    <input type="checkbox" checked={on} onChange={() => toggle(i)} className="mt-1 h-4 w-4 accent-[var(--color-fern-deep)]" />
                    <span className={cn(on && 'line-through decoration-fern-deep/60')}>{r}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-slate-deep">Tick each one honestly once your project actually does it. Nobody checks this but you, which is the point.</p>
        </Card>
      </section>

      {project.hints.length > 0 && (
        <div className="mt-4">
          <button type="button" onClick={() => setShowHints((v) => !v)} aria-expanded={showHints} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-deep hover:text-ink">
            <Lightbulb size={16} aria-hidden /> {showHints ? 'Hide hints' : 'Stuck? Show hints'}
          </button>
          {showHints && <ul className="mt-3 space-y-2 rounded-[var(--radius-card)] border border-line bg-mint/50 p-4 text-[15px]">{project.hints.map((h) => <li key={h}>{h}</li>)}</ul>}
        </div>
      )}

      <section className="mt-8">
        <Card className="space-y-5 p-5">
          <h2 className="font-semibold">Share it</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Live link</span>
              <input type="url" inputMode="url" value={draft.projectUrl} onChange={(e) => set('projectUrl', e.target.value)} placeholder="https://your-name.github.io/project" className="w-full rounded-[var(--radius-control)] border border-line bg-paper px-3 py-2.5" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Code link (optional)</span>
              <input type="url" inputMode="url" value={draft.repoUrl} onChange={(e) => set('repoUrl', e.target.value)} placeholder="https://github.com/you/project" className="w-full rounded-[var(--radius-control)] border border-line bg-paper px-3 py-2.5" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Short description</span>
            <textarea value={draft.description} onChange={(e) => set('description', e.target.value)} rows={2} maxLength={2000} placeholder="A recipe page for my mum's jollof rice, with a shopping list." className="w-full rounded-[var(--radius-control)] border border-line bg-paper px-3 py-2.5" />
          </label>
          <div>
            <label htmlFor="reflection" className="mb-1 block text-sm font-semibold">Reflection</label>
            <p className="mb-2 text-sm text-slate-deep">Explaining what you built is half the skill. Try these:</p>
            <ul className="mb-2 flex flex-wrap gap-2">{REFLECTION_PROMPTS.map((q) => <li key={q} className="rounded-full bg-dusk px-3 py-1 text-xs font-semibold text-dusk-deep">{q}</li>)}</ul>
            <textarea id="reflection" value={draft.reflection} onChange={(e) => set('reflection', e.target.value)} rows={5} maxLength={3000} className="w-full rounded-[var(--radius-control)] border border-line bg-paper px-3 py-2.5" />
            <p className={cn('mt-1 text-xs', reflectionOk ? 'text-fern-deep' : 'text-slate-deep')}>{reflectionOk ? 'Good length.' : `A couple of sentences, at least 40 characters (${draft.reflection.trim().length} so far).`}</p>
          </div>

          {message && <Notice tone={message.tone}>{message.text}</Notice>}

          <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-deep">
              {submitted ? 'Already submitted. You can still update the links and reflection.' : ready ? 'Everything is in place.' : `Before submitting: ${[!allTicked && 'tick every requirement', !linkOk && 'add a link', !reflectionOk && 'write a reflection'].filter(Boolean).join(', ')}.`}
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={save} disabled={saving || sending}>{saving && <Loader2 size={16} className="animate-spin" aria-hidden />} Save</Button>
              {submitted ? (
                <Button variant="secondary" onClick={submit} disabled={saving || sending}>{sending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save changes</Button>
              ) : (
                <Button variant="primary" onClick={submit} disabled={!ready || saving || sending}>{sending && <Loader2 size={16} className="animate-spin" aria-hidden />} Submit project</Button>
              )}
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
