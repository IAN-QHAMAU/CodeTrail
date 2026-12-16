import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { Article } from '@/lib/types';

export type ArticleCard = Pick<Article, 'id' | 'slug' | 'title' | 'summary' | 'section' | 'category' | 'confirmation' | 'source_name' | 'published_at' | 'reading_minutes' | 'min_stage'>;
const CARD = 'id, slug, title, summary, section, category, confirmation, source_name, published_at, reading_minutes, min_stage';

export async function getPulse(userId: string) {
  const supabase = await createClient();
  const [articles, saved, reads, topics] = await Promise.all([
    supabase.from('tech_articles').select(CARD).eq('status', 'published').order('published_at', { ascending: false, nullsFirst: false }).limit(200),
    supabase.from('user_saved_articles').select('article_id').eq('user_id', userId),
    supabase.from('user_article_reads').select('article_id').eq('user_id', userId),
    supabase.from('user_topic_preferences').select('topic').eq('user_id', userId),
  ]);
  return {
    articles: (articles.data ?? []) as ArticleCard[],
    saved: new Set((saved.data ?? []).map((s) => s.article_id as string)),
    read: new Set((reads.data ?? []).map((s) => s.article_id as string)),
    topics: (topics.data ?? []).map((t) => t.topic as string),
  };
}

export type QuizQuestion = { id: string; question: string; options: { id: string; text: string }[] };

export async function getArticle(userId: string, slug: string) {
  const supabase = await createClient();
  const { data: article } = await supabase.from('tech_articles').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
  if (!article) return null;
  const [quiz, saved, read, attempt, related] = await Promise.all([
    // The correct option is never sent to the browser; the quiz is scored on the server.
    supabase.from('tech_article_quizzes').select('id, question, options').eq('article_id', article.id).order('question_order'),
    supabase.from('user_saved_articles').select('id').eq('user_id', userId).eq('article_id', article.id).maybeSingle(),
    supabase.from('user_article_reads').select('id').eq('user_id', userId).eq('article_id', article.id).maybeSingle(),
    supabase.from('tech_quiz_attempts').select('score, total').eq('user_id', userId).eq('article_id', article.id).order('completed_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('tech_articles').select(CARD).eq('status', 'published').eq('category', article.category).neq('id', article.id).order('published_at', { ascending: false, nullsFirst: false }).limit(3),
  ]);
  return {
    article: article as Article,
    quiz: (quiz.data ?? []) as QuizQuestion[],
    saved: Boolean(saved.data),
    read: Boolean(read.data),
    lastQuiz: attempt.data as { score: number; total: number } | null,
    related: (related.data ?? []) as ArticleCard[],
  };
}
