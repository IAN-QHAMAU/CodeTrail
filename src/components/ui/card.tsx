import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('rounded-[var(--radius-card)] border border-line bg-card', className)} {...props} />;
}

export function Pill({ className, tone = 'neutral', ...props }: ComponentProps<'span'> & { tone?: 'neutral' | 'fern' | 'ember' | 'dusk' | 'ink' | 'danger' }) {
  const tones = {
    neutral: 'bg-paper-deep text-slate-deep border-line',
    fern: 'bg-mint text-fern-deep border-fern/40',
    ember: 'bg-ember-soft text-ember-deep border-ember/40',
    dusk: 'bg-dusk text-dusk-deep border-dusk-deep/20',
    ink: 'bg-ink text-paper border-ink',
    danger: 'bg-danger-soft text-danger border-danger/30',
  };
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)} {...props} />;
}

export function ProgressBar({ value, tone = 'fern', label, className }: { value: number; tone?: 'fern' | 'ember' | 'dusk'; label: string; className?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const fill = { fern: 'bg-fern', ember: 'bg-ember', dusk: 'bg-dusk-deep' }[tone];
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-paper-deep', className)} role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-[width] duration-300', fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-[var(--radius-control)] bg-paper-deep', className)} aria-hidden />;
}

export function SectionTitle({ eyebrow, title, action, className }: { eyebrow?: string; title: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-4 flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-deep">{eyebrow}</p>}
        <h2 className="text-xl font-semibold">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Notice({ tone = 'neutral', title, children, className }: { tone?: 'neutral' | 'danger' | 'fern' | 'ember'; title?: string; children: React.ReactNode; className?: string }) {
  const tones = {
    neutral: 'border-line bg-paper-deep',
    danger: 'border-danger/30 bg-danger-soft text-danger',
    fern: 'border-fern/40 bg-mint text-fern-deep',
    ember: 'border-ember/40 bg-ember-soft text-ember-deep',
  };
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('rounded-[var(--radius-control)] border px-4 py-3 text-sm', tones[tone], className)}>
      {title && <p className="mb-0.5 font-bold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
