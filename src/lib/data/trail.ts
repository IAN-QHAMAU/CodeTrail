import 'server-only';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Block, Exercise, Lesson, Module, Stage, Mastery, Project, ProjectSubmission } from '@/lib/types';

export type LessonWithProgress = Lesson & { status: 'not_started' | 'started' | 'completed'; mastery: Mastery | null; updated_at: string | null };
export type ModuleWithLessons = Module & { lessons: LessonWithProgress[] };
export type StageWithProgress = Stage & {
  modules: ModuleWithLessons[];
  projects: (Project & { submission: ProjectSubmission | null })[];
  lessonCount: number;
  completedCount: number;
  unlocked: boolean;
  lockReason: string | null;
};

/** The whole trail with this learner's progress. One round of queries, cached per request. */
export const getTrail = cache(async (userId: string): Promise<StageWithProgress[]> => {
  const supabase = await createClient();
  const [stagesRes, modulesRes, lessonsRes, progressRes, projectsRes, subsRes] = await Promise.all([
    supabase.from('learning_stages').select('*').eq('published', true).order('stage_number'),
    supabase.from('modules').select('*').order('module_order'),
    supabase.from('lessons').select('*').eq('published', true).order('lesson_order'),
    supabase.from('user_lesson_progress').select('lesson_id, status, mastery_level, updated_at').eq('user_id', userId),
    supabase.from('projects').select('*').eq('published', true).order('project_order'),
    supabase.from('user_project_submissions').select('*').eq('user_id', userId),
  ]);
  for (const r of [stagesRes, modulesRes, lessonsRes, progressRes, projectsRes, subsRes]) {
    if (r.error) throw new Error(r.error.message);
  }

  const progress = new Map((progressRes.data ?? []).map((p) => [p.lesson_id as string, p]));
  const subs = new Map((subsRes.data ?? []).map((s) => [s.project_id as string, s as ProjectSubmission]));

  const stages = (stagesRes.data as Stage[]).map((stage) => {
    const modules = (modulesRes.data as Module[])
      .filter((m) => m.stage_id === stage.id)
      .map((m) => ({
        ...m,
        lessons: (lessonsRes.data as Lesson[])
          .filter((l) => l.module_id === m.id)
          .map((l) => {
            const p = progress.get(l.id);
            return { ...l, status: (p?.status ?? 'not_started') as LessonWithProgress['status'], mastery: (p?.status === 'completed' ? p.mastery_level : null) as Mastery | null, updated_at: (p?.updated_at as string) ?? null };
          }),
      }));
    const all = modules.flatMap((m) => m.lessons);
    return {
      ...stage,
      modules,
      projects: (projectsRes.data as Project[]).filter((p) => p.stage_id === stage.id).map((p) => ({ ...p, submission: subs.get(p.id) ?? null })),
      lessonCount: all.length,
      completedCount: all.filter((l) => l.status === 'completed').length,
      unlocked: true,
      lockReason: null as string | null,
    };
  });

  // A stage opens when every lesson in the stage before it is complete.
  // Earlier stages always stay open for revisiting.
  for (let i = 1; i < stages.length; i++) {
    const prev = stages[i - 1];
    if (!prev.unlocked || prev.completedCount < prev.lessonCount) {
      stages[i].unlocked = false;
      stages[i].lockReason = prev.unlocked
        ? `Opens when you finish the Stage ${prev.stage_number} lessons (${prev.completedCount} of ${prev.lessonCount} done).`
        : `Opens after Stage ${prev.stage_number}.`;
    }
  }
  return stages;
});

export function flatLessons(trail: StageWithProgress[]) {
  return trail.flatMap((s) => s.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, stage: s, module: m }))));
}

/** The lesson to continue: the most recently started unfinished lesson, otherwise the first unfinished one in an open stage. */
export function nextLesson(trail: StageWithProgress[]) {
  const open = flatLessons(trail).filter((l) => l.stage.unlocked);
  const started = open.filter((l) => l.status === 'started').sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''));
  return started[0] ?? open.find((l) => l.status !== 'completed') ?? null;
}

export function currentStage(trail: StageWithProgress[]) {
  const next = nextLesson(trail);
  if (next) return next.stage;
  const open = trail.filter((s) => s.unlocked);
  return open[open.length - 1] ?? trail[0] ?? null;
}

export type LessonPageData = {
  lesson: Lesson;
  blocks: Block[];
  exercises: Exercise[];
  stage: StageWithProgress;
  module: ModuleWithLessons;
  prev: LessonWithProgress | null;
  next: LessonWithProgress | null;
  status: LessonWithProgress['status'];
  attempts: Record<string, { attempts: number; correct: boolean }>;
  links: { message: string; href: string; kind: 'lab' | 'article' }[];
};

export async function getLessonPage(userId: string, slug: string): Promise<LessonPageData | null> {
  const trail = await getTrail(userId);
  const flat = flatLessons(trail);
  const idx = flat.findIndex((l) => l.slug === slug);
  if (idx === -1) return null;
  const entry = flat[idx];

  const supabase = await createClient();
  const [blocksRes, exRes, attemptsRes, linksRes] = await Promise.all([
    supabase.from('lesson_blocks').select('*').eq('lesson_id', entry.id).order('block_order'),
    supabase.from('exercises').select('*').eq('lesson_id', entry.id).order('exercise_order'),
    supabase.from('user_exercise_attempts').select('exercise_id, is_correct').eq('user_id', userId),
    supabase
      .from('curriculum_links')
      .select('message, to_lab_lesson_id, to_article_id, communication_lessons(slug), tech_articles(slug)')
      .eq('from_lesson_id', entry.id),
  ]);

  const exercises = (exRes.data ?? []) as Exercise[];
  const ids = new Set(exercises.map((e) => e.id));
  const attempts: LessonPageData['attempts'] = {};
  for (const a of attemptsRes.data ?? []) {
    if (!ids.has(a.exercise_id)) continue;
    const cur = attempts[a.exercise_id] ?? { attempts: 0, correct: false };
    attempts[a.exercise_id] = { attempts: cur.attempts + 1, correct: cur.correct || a.is_correct };
  }

  type LinkRow = { message: string; communication_lessons: { slug: string } | null; tech_articles: { slug: string } | null };
  const links = ((linksRes.data ?? []) as unknown as LinkRow[])
    .map((l) =>
      l.communication_lessons
        ? { message: l.message, href: `/lab/${l.communication_lessons.slug}`, kind: 'lab' as const }
        : l.tech_articles
          ? { message: l.message, href: `/pulse/${l.tech_articles.slug}`, kind: 'article' as const }
          : null,
    )
    .filter(Boolean) as LessonPageData['links'];

  const { stage, module, ...lesson } = entry;
  return {
    lesson: lesson as Lesson,
    blocks: (blocksRes.data ?? []) as Block[],
    exercises,
    stage,
    module,
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx < flat.length - 1 ? flat[idx + 1] : null,
    status: entry.status,
    attempts,
    links,
  };
}
