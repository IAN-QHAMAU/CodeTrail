'use client';

import { useActionState, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { completeOnboarding } from '@/app/actions/profile';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea, Hint } from '@/components/ui/field';
import { Notice, ProgressBar } from '@/components/ui/card';
import { CompanionNote, type Expression } from '@/components/companions/companion';
import { cn } from '@/lib/utils';

const EXPERIENCE = [
  { value: 'none', title: 'Never written code', body: 'Perfect. We start from the very beginning.' },
  { value: 'a_little', title: 'Tried a little', body: 'A tutorial or two, maybe some HTML.' },
  { value: 'some', title: 'Built something small', body: 'You have made a page or script before.' },
];
const GOALS = [
  { value: 'career', title: 'Start a tech career', body: 'Get job-ready as a developer.' },
  { value: 'build_idea', title: 'Build my own idea', body: 'Turn something in my head into an app.' },
  { value: 'school', title: 'Support my studies', body: 'Help with a course or degree.' },
  { value: 'curiosity', title: 'Understand how tech works', body: 'Curiosity is a great reason.' },
];
const WEEKLY = [
  { value: '3', title: '3 days a week', body: 'Steady. Great alongside school or work.' },
  { value: '4', title: '4 days a week', body: 'A good rhythm for most people.' },
  { value: '5', title: '5 days a week', body: 'Focused. You will move quickly.' },
];

const STEPS: { title: string; line: string; expression: Expression }[] = [
  { title: 'What should we call you?', line: 'Welcome! I\'m Sprout. I\'ll walk the trail with you.', expression: 'encouraging' },
  { title: 'How much have you coded before?', line: 'There is no wrong answer. This just helps me pitch things right.', expression: 'neutral' },
  { title: 'What do you most want from CodeTrail?', line: 'Knowing why you\'re here helps on the harder days.', expression: 'thinking' },
  { title: 'How many days a week can you learn?', line: 'Missing a day never resets your progress. The week is what counts.', expression: 'encouraging' },
];

function Choice({ name, options, value, onChange }: { name: string; options: { value: string; title: string; body: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">{name}</legend>
      {options.map((o) => (
        <label key={o.value} className={cn('flex cursor-pointer items-start gap-3 rounded-[var(--radius-card)] border bg-card p-4 transition-colors', value === o.value ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink/40')}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="mt-1.5 h-4 w-4 accent-[#17212B]" />
          <span>
            <span className="block font-semibold">{o.title}</span>
            <span className="block text-sm text-slate-deep">{o.body}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function OnboardingFlow({ initialName }: { initialName: string }) {
  const [state, action, pending] = useActionState(completeOnboarding, {});
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialName);
  const [experience, setExperience] = useState('');
  const [goal, setGoal] = useState('');
  // No default: the learner must choose their weekly target themselves.
  const [weekly, setWeekly] = useState('');
  const [prior, setPrior] = useState('');
  const [timezone, setTimezone] = useState('UTC');

  // Read the browser's timezone after mount so server and client markup match.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'), []);

  const canNext = [name.trim().length > 0 && name.length <= 40, experience !== '', goal !== '', weekly !== ''][step];
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  // Only the final step may save. Pressing Enter on an earlier step moves on
  // instead of submitting the whole form.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (!last) {
      e.preventDefault();
      if (canNext) setStep(step + 1);
    }
  };

  return (
    <form action={action} onSubmit={onSubmit} className="animate-rise">
      {/* All answers travel together on the final submit. */}
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="experience" value={experience} />
      <input type="hidden" name="goal" value={goal} />
      <input type="hidden" name="weekly" value={weekly} />
      <input type="hidden" name="prior" value={prior} />
      <input type="hidden" name="timezone" value={timezone} />

      <ProgressBar value={(step + 1) / STEPS.length} label={`Step ${step + 1} of ${STEPS.length}`} className="mb-8" />
      <CompanionNote who="sprout" expression={s.expression} className="mb-6" key={step}>{s.line}</CompanionNote>
      <h1 className="mb-5 text-2xl font-bold md:text-3xl">{s.title}</h1>

      {step === 0 && (
        <div>
          <Label htmlFor="ob-name">Your first name or a nickname</Label>
          <Input id="ob-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoFocus autoComplete="given-name" />
        </div>
      )}
      {step === 1 && (
        <div className="space-y-5">
          <Choice name="Experience" options={EXPERIENCE} value={experience} onChange={setExperience} />
          {experience && experience !== 'none' && (
            <div>
              <Label htmlFor="ob-prior">Anything you have tried? (optional)</Label>
              <Textarea id="ob-prior" value={prior} onChange={(e) => setPrior(e.target.value)} maxLength={300} placeholder="For example: a YouTube HTML course, Scratch at school" className="min-h-20" />
              <Hint>{300 - prior.length} characters left</Hint>
            </div>
          )}
        </div>
      )}
      {step === 2 && <Choice name="Goal" options={GOALS} value={goal} onChange={setGoal} />}
      {step === 3 && (
        <div className="space-y-3">
          <Choice name="Weekly commitment" options={WEEKLY} value={weekly} onChange={setWeekly} />
          <Hint>{weekly ? `You chose ${weekly} days a week. You can change this any time in Settings.` : 'Pick one to continue. You can change it any time in Settings.'}</Hint>
        </div>
      )}

      {state.error && <Notice tone="danger" className="mt-5">{state.error}</Notice>}

      <div className="mt-8 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button type="button" variant="quiet" onClick={() => setStep(step - 1)}><ArrowLeft size={18} aria-hidden /> Back</Button>
        ) : <span />}
        {/* Distinct keys make React create a new button rather than turning the
            Next button into the submit button mid-click, which submitted the form. */}
        {!last ? (
          <Button key="next" type="button" variant="secondary" disabled={!canNext} onClick={() => setStep(step + 1)}>Next <ArrowRight size={18} aria-hidden /></Button>
        ) : (
          <Button key="submit" type="submit" variant="primary" disabled={!canNext || pending}>
            {pending && <Loader2 className="animate-spin" size={18} aria-hidden />} Start my trail
          </Button>
        )}
      </div>
    </form>
  );
}
