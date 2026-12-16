import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { PublishToggle } from '@/components/admin/controls';

export default async function AdminLab() {
  const supabase = await createClient();
  const [tracks, lessons, subs] = await Promise.all([
    supabase.from('communication_tracks').select('id, letter, title, published').order('order_index'),
    supabase.from('communication_lessons').select('id, track_id, title, order_index, published').order('order_index'),
    supabase.from('communication_submissions').select('lesson_id, score'),
  ]);
  const stats = new Map<string, { n: number; total: number }>();
  for (const s of subs.data ?? []) {
    const cur = stats.get(s.lesson_id) ?? { n: 0, total: 0 };
    stats.set(s.lesson_id, { n: cur.n + 1, total: cur.total + s.score });
  }
  return (
    <div className="space-y-6">
      <ButtonLink href="/admin/lab/new" variant="secondary" size="sm">New activity</ButtonLink>
      {(tracks.data ?? []).map((t) => (
        <Card key={t.id}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-semibold">{t.letter}. {t.title}</h2>
            <PublishToggle table="communication_tracks" id={t.id} initial={t.published} />
          </div>
          <ul className="divide-y divide-line">
            {(lessons.data ?? []).filter((l) => l.track_id === t.id).map((l) => {
              const s = stats.get(l.id);
              return (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <Link href={`/admin/lab/${l.id}`} className="font-semibold hover:underline">{l.title}</Link>
                  <span className="flex items-center gap-4 text-xs text-slate-deep">
                    {s ? `${s.n} attempts · avg ${Math.round(s.total / s.n)}%` : 'No attempts'}
                    <PublishToggle table="communication_lessons" id={l.id} initial={l.published} />
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}
