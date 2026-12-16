'use client';

import { useEffect, useState } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { Companion } from '@/components/companions/companion';
import { markFactSeen } from '@/app/actions/pulse';

export type Fact = { id: string; fact: string; source_name: string; source_url: string };

const SESSION_KEY = 'ct-trail-note-shown';

/** A small, dismissible fact card: at most once per session, never during exercises. */
export function TrailNote({ fact }: { fact: Fact | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!fact || sessionStorage.getItem(SESSION_KEY)) return;
    const t = setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, '1');
      setOpen(true);
    }, 1500);
    return () => clearTimeout(t);
  }, [fact]);

  if (!fact || !open) return null;
  const close = () => {
    setOpen(false);
    void markFactSeen(fact.id);
  };

  return (
    <aside aria-label="Trail Note" className="fixed bottom-20 right-4 z-30 w-[min(22rem,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-line bg-card p-4 shadow-[var(--shadow-raised)] animate-pop md:bottom-6">
      <div className="flex items-start gap-3">
        <Companion who="flux" expression="thinking" size={44} />
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-deep">Trail Note</p>
          <p className="mt-1 font-serif text-[16px] leading-snug">{fact.fact}</p>
          <a href={fact.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-fern-deep underline-offset-4 hover:underline">
            Source: {fact.source_name} <ExternalLink size={13} aria-hidden />
          </a>
        </div>
        <button onClick={close} aria-label="Dismiss Trail Note" className="-m-1 p-1 text-slate-deep hover:text-ink"><X size={18} /></button>
      </div>
    </aside>
  );
}
