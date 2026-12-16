import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { LabLesson, LabTrack } from '@/lib/types';
import type { LabFeedback } from '@/lib/lab/assess';

export type LabSubmission = { id: string; response: string; feedback: LabFeedback; score: number; attempt_number: number; submitted_at: string };

export async function getLabOverview(userId: string) {
  const supabase = await createClient();
  const [tracksRes, lessonsRes, subsRes] = await Promise.all([
    supabase.from('communication_tracks').select('*').eq('published', true).order('order_index'),
    supabase.from('communication_lessons').select('id, track_id, slug, title, summary, exercise_type, estimated_minutes, related_stage, order_index, xp').eq('published', true).order('order_index'),
    supabase.from('communication_submissions').select('lesson_id, score, attempt_number').eq('user_id', userId),
  ]);
  const best = new Map<string, { score: number; attempts: number }>();
  for (const s of subsRes.data ?? []) {
    const cur = best.get(s.lesson_id) ?? { score: 0, attempts: 0 };
    best.set(s.lesson_id, { score: Math.max(cur.score, s.score), attempts: Math.max(cur.attempts, s.attempt_number) });
  }
  type Row = Pick<LabLesson, 'id' | 'track_id' | 'slug' | 'title' | 'summary' | 'exercise_type' | 'estimated_minutes' | 'related_stage' | 'order_index' | 'xp'>;
  const lessons = (lessonsRes.data ?? []) as Row[];
  return ((tracksRes.data ?? []) as LabTrack[]).map((t) => {
    const ls = lessons.filter((l) => l.track_id === t.id).map((l) => ({ ...l, best: best.get(l.id) ?? null }));
    return { ...t, lessons: ls, done: ls.filter((l) => l.best).length };
  });
}

export async function getLabLesson(userId: string, slug: string) {
  const supabase = await createClient();
  const { data: lesson } = await supabase.from('communication_lessons').select('*, communication_tracks(slug, letter, title)').eq('slug', slug).eq('published', true).maybeSingle();
  if (!lesson) return null;
  const { data: subs } = await supabase
    .from('communication_submissions')
    .select('id, response, feedback, score, attempt_number, submitted_at')
    .eq('user_id', userId)
    .eq('lesson_id', lesson.id)
    .order('attempt_number');
  const { communication_tracks: track, ...rest } = lesson as LabLesson & { communication_tracks: { slug: string; letter: string; title: string } };
  return { lesson: rest as LabLesson, track, submissions: (subs ?? []) as LabSubmission[] };
}
