import Link from 'next/link';
import { ArrowRight, Clock, Hammer, MessagesSquare, Newspaper, RotateCcw, Award, Flame } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getTrail, nextLesson, currentStage } from '@/lib/data/trail';
import { getMomentum } from '@/lib/data/momentum';
import { getLabSuggestion, getPulseSuggestion } from '@/lib/data/suggestions';
import { pickFact } from '@/lib/data/facts';
import { levelFromXp } from '@/lib/learning/levels';
import { SECTION_LABEL } from '@/lib/pulse/categories';
import { greeting, todayIn, plural } from '@/lib/utils';
import { Card, Pill, ProgressBar, SectionTitle, Notice } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { CompanionNote, type Expression } from '@/components/companions/companion';
import { WeekDots, momentumMessage } from '@/components/progress/momentum';
import { InstallPrompt } from '@/components/shell/install-prompt';
import { TrailNote } from '@/components/shell/trail-note';

export const metadata = { title: 'Home' };

export default async function Home({ searchParams }: { searchParams: Promise<{ welcome?: string; reset?: string }> }) {
  const sp = await searchParams;
  const profile = await requireProfile();
  const supabase = await createClient();
  const trail = await getTrail(profile.id);
  const next = nextLesson(trail);
  const stage = currentStage(trail);
  const stageNumber = stage?.stage_number ?? 1;
  const today = todayIn(profile.timezone);

  const [momentum, lab, pulse, fact, revisionRes, achievementsRes] = await Promise.all([
    getMomentum(profile.id, profile.timezone, profile.weekly_target),
    getLabSuggestion(profile.id, stageNumber),
    getPulseSuggestion(profile.id, stageNumber),
    pickFact(profile.id, stageNumber, profile.trail_notes_enabled),
    supabase.from('user_revision_queue').select('due_on, lessons(slug, title)').eq('user_id', profile.id).lte('due_on', today).order('due_on').limit(3),
    supabase.from('user_achievements').select('earned_at, achievements(title, description)').eq('user_id', profile.id).order('earned_at', { ascending: false }).limit(3),
  ]);

  const revision = (revisionRes.data ?? []) as unknown as { due_on: string; lessons: { slug: string; title: string } | null }[];
  const achievements = (achievementsRes.data ?? []) as unknown as { earned_at: string; achievements: { title: string; description: string } | null }[];
  const project = stage?.projects.find((p) => p.submission?.completion_status !== 'submitted') ?? null;
  const { level, next: nextXp, progress } = levelFromXp(profile.total_xp);
  const name = profile.display_name ?? 'there';

  // Sprout's line depends on what is actually happening, not on a script.
  let line = 'Ready for the next small step?';
  let expression: Expression = 'neutral';
  if (sp.welcome) { line = `Welcome, ${name}. Your first lesson takes about six minutes.`; expression = 'celebrating'; }
  else if (momentum.daysSinceActive !== null && momentum.daysSinceActive >= 5) { line = 'Good to see you again. Nothing is lost. Let\'s ease back in with something short.'; expression = 'encouraging'; }
  else if (momentum.activeDays >= momentum.target) { line = 'You have met your goal this week. Anything today is a bonus.'; expression = 'celebrating'; }
  else if (momentum.todayXp > 0) { line = 'You have already learned today. Nice work.'; expression = 'encouraging'; }
  else if (!next) { line = 'You have finished every lesson that is open. Time to build!'; expression = 'celebrating'; }

  return (
    <div className="space-y-8">
      {sp.reset && <Notice tone="fern">Your password has been changed.</Notice>}
      <InstallPrompt />

      <section>
        <p className="text-sm font-bold text-slate-deep">{greeting(new Date(), profile.timezone)}, {name}</p>
        <CompanionNote who="sprout" expression={expression} className="mt-3">{line}</CompanionNote>
      </section>

      {/* The primary action is always obvious. */}
      <section aria-labelledby="continue">
        {next ? (
          <Card className="overflow-hidden">
            <div className="grid gap-0 md:grid-cols-[1fr_auto]">
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-fern-deep">Stage {next.stage.stage_number} · {next.module.title}</p>
                <h2 id="continue" className="mt-2 text-2xl font-bold">{next.title}</h2>
                <p className="mt-1 text-slate-deep">{next.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-deep">
                  <span className="inline-flex items-center gap-1"><Clock size={15} aria-hidden /> {next.estimated_minutes} min</span>
                  {next.status === 'started' && <Pill tone="ember">In progress</Pill>}
                </div>
              </div>
              <div className="flex items-end border-t border-line bg-paper p-6 md:border-l md:border-t-0">
                <ButtonLink href={`/learn/${next.slug}`} variant="primary" size="lg" className="w-full md:w-auto">
                  {next.status === 'started' ? 'Continue learning' : 'Start lesson'} <ArrowRight size={18} aria-hidden />
                </ButtonLink>
              </div>
            </div>
            {stage && (
              <div className="border-t border-line px-6 py-3">
                <div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold">{stage.title}</span><span className="text-slate-deep">{stage.completedCount} of {stage.lessonCount} lessons</span></div>
                <ProgressBar value={stage.lessonCount ? stage.completedCount / stage.lessonCount : 0} label={`${stage.title} progress`} />
              </div>
            )}
          </Card>
        ) : (
          <Card className="p-6">
            <h2 id="continue" className="text-2xl font-bold">All open lessons complete</h2>
            <p className="mt-1 text-slate-deep">Work on your projects to keep building, or revisit lessons to strengthen them.</p>
            <ButtonLink href="/build" variant="primary" className="mt-4">Go to Build <ArrowRight size={18} aria-hidden /></ButtonLink>
          </Card>
        )}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold"><Flame size={18} className="text-ember-deep" aria-hidden /> Trail Momentum</h2>
            {momentum.weekStreak > 0 && <Pill tone="ember">{plural(momentum.weekStreak, 'week')} in a row</Pill>}
          </div>
          <WeekDots momentum={momentum} />
          <p className="mt-3 text-sm text-slate-deep">{momentumMessage(momentum)}</p>
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Level {level}</h2>
            <span className="text-sm text-slate-deep">{profile.total_xp} XP</span>
          </div>
          <ProgressBar value={progress} tone="ember" label="Progress to next level" />
          <p className="mt-3 text-sm text-slate-deep">{nextXp - profile.total_xp} XP to level {level + 1}. XP comes from real practice, not from opening pages.</p>
        </Card>
      </div>

      {revision.length > 0 && (
        <section>
          <SectionTitle eyebrow="Spaced revision" title="Keep it fresh" />
          <Card className="divide-y divide-line">
            {revision.map((r) => r.lessons && (
              <Link key={r.lessons.slug} href={`/learn/${r.lessons.slug}?revise=1`} className="flex items-center gap-3 p-4 hover:bg-paper">
                <RotateCcw size={18} className="text-fern-deep" aria-hidden />
                <span className="flex-1 font-semibold">{r.lessons.title}</span>
                <span className="text-sm text-slate-deep">Quick review</span>
                <ArrowRight size={16} aria-hidden />
              </Link>
            ))}
          </Card>
        </section>
      )}

      <section>
        <SectionTitle eyebrow="Also on your trail" title="Build, speak and stay curious" />
        <div className="grid gap-4 md:grid-cols-3">
          {project ? (
            <Link href={`/build/${project.slug}`} className="group rounded-[var(--radius-card)] border border-line bg-card p-5 hover:border-ink/40">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fern-deep"><Hammer size={15} aria-hidden /> Next project</p>
              <h3 className="mt-2 font-semibold">{project.title}</h3>
              <p className="mt-1 line-clamp-3 text-sm text-slate-deep">{project.description}</p>
              <p className="mt-3 text-sm font-semibold group-hover:underline">{project.submission ? 'Keep building' : 'See the brief'} →</p>
            </Link>
          ) : (
            <Card className="p-5 text-sm text-slate-deep">Every project in this stage is submitted. Great building.</Card>
          )}
          {lab ? (
            <Link href={`/lab/${lab.slug}`} className="group rounded-[var(--radius-card)] border border-dusk-deep/20 bg-dusk p-5 hover:border-dusk-deep/50">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-dusk-deep"><MessagesSquare size={15} aria-hidden /> Communication Lab</p>
              <h3 className="mt-2 font-semibold">{lab.title}</h3>
              <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{lab.summary}</p>
              <p className="mt-3 text-sm font-semibold text-dusk-deep group-hover:underline">{lab.estimated_minutes} min practice →</p>
            </Link>
          ) : (
            <Card className="p-5 text-sm text-slate-deep">You are up to date in Communication Lab for this stage.</Card>
          )}
          {pulse ? (
            <Link href={`/pulse/${pulse.slug}`} className="group rounded-[var(--radius-card)] border border-line bg-card p-5 hover:border-ink/40">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-deep"><Newspaper size={15} aria-hidden /> Tech Pulse · {SECTION_LABEL[pulse.section]}</p>
              <h3 className="mt-2 font-serif text-lg font-semibold leading-snug">{pulse.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-deep">{pulse.summary}</p>
              <p className="mt-3 text-sm font-semibold group-hover:underline">{pulse.reading_minutes} min read →</p>
            </Link>
          ) : (
            <Card className="p-5 text-sm text-slate-deep">You are up to date with Tech Pulse.</Card>
          )}
        </div>
      </section>

      {achievements.length > 0 && (
        <section>
          <SectionTitle eyebrow="Recently earned" title="Achievements" action={<Link href="/progress" className="text-sm font-semibold text-fern-deep hover:underline">See all</Link>} />
          <ul className="grid gap-3 sm:grid-cols-3">
            {achievements.map((a, i) => a.achievements && (
              <li key={i} className="flex items-start gap-3 rounded-[var(--radius-card)] border border-line bg-card p-4">
                <Award size={20} className="mt-0.5 shrink-0 text-ember-deep" aria-hidden />
                <div><p className="font-semibold">{a.achievements.title}</p><p className="text-sm text-slate-deep">{a.achievements.description}</p></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <TrailNote fact={fact} />
    </div>
  );
}
