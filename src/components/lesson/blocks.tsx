import { Info, AlertTriangle, Lightbulb, ListChecks } from 'lucide-react';
import type { Block } from '@/lib/types';
import { Markdown } from '@/components/ui/markdown';
import { CodeBlock } from '@/components/ui/code-block';
import { cn } from '@/lib/utils';

type Step = { label: string; note?: string };

export function FlowDiagram({ steps, title, caption, tone = 'fern' }: { steps: Step[]; title?: string; caption?: string; tone?: 'fern' | 'ink' }) {
  return (
    <figure className="rounded-[var(--radius-card)] border border-line bg-card p-5">
      {title && <p className="mb-4 font-display font-semibold">{title}</p>}
      <ol className="flex flex-col gap-0 md:flex-row md:items-stretch">
        {steps.map((s, i) => (
          <li key={i} className="flex flex-1 flex-col items-stretch md:flex-row md:items-center">
            <div className={cn('flex-1 rounded-[var(--radius-control)] border px-3 py-3', tone === 'fern' ? 'border-fern/50 bg-mint' : 'border-line bg-paper')}>
              <p className="flex items-center gap-2 text-sm font-bold">
                <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] text-paper', tone === 'fern' ? 'bg-fern-deep' : 'bg-ink')}>{i + 1}</span>
                {s.label}
              </p>
              {s.note && <p className="mt-1 text-[13px] leading-snug text-ink-soft">{s.note}</p>}
            </div>
            {i < steps.length - 1 && <span className="mx-auto my-1 text-slate md:mx-1.5 md:my-0" aria-hidden><span className="md:hidden">↓</span><span className="hidden md:inline">→</span></span>}
          </li>
        ))}
      </ol>
      {caption && <figcaption className="mt-3 text-sm text-slate-deep">{caption}</figcaption>}
    </figure>
  );
}

export function BlockView({ block }: { block: Block }) {
  const c = block.content as Record<string, unknown>;
  switch (block.block_type) {
    case 'explanation':
      return (
        <section>
          {typeof c.title === 'string' && <h2 className="mb-2 text-xl font-semibold">{c.title}</h2>}
          <Markdown text={String(c.body ?? '')} />
        </section>
      );
    case 'illustration':
      return <FlowDiagram title={c.title as string} steps={(c.steps as Step[]) ?? []} caption={c.caption as string} />;
    case 'code_example':
      return <CodeBlock code={String(c.code ?? '')} language={String(c.language ?? 'html')} notes={(c.notes as { line: number; text: string }[]) ?? []} caption={c.caption as string} />;
    case 'callout': {
      const tone = String(c.tone ?? 'tip');
      const Icon = tone === 'warning' ? AlertTriangle : tone === 'why' ? Info : Lightbulb;
      const styles = tone === 'warning' ? 'border-ember/50 bg-ember-soft' : tone === 'why' ? 'border-dusk-deep/20 bg-dusk' : 'border-fern/50 bg-mint';
      return (
        <aside className={cn('flex gap-3 rounded-[var(--radius-card)] border px-4 py-4', styles)}>
          <Icon size={20} className="mt-0.5 shrink-0" aria-hidden />
          <div>
            {typeof c.title === 'string' && <p className="font-semibold">{c.title}</p>}
            <Markdown text={String(c.body ?? '')} />
          </div>
        </aside>
      );
    }
    case 'summary':
      return (
        <section className="rounded-[var(--radius-card)] border border-ink bg-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><ListChecks size={20} aria-hidden /> Key takeaways</h2>
          <ul className="space-y-2">
            {((c.points as string[]) ?? []).map((p) => (
              <li key={p} className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fern-deep" aria-hidden />{p}</li>
            ))}
          </ul>
        </section>
      );
    default:
      return null;
  }
}
