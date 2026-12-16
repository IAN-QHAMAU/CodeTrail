import { Check } from 'lucide-react';
import type { Momentum } from '@/lib/data/momentum';
import { cn, plural } from '@/lib/utils';

export function WeekDots({ momentum }: { momentum: Momentum }) {
  return (
    <ol className="flex gap-1.5" aria-label={`${momentum.activeDays} of ${momentum.target} learning days this week`}>
      {momentum.week.map((d) => (
        <li key={d.date} className="flex flex-col items-center gap-1">
          <span
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold',
              d.active ? 'border-ember bg-ember text-ink' : d.future ? 'border-dashed border-line text-slate' : 'border-line bg-paper text-slate-deep',
              d.isToday && !d.active && 'border-ink',
            )}
          >
            {d.active ? <Check size={15} strokeWidth={3} aria-label="active" /> : <span aria-hidden>{d.label}</span>}
          </span>
          <span className={cn('text-[11px]', d.isToday ? 'font-bold text-ink' : 'text-slate-deep')} aria-hidden>{d.isToday ? 'Today' : ''}</span>
        </li>
      ))}
    </ol>
  );
}

export function momentumMessage(m: Momentum) {
  if (m.activeDays >= m.target) return `Week complete. ${m.weekStreak > 1 ? `That is ${plural(m.weekStreak, 'week')} in a row.` : 'Anything more is a bonus.'}`;
  const left = m.target - m.activeDays;
  return `${m.activeDays} of ${m.target} days this week. ${plural(left, 'more day')} to meet your goal.`;
}
