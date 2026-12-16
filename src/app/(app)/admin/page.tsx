import { createClient } from '@/lib/supabase/server';
import { levelFromXp } from '@/lib/learning/levels';
import { Card, SectionTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

export default async function AdminOverview() {
  const supabase = await createClient();
  const count = (table: string) => supabase.from(table).select('*', { count: 'exact', head: true });
  const [learners, lessons, lab, articles, feed, sources, progress, labSubs, streaks] = await Promise.all([
    supabase.from('profiles').select('id, display_name, total_xp, weekly_target, created_at, role').order('created_at'),
    count('lessons'),
    count('communication_lessons'),
    supabase.from('tech_articles').select('status'),
    supabase.from('tech_feed_items').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('tech_sources').select('id', { count: 'exact', head: true }).not('last_error', 'is', null),
    supabase.from('user_lesson_progress').select('user_id, status'),
    supabase.from('communication_submissions').select('user_id, lesson_id'),
    supabase.from('user_streaks').select('user_id, current_streak, last_active_date'),
  ]);

  const done = new Map<string, number>();
  for (const p of progress.data ?? []) if (p.status === 'completed') done.set(p.user_id, (done.get(p.user_id) ?? 0) + 1);
  const labDone = new Map<string, Set<string>>();
  for (const s of labSubs.data ?? []) labDone.set(s.user_id, (labDone.get(s.user_id) ?? new Set()).add(s.lesson_id));
  const streak = new Map((streaks.data ?? []).map((s) => [s.user_id as string, s]));
  const published = (articles.data ?? []).filter((a) => a.status === 'published').length;
  const drafts = (articles.data ?? []).filter((a) => a.status === 'draft').length;

  const stats = [
    { label: 'Learners', value: (learners.data ?? []).filter((l) => l.role === 'learner').length },
    { label: 'Lessons', value: lessons.count ?? 0 },
    { label: 'Lab activities', value: lab.count ?? 0 },
    { label: 'Articles live / draft', value: `${published} / ${drafts}` },
    { label: 'Feed items to review', value: feed.count ?? 0 },
    { label: 'Sources with errors', value: sources.count ?? 0 },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="font-display text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-deep">{s.label}</p>
          </Card>
        ))}
      </div>

      <section className="mt-10">
        <SectionTitle title="Learners" />
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate-deep">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Level</th><th className="px-4 py-3">Lessons</th><th className="px-4 py-3">Lab</th><th className="px-4 py-3">Week streak</th><th className="px-4 py-3">Last active</th><th className="px-4 py-3">Joined</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(learners.data ?? []).map((l) => {
                const s = streak.get(l.id);
                return (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-semibold">{l.display_name ?? 'Not set'}{l.role === 'admin' && <span className="ml-2 text-xs text-slate-deep">admin</span>}</td>
                    <td className="px-4 py-3">{levelFromXp(l.total_xp).level} <span className="text-slate-deep">({l.total_xp} XP)</span></td>
                    <td className="px-4 py-3">{done.get(l.id) ?? 0}</td>
                    <td className="px-4 py-3">{labDone.get(l.id)?.size ?? 0}</td>
                    <td className="px-4 py-3">{s?.current_streak ?? 0} / target {l.weekly_target}</td>
                    <td className="px-4 py-3">{s?.last_active_date ? formatDate(s.last_active_date) : 'Never'}</td>
                    <td className="px-4 py-3">{formatDate(l.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
}
