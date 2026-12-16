'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/card';
import { setPublished } from '@/app/actions/admin';
import { cn } from '@/lib/utils';

type Result = { ok: true; id?: string } | { ok: false; error: string };

export function PublishToggle({ table, id, initial }: { table: Parameters<typeof setPublished>[0]; id: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        disabled={pending}
        onClick={() => start(async () => {
          setError(null);
          const r = await setPublished(table, id, !on);
          if (r.ok) setOn(!on);
          else setError(r.error);
        })}
        className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', on ? 'bg-fern-deep' : 'bg-line')}
      >
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left]', on ? 'left-[22px]' : 'left-0.5')} />
        <span className="sr-only">{on ? 'Published' : 'Hidden'}</span>
      </button>
      <span className="w-16 text-xs font-semibold text-slate-deep">{on ? 'Published' : 'Hidden'}</span>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}

/** Edits a structured record as JSON, with validation before it is sent. */
export function JsonEditor({ initial, onSave, rows = 28, help }: { initial: unknown; onSave: (value: never) => Promise<Result>; rows?: number; help?: React.ReactNode }) {
  const [text, setText] = useState(() => JSON.stringify(initial, null, 2));
  const [message, setMessage] = useState<{ tone: 'fern' | 'danger'; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const save = () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      setMessage({ tone: 'danger', text: `That is not valid JSON: ${(e as Error).message}` });
      return;
    }
    start(async () => {
      const r = await onSave(parsed as never);
      setMessage(r.ok ? { tone: 'fern', text: 'Saved.' } : { tone: 'danger', text: r.error });
      if (r.ok) router.refresh();
    });
  };
  return (
    <div className="space-y-3">
      {help && <div className="text-sm text-slate-deep">{help}</div>}
      <textarea value={text} onChange={(e) => { setText(e.target.value); setMessage(null); }} rows={rows} spellCheck={false} aria-label="JSON document" className="w-full rounded-[var(--radius-control)] border border-line bg-[#FBFAF6] p-3 font-mono text-[13px] leading-relaxed" />
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <Button variant="secondary" onClick={save} disabled={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save</Button>
    </div>
  );
}

export function ActionButton({ action, children, variant = 'ghost', size = 'sm' }: { action: () => Promise<Result>; children: React.ReactNode; variant?: 'ghost' | 'secondary' | 'primary' | 'danger' | 'quiet'; size?: 'sm' | 'md' }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button variant={variant} size={size} disabled={pending} onClick={() => start(async () => {
        setError(null);
        const r = await action();
        if (!r.ok) setError(r.error);
        else router.refresh();
      })}>
        {pending && <Loader2 size={14} className="animate-spin" aria-hidden />} {children}
      </Button>
      {error && <span className="max-w-sm text-xs text-danger">{error}</span>}
    </span>
  );
}

export function FormAction({ action, children, submit }: { action: (prev: unknown, form: FormData) => Promise<Result>; children: React.ReactNode; submit: string }) {
  const [state, formAction, pending] = useActionState<Result | null, FormData>(action, null);
  return (
    <form action={formAction} className="space-y-3">
      {children}
      {state && !state.ok && <Notice tone="danger">{state.error}</Notice>}
      {state?.ok && <Notice tone="fern">Saved.</Notice>}
      <Button type="submit" variant="secondary" size="sm" disabled={pending}>{pending && <Loader2 size={14} className="animate-spin" aria-hidden />} {submit}</Button>
    </form>
  );
}
