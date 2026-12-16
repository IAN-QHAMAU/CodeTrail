'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { updateSettings, type SettingsState } from '@/app/actions/profile';
import type { Profile, CompanionName } from '@/lib/types';
import { COMPANIONS, Companion } from '@/components/companions/companion';
import { Input, Label, Select, Hint } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const GOALS = [
  { value: 'career', label: 'Get a job in tech' },
  { value: 'build_idea', label: 'Build my own idea' },
  { value: 'school', label: 'Help with school or college' },
  { value: 'curiosity', label: 'Curiosity' },
];

export function SettingsForm({ profile, timezones }: { profile: Profile; timezones: string[] }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateSettings, {});
  return (
    <form action={action} className="space-y-6">
      <div>
        <Label htmlFor="name">Display name</Label>
        <Input id="name" name="name" defaultValue={profile.display_name ?? ''} maxLength={40} required autoComplete="nickname" />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Your companion</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {(Object.keys(COMPANIONS) as CompanionName[]).map((c) => (
            <label key={c} className="cursor-pointer">
              <input type="radio" name="avatar" value={c} defaultChecked={(profile.avatar ?? 'sprout') === c} className="peer sr-only" />
              <span className={cn('flex flex-col items-center gap-1 rounded-[var(--radius-control)] border border-line bg-card p-2 text-center text-xs font-semibold peer-checked:border-ink peer-checked:bg-paper peer-focus-visible:outline-2 peer-focus-visible:outline-ink')}>
                <Companion who={c} size={48} />
                {COMPANIONS[c].name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="weekly">Weekly target</Label>
          <Select id="weekly" name="weekly" defaultValue={String(profile.weekly_target)}>
            {[3, 4, 5].map((n) => <option key={n} value={n}>{n} days a week</option>)}
          </Select>
          <Hint>Momentum counts weeks where you meet this, not single days.</Hint>
        </div>
        <div>
          <Label htmlFor="goal">Main goal</Label>
          <Select id="goal" name="goal" defaultValue={profile.learning_goal ?? ''}>
            <option value="">Not set</option>
            {GOALS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="timezone">Timezone</Label>
        <Select id="timezone" name="timezone" defaultValue={profile.timezone}>
          {timezones.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
        </Select>
        <Hint>Used to decide when your learning day starts and ends.</Hint>
      </div>

      <label className="flex items-start gap-3">
        <input type="checkbox" name="trail_notes" defaultChecked={profile.trail_notes_enabled} className="mt-1 h-4 w-4 accent-[var(--color-ink)]" />
        <span>
          <span className="block font-semibold">Show Trail Notes</span>
          <span className="block text-sm text-slate-deep">An occasional sourced tech fact, at most once per visit.</span>
        </span>
      </label>

      {state.error && <Notice tone="danger">{state.error}</Notice>}
      {state.message && <Notice tone="fern">{state.message}</Notice>}
      <Button type="submit" variant="secondary" disabled={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save settings</Button>
    </form>
  );
}
