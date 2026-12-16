'use client';

import { useState, useTransition } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toggleSaved } from '@/app/actions/pulse';
import { cn } from '@/lib/utils';

export function SaveButton({ articleId, initial, compact }: { articleId: string; initial: boolean; compact?: boolean }) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  const click = () => {
    const next = !saved;
    setSaved(next);
    start(async () => {
      const r = await toggleSaved(articleId, next);
      if (!r.ok) setSaved(!next);
    });
  };
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button type="button" onClick={click} disabled={pending} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save for later'} className={cn('inline-flex items-center gap-1.5 rounded-full text-sm font-semibold', compact ? 'p-1.5 hover:bg-paper-deep' : 'border border-line px-3 py-1.5 hover:border-ink/40', saved && 'text-fern-deep')}>
      <Icon size={compact ? 18 : 16} aria-hidden /> {!compact && (saved ? 'Saved' : 'Save')}
    </button>
  );
}
