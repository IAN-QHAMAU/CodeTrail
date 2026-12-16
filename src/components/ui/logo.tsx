import { cn } from '@/lib/utils';

/** The trail mark: a path through three waypoints, ending at the ember goal. */
export function TrailMark({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#17212B" />
      <path d="M7 24c3-1 4-5 8-6s5-6 9-8" fill="none" stroke="#79CBA4" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.1 4.4" />
      <circle cx="7" cy="24" r="2.6" fill="#79CBA4" />
      <circle cx="15.5" cy="17.5" r="2.2" fill="#DDF2E6" />
      <circle cx="24.5" cy="9.5" r="3.2" fill="#F4A261" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight', className)}>
      <TrailMark />
      CodeTrail
    </span>
  );
}
