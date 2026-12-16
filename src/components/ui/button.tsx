import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger' | 'lab';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-control)] transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap';
const variants: Record<Variant, string> = {
  // Ember is reserved for the one primary action on a screen.
  primary: 'bg-ember text-ink hover:bg-[#f0924a] border border-ink/10',
  secondary: 'bg-ink text-paper hover:bg-ink-soft',
  ghost: 'bg-card text-ink border border-line hover:border-ink/40',
  quiet: 'text-ink hover:bg-paper-deep',
  danger: 'bg-danger text-white hover:bg-[#9c3526]',
  lab: 'bg-dusk-deep text-white hover:bg-[#4d3f8a]',
};
const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-[15px]',
  lg: 'h-12 px-6 text-base',
};

export function buttonClass(variant: Variant = 'ghost', size: Size = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({ variant = 'ghost', size = 'md', className, ...props }: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({ href, variant = 'ghost', size = 'md', className, children, ...props }: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode } & Omit<ComponentProps<typeof Link>, 'href' | 'className'>) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
