import Link from 'next/link';
import { ArrowRight, CheckCircle2, ExternalLink, Flag, Hammer, Lock } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getTrail } from '@/lib/data/trail';
import { Card, Pill, SectionTitle } from '@/components/ui/card';
import { CompanionNote } from '@/components/companions/companion';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Build' };

const STATUS = {
  planning: { label: 'Planning', tone: 'neutral' },
  building: { label: 'Building', tone: 'ember' },
  submitted: { label: 'Submitted', tone: 'fern' },
} as const;

export default async function BuildPage() {
  const profile = await requireProfile();
  const trail = await getTrail(profile.id);
  const all = trail.flatMap((s) => s.projects.map((p) => ({ ...p, stage: s })));
  const portfolio = all.filter((p) => p.submission?.completion_status === 'submitted');
  const active = all.filter((p) => p.submission && p.submission.completion_status !== 'submitted');

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-fern-deep">Build</p>
      <h1 className="mt-1 text-3xl font-bold">Projects</h1>
      <p className="mt-1 max-w-2xl text-slate-deep">Lessons teach the pieces. Projects are where you put them together on your own, then explain what you made.</p>

      {active.length > 0 && (
        <section className="mt-8">
          <SectionTitle eyebrow="In progress" title="Pick up where you left off" />
          <div className="grid gap-3 sm:grid-cols-2">
            {active.map((p) => (
              <Link key={p.id} href={`/build/${p.slug}`} className="group rounded-[var(--radius-card)] border border-ember/50 bg-card p-4 hover:border-ember">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-deep">Stage {p.stage.stage_number}</p>
                <p className="mt-1 font-semibold">{p.title}</p>
                <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-ember-deep">{p.submission!.checklist.length} of {p.requirements.length} requirements ticked <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden /></p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {trail.map((s) => (
        <section key={s.id} className="mt-10">
          <SectionTitle eyebrow={`Stage ${s.stage_number}`} title={s.title} />
          {!s.unlocked && <p className="mb-3 flex items-center gap-2 text-sm text-slate-deep"><Lock size={15} aria-hidden /> {s.lockReason}</p>}
          <div className="grid gap-3 md:grid-cols-2">
            {s.projects.map((p) => {
              const st = p.submission ? STATUS[p.submission.completion_status] : null;
              const body = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <p className="flex items-center gap-2 font-semibold">{p.is_final ? <Flag size={16} className="text-ember-deep" aria-label="Final project" /> : <Hammer size={16} className="text-slate-deep" aria-hidden />}{p.title}</p>
                    {st && <Pill tone={st.tone}>{st.label}</Pill>}
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{p.description}</p>
                  <p className="mt-3 text-xs font-semibold text-slate-deep">About {p.estimated_hours} hours · {p.difficulty}</p>
                </>
              );
              return s.unlocked ? (
                <Link key={p.id} href={`/build/${p.slug}`} className={cn('rounded-[var(--radius-card)] border bg-card p-4 hover:border-ink/40', p.is_final ? 'border-ink' : 'border-line')}>{body}</Link>
              ) : (
                <div key={p.id} className="rounded-[var(--radius-card)] border border-dashed border-line bg-paper p-4 opacity-80">{body}</div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="mt-12" aria-labelledby="portfolio">
        <SectionTitle eyebrow="Portfolio" title="What you have shipped" />
        {portfolio.length === 0 ? (
          <CompanionNote who="pixel" expression="encouraging">Your submitted projects will collect here with their links and your reflections. That is a portfolio you can show people.</CompanionNote>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {portfolio.map((p) => (
              <Card key={p.id} className="p-4">
                <p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={17} className="text-fern-deep" aria-hidden /> {p.title}</p>
                {p.submission?.reflection && <p className="mt-2 line-clamp-3 text-sm italic text-ink-soft">&ldquo;{p.submission.reflection}&rdquo;</p>}
                <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
                  {p.submission?.project_url && <a href={p.submission.project_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-fern-deep hover:underline">Live project <ExternalLink size={13} aria-hidden /></a>}
                  {p.submission?.repo_url && <a href={p.submission.repo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-fern-deep hover:underline">Code <ExternalLink size={13} aria-hidden /></a>}
                  <Link href={`/build/${p.slug}`} className="text-slate-deep hover:text-ink">Details</Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
