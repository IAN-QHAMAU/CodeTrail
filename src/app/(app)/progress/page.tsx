import Link from 'next/link';
import { Award, BookOpen, Flame, Hammer, Lock, MessagesSquare, Newspaper, Timer } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getMomentum, getCalendar } from '@/lib/data/momentum';
import { getTrail } from '@/lib/data/trail';
import { levelFromXp, SKILLS, MASTERY_LABEL, MASTERY_ORDER } from '@/lib/learning/levels';
import { WeekDots, momentumMessage } from '@/components/progress/momentum';
import { Card, ProgressBar, SectionTitle } from '@/components/ui/card';
import { Companion } from '@/components/companions/companion';
import type { Mastery } from '@/lib/types';
import { cn, formatDate, plural } from '@/lib/utils';

export const metadata = { title: 'My Progress' };

type Skill = { skill_name: string; mastery_level: Mastery; assessment_score: number; evidence_count: number };
type Ach = { id: string; key: string; title: string; description: string; achievement_type: string };

export default async function ProgressPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const [momentum, calendar, trail, skillsRes, achRes, mineRes, labRes, readsRes] = await Promise.all([
    getMomentum(profile.id, profile.timezone, profile.weekly_target),
    getCalendar(profile.id, profile.timezone),
    getTrail(profile.id),
    supabase.from('user_skill_progress').select('skill_name, mastery_level, assessment_score, evidence_count').eq('user_id', profile.id),
    supabase.from('achievements').select('id, key, title, description, achievement_type').order('xp_reward'),
    supabase.from('user_achievements').select('achievement_id, earned_at').eq('user_id', profile.id),
    supabase.from('communication_submissions').select('submitted_at, score, communication_lessons(title, slug)').eq('user_id', profile.id).order('submitted_at', { ascending: false }).limit(5),
    supabase.from('user_article_reads').select('read_at, tech_articles(title, slug)').eq('user_id', profile.id).order('read_at', { ascending: false }).limit(5),
  ]);

  const lvl = levelFromXp(profile.total_xp);
  const skills = new Map(((skillsRes.data ?? []) as Skill[]).map((s) => [s.skill_name, s]));
  const earned = new Map((mineRes.data ?? []).map((m) => [m.achievement_id as string, m.earned_at as string]));
  const achievements = (achRes.data ?? []) as Ach[];
  const lessons = trail.flatMap((s) => s.modules.flatMap((m) => m.lessons));
  const completed = lessons.filter((l) => l.status === 'completed');
  const recentLessons = [...completed].sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? '')).slice(0, 5);
  const projects = trail.flatMap((s) => s.projects);
  const shipped = projects.filter((p) => p.submission?.completion_status === 'submitted').length;
  const maxXp = Math.max(1, ...calendar.cols.flat().map((d) => d.xp));

  type LabRow = { submitted_at: string; score: number; communication_lessons: { title: string; slug: string } | null };
  type ReadRow = { read_at: string; tech_articles: { title: string; slug: string } | null };

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-fern-deep">My Progress</p>
      <h1 className="mt-1 text-3xl font-bold">How far you have come</h1>

      <section className="mt-6 grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <Card className="flex items-center gap-5 p-5">
          <Companion who={profile.avatar ?? 'sprout'} expression="celebrating" size={84} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-4xl font-bold">Level {lvl.level}</p>
            <p className="text-sm text-slate-deep">{profile.total_xp} XP · {lvl.next - profile.total_xp} XP to level {lvl.level + 1}</p>
            <ProgressBar value={lvl.progress} tone="ember" label="Progress to next level" className="mt-3" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold"><Flame size={18} className="text-ember-deep" aria-hidden /> Trail Momentum</h2>
            <span className="text-sm text-slate-deep">Best: {plural(momentum.longestStreak, 'week')}</span>
          </div>
          <WeekDots momentum={momentum} />
          <p className="mt-3 text-sm text-ink-soft">{momentumMessage(momentum)}</p>
        </Card>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { icon: BookOpen, label: 'Lessons complete', value: `${completed.length}/${lessons.length}` },
          { icon: Hammer, label: 'Projects shipped', value: `${shipped}/${projects.length}` },
          { icon: Timer, label: 'Time learning (16 weeks)', value: calendar.totals.minutes >= 60 ? `${Math.round(calendar.totals.minutes / 60)} h` : `${calendar.totals.minutes} min` },
          { icon: Flame, label: 'Week streak', value: plural(momentum.weekStreak, 'week') },
        ].map(({ icon: Icon, label, value }) => (
          <Card key={label} className="p-4">
            <Icon size={18} className="text-slate-deep" aria-hidden />
            <p className="mt-2 font-display text-2xl font-bold">{value}</p>
            <p className="text-sm text-slate-deep">{label}</p>
          </Card>
        ))}
      </section>

      <section className="mt-10">
        <SectionTitle eyebrow="Last 16 weeks" title="Learning calendar" />
        <Card className="overflow-x-auto p-5">
          <div className="flex gap-1" role="img" aria-label={`Active on ${calendar.totals.days} days in the last 16 weeks`}>
            {calendar.cols.map((week, i) => (
              <div key={i} className="flex flex-col gap-1">
                {week.map((d) => (
                  <span
                    key={d.date}
                    title={d.future ? '' : `${formatDate(d.date)}: ${d.xp} XP`}
                    className={cn('h-3.5 w-3.5 rounded-[3px]', d.future ? 'bg-transparent' : d.activities === 0 ? 'bg-paper-deep' : d.xp / maxXp > 0.66 ? 'bg-fern-deep' : d.xp / maxXp > 0.33 ? 'bg-fern' : 'bg-mint border border-fern/40')}
                  />
                ))}
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-deep">{plural(calendar.totals.days, 'active day')}. Consistency beats intensity: a few focused days a week is the goal.</p>
        </Card>
      </section>

      {(['code', 'communication'] as const).map((group) => (
        <section key={group} className="mt-10">
          <SectionTitle eyebrow="Skill map" title={group === 'code' ? 'Building skills' : 'Communication skills'} />
          <ul className="grid gap-2 md:grid-cols-2">
            {SKILLS.filter((s) => s.group === group).map((s) => {
              const p = skills.get(s.key);
              const idx = p ? MASTERY_ORDER.indexOf(p.mastery_level) : -1;
              return (
                <li key={s.key} className="flex items-center gap-4 rounded-[var(--radius-control)] border border-line bg-card px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{s.label}</p>
                    <p className="truncate text-xs text-slate-deep">{s.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <div className="flex gap-1" aria-hidden>
                      {MASTERY_ORDER.map((m, i) => <span key={m} className={cn('h-2 w-5 rounded-full', i <= idx ? (group === 'code' ? 'bg-fern-deep' : 'bg-dusk-deep') : 'bg-paper-deep')} />)}
                    </div>
                    <span className="text-xs font-semibold text-slate-deep">{p ? MASTERY_LABEL[p.mastery_level] : 'Not started'}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="mt-3 text-sm text-slate-deep">Confident means at least 85% first-try accuracy and a passed revision. Finishing a lesson alone does not count as mastery.</p>

      <section className="mt-10">
        <SectionTitle eyebrow="Achievements" title={`${earned.size} of ${achievements.length} earned`} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => {
            const at = earned.get(a.id);
            return (
              <li key={a.id} className={cn('flex items-start gap-3 rounded-[var(--radius-card)] border p-4', at ? 'border-ember/50 bg-card' : 'border-dashed border-line bg-paper')}>
                <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', at ? 'bg-ember text-ink' : 'bg-paper-deep text-slate')}>{at ? <Award size={20} aria-hidden /> : <Lock size={17} aria-hidden />}</span>
                <div>
                  <p className={cn('font-semibold', !at && 'text-slate-deep')}>{a.title}</p>
                  <p className="text-sm text-slate-deep">{a.description}</p>
                  {at && <p className="mt-1 text-xs font-semibold text-ember-deep">Earned {formatDate(at)}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><BookOpen size={17} aria-hidden /> Recent lessons</h2>
          {recentLessons.length ? <ul className="space-y-2 text-sm">{recentLessons.map((l) => <li key={l.id}><Link href={`/learn/${l.slug}`} className="font-semibold hover:underline">{l.title}</Link>{l.mastery && <span className="text-slate-deep"> · {MASTERY_LABEL[l.mastery]}</span>}</li>)}</ul> : <p className="text-sm text-slate-deep">None yet.</p>}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><MessagesSquare size={17} aria-hidden /> Recent Lab practice</h2>
          {(labRes.data ?? []).length ? <ul className="space-y-2 text-sm">{((labRes.data ?? []) as unknown as LabRow[]).map((r, i) => r.communication_lessons && <li key={i}><Link href={`/lab/${r.communication_lessons.slug}`} className="font-semibold hover:underline">{r.communication_lessons.title}</Link><span className="text-slate-deep"> · {r.score}%</span></li>)}</ul> : <p className="text-sm text-slate-deep">None yet.</p>}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Newspaper size={17} aria-hidden /> Recently read</h2>
          {(readsRes.data ?? []).length ? <ul className="space-y-2 text-sm">{((readsRes.data ?? []) as unknown as ReadRow[]).map((r, i) => r.tech_articles && <li key={i}><Link href={`/pulse/${r.tech_articles.slug}`} className="font-semibold hover:underline">{r.tech_articles.title}</Link></li>)}</ul> : <p className="text-sm text-slate-deep">None yet.</p>}
        </Card>
      </section>
    </div>
  );
}
