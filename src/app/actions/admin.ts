'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';

/**
 * Admin actions. Each one checks the admin role here, and the database checks
 * it again through Row Level Security, so a learner cannot use them even by
 * calling them directly.
 */

type Result = { ok: true; id?: string } | { ok: false; error: string };
const fail = (e: { message: string } | string): Result => ({ ok: false, error: typeof e === 'string' ? e : e.message });

function pick<T extends Record<string, unknown>>(obj: T, keys: readonly string[]) {
  return Object.fromEntries(Object.entries(obj).filter(([k]) => keys.includes(k)));
}

const SLUG = /^[a-z0-9-]+$/;

// ---------------------------------------------------------------- publish toggles

const PUBLISHABLE = {
  learning_stages: 'published',
  lessons: 'published',
  projects: 'published',
  communication_tracks: 'published',
  communication_lessons: 'published',
  tech_facts: 'published',
} as const;

export async function setPublished(table: keyof typeof PUBLISHABLE, id: string, published: boolean): Promise<Result> {
  await requireAdmin();
  if (!(table in PUBLISHABLE)) return fail('Unknown table');
  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ published }).eq('id', id);
  if (error) return fail(error);
  revalidatePath('/', 'layout');
  return { ok: true };
}

// ---------------------------------------------------------------- curriculum

const LESSON_FIELDS = ['title', 'description', 'estimated_minutes', 'difficulty', 'skill', 'companion', 'lesson_order', 'slug'] as const;
const EXERCISE_FIELDS = ['exercise_type', 'instructions', 'starter_code', 'language', 'options', 'checks', 'hints', 'xp'] as const;

export type LessonDocument = {
  lesson: Record<string, unknown>;
  blocks: { block_type: string; content: Record<string, unknown> }[];
  exercises: (Record<string, unknown> & { answer?: { expected_answer?: unknown; option_feedback?: unknown; explanation?: string; solution?: string | null } })[];
};

export async function saveLessonDocument(lessonId: string, doc: LessonDocument): Promise<Result> {
  await requireAdmin();
  if (!doc || typeof doc !== 'object' || !doc.lesson || !Array.isArray(doc.blocks) || !Array.isArray(doc.exercises)) {
    return fail('The document needs "lesson", "blocks" and "exercises".');
  }
  const lesson = pick(doc.lesson, LESSON_FIELDS);
  if (lesson.slug !== undefined && !SLUG.test(String(lesson.slug))) return fail('Slugs use lowercase letters, numbers and hyphens only.');
  for (const [i, e] of doc.exercises.entries()) {
    if (!e.answer?.explanation) return fail(`Exercise ${i + 1} needs answer.explanation.`);
  }
  const exerciseRefs = doc.blocks.filter((b) => b.block_type === 'exercise').map((b) => Number(b.content?.ref));
  for (const r of exerciseRefs) {
    if (!(r >= 1 && r <= doc.exercises.length)) return fail(`An exercise block points to exercise ${r}, which does not exist.`);
  }

  const supabase = await createClient();
  const { error: le } = await supabase.from('lessons').update(lesson).eq('id', lessonId);
  if (le) return fail(le);

  // Blocks hold no learner data, so they are replaced wholesale.
  const { error: bd } = await supabase.from('lesson_blocks').delete().eq('lesson_id', lessonId);
  if (bd) return fail(bd);
  if (doc.blocks.length) {
    const { error: bi } = await supabase.from('lesson_blocks').insert(doc.blocks.map((b, i) => ({ lesson_id: lessonId, block_order: i + 1, block_type: b.block_type, content: b.content ?? {} })));
    if (bi) return fail(bi);
  }

  // Exercises are matched by position so learners' attempts are kept.
  const { data: existing } = await supabase.from('exercises').select('id, exercise_order').eq('lesson_id', lessonId);
  const byOrder = new Map((existing ?? []).map((e) => [e.exercise_order as number, e.id as string]));
  for (const [i, e] of doc.exercises.entries()) {
    const order = i + 1;
    const row = { ...pick(e, EXERCISE_FIELDS), lesson_id: lessonId, exercise_order: order };
    let id = byOrder.get(order);
    if (id) {
      const { error } = await supabase.from('exercises').update(row).eq('id', id);
      if (error) return fail(`Exercise ${order}: ${error.message}`);
    } else {
      const { data, error } = await supabase.from('exercises').insert(row).select('id').single();
      if (error) return fail(`Exercise ${order}: ${error.message}`);
      id = data.id as string;
    }
    const a = e.answer!;
    const { error: ae } = await supabase.from('exercise_answers').upsert({ exercise_id: id, expected_answer: a.expected_answer ?? null, option_feedback: a.option_feedback ?? null, explanation: a.explanation, solution: a.solution ?? null });
    if (ae) return fail(`Exercise ${order} answer: ${ae.message}`);
  }
  const extra = (existing ?? []).filter((e) => (e.exercise_order as number) > doc.exercises.length).map((e) => e.id as string);
  if (extra.length) {
    const { error } = await supabase.from('exercises').delete().in('id', extra);
    if (error) return fail(error);
  }
  revalidatePath('/admin/curriculum');
  revalidatePath('/learn', 'layout');
  return { ok: true };
}

export async function createModule(_: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const stage_id = String(form.get('stage_id') ?? '');
  const title = String(form.get('title') ?? '').trim();
  if (!stage_id || !title) return fail('Choose a stage and give the module a title.');
  const supabase = await createClient();
  const { data: last } = await supabase.from('modules').select('module_order').eq('stage_id', stage_id).order('module_order', { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from('modules').insert({ stage_id, title, description: String(form.get('description') ?? '').trim() || null, module_order: (last?.module_order ?? 0) + 1 });
  if (error) return fail(error);
  revalidatePath('/admin/curriculum');
  return { ok: true };
}

export async function createLesson(_: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const module_id = String(form.get('module_id') ?? '');
  const slug = String(form.get('slug') ?? '').trim();
  const title = String(form.get('title') ?? '').trim();
  const skill = String(form.get('skill') ?? '').trim();
  if (!module_id || !title || !skill) return fail('Module, title and skill are required.');
  if (!SLUG.test(slug)) return fail('Slugs use lowercase letters, numbers and hyphens only.');
  const supabase = await createClient();
  const { data: last } = await supabase.from('lessons').select('lesson_order').eq('module_id', module_id).order('lesson_order', { ascending: false }).limit(1).maybeSingle();
  const { data, error } = await supabase.from('lessons').insert({ module_id, slug, title, skill, lesson_order: (last?.lesson_order ?? 0) + 1, published: false }).select('id').single();
  if (error) return fail(error);
  redirect(`/admin/curriculum/${data.id}`);
}

// ---------------------------------------------------------------- Communication Lab

const LAB_FIELDS = ['slug', 'title', 'summary', 'content', 'exercise_type', 'prompt', 'scenario', 'audience', 'starter_text', 'assessment_criteria', 'self_review', 'model_answer', 'min_words', 'max_words', 'time_limit_seconds', 'estimated_minutes', 'related_stage', 'xp', 'order_index', 'track_id'] as const;

export async function saveLabLesson(id: string | null, doc: Record<string, unknown>): Promise<Result> {
  await requireAdmin();
  if (!doc || typeof doc !== 'object') return fail('Expected a JSON object.');
  const row = pick(doc, LAB_FIELDS);
  if (row.slug !== undefined && !SLUG.test(String(row.slug))) return fail('Slugs use lowercase letters, numbers and hyphens only.');
  const supabase = await createClient();
  if (id) {
    const { error } = await supabase.from('communication_lessons').update(row).eq('id', id);
    if (error) return fail(error);
    revalidatePath('/admin/lab');
    revalidatePath('/lab', 'layout');
    return { ok: true, id };
  }
  const { data, error } = await supabase.from('communication_lessons').insert({ ...row, published: false }).select('id').single();
  if (error) return fail(error);
  revalidatePath('/admin/lab');
  return { ok: true, id: data.id as string };
}

// ---------------------------------------------------------------- Tech Pulse

const ARTICLE_FIELDS = ['slug', 'title', 'summary', 'section', 'category', 'content_type', 'confirmation', 'what_happened', 'what_is_it', 'why_it_matters', 'who_is_affected', 'beginner_takeaway', 'content', 'deeper_content', 'diagram', 'source_name', 'source_url', 'published_at', 'retrieved_at', 'reading_minutes', 'tags', 'min_stage', 'related_skills', 'reflection_question', 'exploration_task', 'further_reading'] as const;

export async function saveArticle(id: string, doc: Record<string, unknown> & { quiz?: unknown }): Promise<Result> {
  await requireAdmin();
  if (!doc || typeof doc !== 'object') return fail('Expected a JSON object.');
  const row = pick(doc, ARTICLE_FIELDS);
  if (row.slug !== undefined && !SLUG.test(String(row.slug))) return fail('Slugs use lowercase letters, numbers and hyphens only.');
  const supabase = await createClient();
  const { error } = await supabase.from('tech_articles').update(row).eq('id', id);
  if (error) return fail(error);
  if (Array.isArray(doc.quiz)) {
    const quiz = doc.quiz as { question: string; options: { id: string; text: string }[]; correct_option: string; explanation: string }[];
    for (const [i, q] of quiz.entries()) {
      if (!q.question || !Array.isArray(q.options) || !q.options.some((o) => o.id === q.correct_option) || !q.explanation) {
        return fail(`Quiz question ${i + 1} needs a question, options, a correct_option matching one option id, and an explanation.`);
      }
    }
    const { error: de } = await supabase.from('tech_article_quizzes').delete().eq('article_id', id);
    if (de) return fail(de);
    if (quiz.length) {
      const { error: qe } = await supabase.from('tech_article_quizzes').insert(quiz.map((q, i) => ({ article_id: id, question_order: i + 1, question: q.question, options: q.options, correct_option: q.correct_option, explanation: q.explanation })));
      if (qe) return fail(qe);
    }
  }
  revalidatePath('/admin/pulse');
  revalidatePath('/pulse', 'layout');
  return { ok: true, id };
}

export async function setArticleStatus(id: string, status: 'draft' | 'published' | 'archived'): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('tech_articles').update({ status }).eq('id', id);
  if (error) {
    if (error.message.includes('tech_articles_sourced')) return fail('A news article needs a source name, source link, source publish date and retrieved date before it can be published.');
    if (error.message.includes('tech_articles_evergreen')) return fail('Big Idea articles must be marked evergreen, and only Big Idea articles can be.');
    return fail(error);
  }
  revalidatePath('/admin/pulse');
  revalidatePath('/pulse', 'layout');
  return { ok: true };
}

function slugify(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'article';
}

export async function draftFromFeedItem(itemId: string): Promise<Result> {
  const admin = await requireAdmin();
  const supabase = await createClient();
  const { data: item, error } = await supabase.from('tech_feed_items').select('id, title, url, published_at, retrieved_at, tech_sources(name, category)').eq('id', itemId).single();
  if (error || !item) return fail('Feed item not found.');
  const source = item.tech_sources as unknown as { name: string; category: string } | null;
  const { data, error: ie } = await supabase
    .from('tech_articles')
    .insert({
      slug: `${slugify(item.title)}-${Math.random().toString(36).slice(2, 6)}`,
      title: item.title,
      summary: 'Write a one or two sentence summary in plain language.',
      section: 'two_minutes',
      category: source?.category ?? 'web',
      content_type: 'release',
      confirmation: 'confirmed',
      source_name: source?.name ?? null,
      source_url: item.url,
      published_at: item.published_at,
      retrieved_at: item.retrieved_at,
      status: 'draft',
      feed_item_id: item.id,
      created_by: admin.id,
    })
    .select('id')
    .single();
  if (ie) return fail(ie);
  await supabase.from('tech_feed_items').update({ status: 'drafted' }).eq('id', itemId);
  redirect(`/admin/pulse/${data.id}`);
}

export async function createEvergreenArticle(): Promise<Result> {
  const admin = await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tech_articles')
    .insert({ slug: `big-idea-${Date.now().toString(36)}`, title: 'Untitled Big Idea', summary: 'One or two sentences.', section: 'big_idea', category: 'web', content_type: 'evergreen', confirmation: 'evergreen', status: 'draft', created_by: admin.id })
    .select('id')
    .single();
  if (error) return fail(error);
  redirect(`/admin/pulse/${data.id}`);
}

export async function dismissFeedItem(itemId: string): Promise<Result> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('tech_feed_items').update({ status: 'dismissed' }).eq('id', itemId);
  if (error) return fail(error);
  revalidatePath('/admin/pulse');
  return { ok: true };
}

export async function addFact(_: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const fact = String(form.get('fact') ?? '').trim();
  const source_name = String(form.get('source_name') ?? '').trim();
  const source_url = String(form.get('source_url') ?? '').trim();
  if (!fact || fact.length > 280) return fail('A fact is required, up to 280 characters.');
  if (!source_name || !/^https?:\/\//i.test(source_url)) return fail('Every fact needs a source name and a link to it.');
  const supabase = await createClient();
  const { error } = await supabase.from('tech_facts').insert({ fact, source_name, source_url, min_stage: Number(form.get('min_stage') ?? 1) || 1 });
  if (error) return fail(error);
  revalidatePath('/admin/facts');
  return { ok: true };
}
