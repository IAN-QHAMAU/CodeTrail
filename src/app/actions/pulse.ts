'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getUserId } from '@/lib/auth';

export async function markFactSeen(factId: string) {
  const userId = await getUserId();
  if (!userId) return;
  const supabase = await createClient();
  await supabase.from('user_seen_facts').upsert({ user_id: userId, fact_id: factId }, { onConflict: 'user_id,fact_id', ignoreDuplicates: true });
}

export async function toggleSaved(articleId: string, save: boolean) {
  const userId = await getUserId();
  if (!userId) return { ok: false };
  const supabase = await createClient();
  const { error } = save
    ? await supabase.from('user_saved_articles').upsert({ user_id: userId, article_id: articleId }, { onConflict: 'user_id,article_id', ignoreDuplicates: true })
    : await supabase.from('user_saved_articles').delete().eq('user_id', userId).eq('article_id', articleId);
  revalidatePath('/pulse');
  return { ok: !error };
}

export async function markArticleRead(articleId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('record_article_read', { p_article_id: articleId });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath('/pulse');
  return { ok: true as const, data: data as { xp_awarded: number; first_read: boolean } };
}

export type QuizResult = { score: number; total: number; xp_awarded: number; results: Record<string, { correct: boolean; correct_option: string; explanation: string }> };

export async function submitQuiz(articleId: string, answers: Record<string, string>) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('submit_article_quiz', { p_article_id: articleId, p_answers: answers });
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, data: data as QuizResult };
}

export async function setTopics(topics: string[]) {
  const userId = await getUserId();
  if (!userId) return { ok: false };
  const supabase = await createClient();
  const { data: current } = await supabase.from('user_topic_preferences').select('topic').eq('user_id', userId);
  const have = new Set((current ?? []).map((t) => t.topic as string));
  const want = new Set(topics);
  const add = [...want].filter((t) => !have.has(t)).map((topic) => ({ user_id: userId, topic }));
  const remove = [...have].filter((t) => !want.has(t));
  if (add.length) await supabase.from('user_topic_preferences').insert(add);
  if (remove.length) await supabase.from('user_topic_preferences').delete().eq('user_id', userId).in('topic', remove);
  revalidatePath('/pulse');
  return { ok: true };
}
