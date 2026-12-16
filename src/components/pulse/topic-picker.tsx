'use client';

import { useState, useTransition } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { CATEGORIES } from '@/lib/pulse/categories';
import { setTopics } from '@/app/actions/pulse';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function TopicPicker({ initial, onDone }: { initial: string[]; onDone?: () => void }) {
  const [picked, setPicked] = useState<string[]>(initial);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const toggle = (k: string) => {
    setSaved(false);
    setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  };
  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const on = picked.includes(c.key);
          return (
            <li key={c.key}>
              <button type="button" aria-pressed={on} onClick={() => toggle(c.key)} className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors', on ? 'border-ink bg-ink text-paper' : 'border-line bg-card hover:border-ink/40')}>
                {on && <Check size={14} aria-hidden />} {c.label}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center gap-3">
        <Button variant="secondary" size="sm" disabled={pending} onClick={() => start(async () => { await setTopics(picked); setSaved(true); onDone?.(); })}>
          {pending && <Loader2 size={14} className="animate-spin" aria-hidden />} Save topics
        </Button>
        {saved && <span className="text-sm text-fern-deep" role="status">Saved.</span>}
      </div>
    </div>
  );
}
