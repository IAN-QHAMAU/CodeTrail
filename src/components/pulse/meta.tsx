import { CalendarDays, History } from 'lucide-react';
import { CATEGORY_LABEL, CONFIRMATION, isOlderUpdate } from '@/lib/pulse/categories';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

const CONF_TONE: Record<string, string> = {
  confirmed: 'bg-mint text-fern-deep border-fern/40',
  opinion: 'bg-dusk text-dusk-deep border-dusk-deep/20',
  prediction: 'bg-ember-soft text-ember-deep border-ember/40',
  rumour: 'bg-danger-soft text-danger border-danger/30',
  evergreen: 'bg-paper-deep text-slate-deep border-line',
};

export function ConfirmationBadge({ value, className }: { value: keyof typeof CONFIRMATION; className?: string }) {
  return (
    <span title={CONFIRMATION[value].help} className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider', CONF_TONE[value], className)}>
      {CONFIRMATION[value].label}
    </span>
  );
}

export function ArticleDate({ publishedAt, section, className }: { publishedAt: string | null; section: string; className?: string }) {
  if (section === 'big_idea') return <span className={cn('text-xs font-semibold text-slate-deep', className)}>Evergreen</span>;
  if (!publishedAt) return null;
  const older = isOlderUpdate(publishedAt, section);
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', older ? 'text-ember-deep' : 'text-slate-deep', className)}>
      {older ? <History size={13} aria-hidden /> : <CalendarDays size={13} aria-hidden />}
      <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
      {older && <span className="rounded bg-ember-soft px-1.5 py-px text-[10px] font-bold uppercase tracking-wider">Older update</span>}
    </span>
  );
}

export function CategoryTag({ category }: { category: string }) {
  return <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-deep">{CATEGORY_LABEL[category] ?? category}</span>;
}
