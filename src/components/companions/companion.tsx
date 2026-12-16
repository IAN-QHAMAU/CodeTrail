import type { CompanionName } from '@/lib/types';
import { cn } from '@/lib/utils';

export type Expression = 'neutral' | 'thinking' | 'encouraging' | 'celebrating' | 'concerned';

export const COMPANIONS: Record<CompanionName, { name: string; role: string; fill: string; accent: string }> = {
  sprout: { name: 'Sprout', role: 'Your guide', fill: '#79CBA4', accent: '#DDF2E6' },
  pixel: { name: 'Pixel', role: 'Challenge partner', fill: '#F4A261', accent: '#FDEBDC' },
  byte: { name: 'Byte', role: 'Debugging buddy', fill: '#C9D2DB', accent: '#EEF1F4' },
  echo: { name: 'Echo', role: 'Communication coach', fill: '#CFC5F2', accent: '#EAE5FA' },
  flux: { name: 'Flux', role: 'Industry guide', fill: '#FFFEFA', accent: '#EFEDE4' },
};

const INK = '#17212B';
const SW = 3.5; // one outline weight for the whole cast

function Body({ who }: { who: CompanionName }) {
  const { fill, accent } = COMPANIONS[who];
  switch (who) {
    case 'sprout':
      return (
        <g>
          <path d="M60 34 C60 26 60 22 60 18" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
          <path d="M60 22 C52 10 38 12 36 20 C44 26 54 26 60 22Z" fill={fill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M60 20 C68 6 84 8 86 16 C78 24 66 24 60 20Z" fill={accent} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M22 76 C22 50 40 34 60 34 C80 34 98 50 98 76 C98 96 82 106 60 106 C38 106 22 96 22 76Z" fill={fill} stroke={INK} strokeWidth={SW} />
          <path d="M34 60 C38 50 46 44 54 42" stroke="#FFFEFA" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'pixel':
      return (
        <g>
          <path d="M74 30 L80 16" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
          <rect x="74" y="6" width="13" height="13" rx="2" fill="#79CBA4" stroke={INK} strokeWidth={SW} transform="rotate(12 80 12)" />
          <rect x="20" y="30" width="80" height="76" rx="22" fill={fill} stroke={INK} strokeWidth={SW} />
          <rect x="30" y="38" width="10" height="10" rx="2" fill="#FFFEFA" opacity="0.6" />
          <rect x="42" y="38" width="5" height="5" rx="1" fill="#FFFEFA" opacity="0.6" />
        </g>
      );
    case 'byte':
      return (
        <g>
          <rect x="12" y="58" width="12" height="20" rx="4" fill={accent} stroke={INK} strokeWidth={SW} />
          <rect x="96" y="58" width="12" height="20" rx="4" fill={accent} stroke={INK} strokeWidth={SW} />
          <path d="M60 28 L94 42 L94 92 L60 108 L26 92 L26 42 Z" fill={fill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M60 28 L60 18" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
          <text x="60" y="17" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="13" fill={INK}>{'{}'}</text>
          <path d="M34 48 L52 40" stroke="#FFFEFA" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'echo':
      return (
        <g>
          <path d="M100 30 C106 36 106 46 100 52" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M107 24 C117 34 117 50 107 60" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.5" />
          <path d="M18 66 C18 44 36 30 60 30 C84 30 98 44 98 66 C98 88 82 100 60 100 L40 100 L26 112 L30 96 C22 90 18 80 18 66Z" fill={fill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M30 56 C34 46 42 40 52 38" stroke="#FFFEFA" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'flux':
      return (
        <g>
          <path d="M24 30 L82 30 L98 46 L98 106 L24 106 Z" fill={fill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M82 30 L82 46 L98 46" fill={accent} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M34 42 L70 42" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M34 92 L88 92 M34 99 L74 99" stroke="#778391" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
  }
}

function Face({ expression, cy = 68 }: { expression: Expression; cy?: number }) {
  const lx = 47;
  const rx = 73;
  const eyeY = cy - 2;
  const mouthY = cy + 12;
  const cheeks = (
    <>
      <ellipse cx={lx - 8} cy={mouthY - 2} rx="5" ry="3" fill="#F4A261" opacity="0.35" />
      <ellipse cx={rx + 8} cy={mouthY - 2} rx="5" ry="3" fill="#F4A261" opacity="0.35" />
    </>
  );
  switch (expression) {
    case 'neutral':
      return (
        <g>
          <circle cx={lx} cy={eyeY} r="4.2" fill={INK} />
          <circle cx={rx} cy={eyeY} r="4.2" fill={INK} />
          {cheeks}
          <path d={`M${lx + 6} ${mouthY} Q60 ${mouthY + 5} ${rx - 6} ${mouthY}`} stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'thinking':
      return (
        <g>
          <path d={`M${lx - 6} ${eyeY - 9} L${lx + 5} ${eyeY - 11}`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx={lx} cy={eyeY} r="4.2" fill={INK} />
          <path d={`M${rx - 5} ${eyeY} L${rx + 5} ${eyeY}`} stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d={`M${lx + 8} ${mouthY + 2} L${rx - 4} ${mouthY}`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="98" cy="22" r="3" fill={INK} opacity="0.5" />
          <circle cx="106" cy="14" r="4" fill={INK} opacity="0.35" />
        </g>
      );
    case 'encouraging':
      return (
        <g>
          <path d={`M${lx - 5} ${eyeY - 10} Q${lx} ${eyeY - 13} ${lx + 5} ${eyeY - 10}`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d={`M${rx - 5} ${eyeY - 10} Q${rx} ${eyeY - 13} ${rx + 5} ${eyeY - 10}`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx={lx} cy={eyeY} r="4.6" fill={INK} />
          <circle cx={rx} cy={eyeY} r="4.6" fill={INK} />
          <circle cx={lx + 1.5} cy={eyeY - 1.5} r="1.4" fill="#FFFEFA" />
          <circle cx={rx + 1.5} cy={eyeY - 1.5} r="1.4" fill="#FFFEFA" />
          {cheeks}
          <path d={`M${lx + 3} ${mouthY - 2} Q60 ${mouthY + 10} ${rx - 3} ${mouthY - 2}`} stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'celebrating':
      return (
        <g>
          <path d={`M${lx - 5} ${eyeY + 2} Q${lx} ${eyeY - 6} ${lx + 5} ${eyeY + 2}`} stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d={`M${rx - 5} ${eyeY + 2} Q${rx} ${eyeY - 6} ${rx + 5} ${eyeY + 2}`} stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {cheeks}
          <path d={`M${lx + 2} ${mouthY - 3} Q60 ${mouthY + 14} ${rx - 2} ${mouthY - 3} Z`} fill={INK} />
          <path d={`M${lx + 9} ${mouthY + 3} Q60 ${mouthY + 9} ${rx - 9} ${mouthY + 3}`} fill="#F4A261" />
          <path d="M14 26 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#F4A261" stroke={INK} strokeWidth="1.5" />
          <path d="M104 74 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#79CBA4" stroke={INK} strokeWidth="1.5" />
        </g>
      );
    case 'concerned':
      return (
        <g>
          <path d={`M${lx - 6} ${eyeY - 8} L${lx + 5} ${eyeY - 12}`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <path d={`M${rx + 6} ${eyeY - 8} L${rx - 5} ${eyeY - 12}`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx={lx} cy={eyeY} r="4.2" fill={INK} />
          <circle cx={rx} cy={eyeY} r="4.2" fill={INK} />
          <path d={`M${lx + 6} ${mouthY + 3} Q${lx + 10} ${mouthY - 1} 60 ${mouthY + 2} Q${rx - 10} ${mouthY + 5} ${rx - 6} ${mouthY + 1}`} stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
  }
}

const FACE_Y: Record<CompanionName, number> = { sprout: 72, pixel: 70, byte: 70, echo: 66, flux: 68 };

export function Companion({ who, expression = 'neutral', size = 72, className, title }: { who: CompanionName; expression?: Expression; size?: number; className?: string; title?: string }) {
  const label = title ?? `${COMPANIONS[who].name}, ${expression}`;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label} className={cn('shrink-0', className)}>
      <Body who={who} />
      <Face expression={expression} cy={FACE_Y[who]} />
    </svg>
  );
}

/** A companion with one or two short lines. Never more. */
export function CompanionNote({ who, expression = 'neutral', children, className, size = 56, tone }: { who: CompanionName; expression?: Expression; children: React.ReactNode; className?: string; size?: number; tone?: 'fern' | 'dusk' | 'ember' | 'paper' }) {
  const bubble = {
    fern: 'bg-mint border-fern/50',
    dusk: 'bg-dusk border-dusk-deep/25',
    ember: 'bg-ember-soft border-ember/50',
    paper: 'bg-card border-line',
  }[tone ?? (who === 'echo' ? 'dusk' : who === 'pixel' ? 'ember' : who === 'sprout' ? 'fern' : 'paper')];
  return (
    <div className={cn('flex items-end gap-3 animate-rise', className)}>
      <Companion who={who} expression={expression} size={size} />
      <div className={cn('relative rounded-[var(--radius-card)] border px-4 py-3 text-[15px] leading-snug', bubble)}>
        <p className="mb-0.5 text-xs font-bold uppercase tracking-wider opacity-80">{COMPANIONS[who].name}</p>
        <div>{children}</div>
      </div>
    </div>
  );
}
