import 'server-only';
import { createClient } from '@/lib/supabase/server';

export async function getLabSuggestion(userId: string, stageNumber: number) {
  const supabase = await createClient();
  const [{ data: lessons }, { data: subs }] = await Promise.all([
    supabase.from('communication_lessons').select('slug, title, summary, estimated_minutes, related_stage, order_index, communication_tracks(order_index, title)').eq('published', true),
    supabase.from('communication_submissions').select('lesson_id, communication_lessons(slug)').eq('user_id', userId),
  ]);
  type Row = { slug: string; title: string; summary: string; estimated_minutes: number; related_stage: number | null; order_index: number; communication_tracks: { order_index: number; title: string } | null };
  const done = new Set(((subs ?? []) as unknown as { communication_lessons: { slug: string } | null }[]).map((s) => s.communication_lessons?.slug));
  const candidates = ((lessons ?? []) as unknown as Row[])
    .filter((l) => !done.has(l.slug) && (l.related_stage ?? 1) <= stageNumber)
    .sort((a, b) => (b.related_stage ?? 1) - (a.related_stage ?? 1) || (a.communication_tracks?.order_index ?? 0) - (b.communication_tracks?.order_index ?? 0) || a.order_index - b.order_index);
  return candidates[0] ?? null;
}

export async function getPulseSuggestion(userId: string, stageNumber: number) {
  const supabase = await createClient();
  const [{ data: articles }, { data: reads }, { data: topics }] = await Promise.all([
    supabase.from('tech_articles').select('slug, title, summary, section, category, reading_minutes, published_at, min_stage').eq('status', 'published').lte('min_stage', stageNumber).order('published_at', { ascending: false, nullsFirst: false }).limit(60),
    supabase.from('user_article_reads').select('article_id, tech_articles(slug)').eq('user_id', userId),
    supabase.from('user_topic_preferences').select('topic').eq('user_id', userId),
  ]);
  const read = new Set(((reads ?? []) as unknown as { tech_articles: { slug: string } | null }[]).map((r) => r.tech_articles?.slug));
  const followed = new Set((topics ?? []).map((t) => t.topic as string));
  const unread = (articles ?? []).filter((a) => !read.has(a.slug));
  return unread.find((a) => followed.has(a.category) && a.section !== 'big_idea') ?? unread.find((a) => a.section !== 'big_idea') ?? unread[0] ?? null;
}
