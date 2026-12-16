import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const control = 'w-full rounded-[var(--radius-control)] border border-line bg-card px-3 py-2.5 text-[16px] text-ink placeholder:text-slate transition-colors focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-ink aria-[invalid=true]:border-danger';

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('mb-1.5 block text-sm font-bold', className)} {...props} />;
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(control, 'h-11', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(control, 'min-h-28 leading-relaxed', className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(control, 'h-11', className)} {...props} />;
}

export function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  if (!children) return null;
  return <p id={id} className="mt-1.5 text-sm text-danger">{children}</p>;
}

export function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-sm text-slate-deep">{children}</p>;
}
