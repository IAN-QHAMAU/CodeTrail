import { CheckCircle2, Circle, CircleDot, Lock } from 'lucide-react';
import type { LessonWithProgress } from '@/lib/data/trail';
import { MASTERY_LABEL } from '@/lib/learning/levels';

export function LessonStatusIcon({ status, locked }: { status: LessonWithProgress['status']; locked?: boolean }) {
  if (locked) return <Lock size={18} className="text-slate" aria-label="Locked" />;
  if (status === 'completed') return <CheckCircle2 size={18} className="text-fern-deep" aria-label="Completed" />;
  if (status === 'started') return <CircleDot size={18} className="text-ember-deep" aria-label="In progress" />;
  return <Circle size={18} className="text-slate" aria-label="Not started" />;
}

export function MasteryTag({ mastery }: { mastery: LessonWithProgress['mastery'] }) {
  if (!mastery) return null;
  const tone = mastery === 'confident' ? 'bg-fern text-ink' : mastery === 'developing' ? 'bg-mint text-fern-deep' : 'bg-paper-deep text-slate-deep';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone}`}>{MASTERY_LABEL[mastery]}</span>;
}
