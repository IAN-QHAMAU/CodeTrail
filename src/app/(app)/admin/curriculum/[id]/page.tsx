import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LessonEditor } from '@/components/admin/editors';
import { PublishToggle } from '@/components/admin/controls';

export default async function AdminLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lesson } = await supabase.from('lessons').select('*').eq('id', id).maybeSingle();
  if (!lesson) notFound();
  const [{ data: blocks }, { data: exercises }] = await Promise.all([
    supabase.from('lesson_blocks').select('block_type, content').eq('lesson_id', id).order('block_order'),
    supabase.from('exercises').select('*, exercise_answers(expected_answer, option_feedback, explanation, solution)').eq('lesson_id', id).order('exercise_order'),
  ]);
  const doc = {
    lesson: { slug: lesson.slug, title: lesson.title, description: lesson.description, estimated_minutes: lesson.estimated_minutes, difficulty: lesson.difficulty, skill: lesson.skill, companion: lesson.companion },
    blocks: blocks ?? [],
    exercises: (exercises ?? []).map(({ exercise_answers, id: _id, lesson_id: _l, exercise_order: _o, ...e }) => {
      void _id; void _l; void _o;
      return { ...e, answer: exercise_answers ?? { expected_answer: null, explanation: '' } };
    }),
  };
  return (
    <div>
      <Link href="/admin/curriculum" className="text-sm font-semibold text-slate-deep hover:text-ink">← Curriculum</Link>
      <div className="mb-4 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{lesson.title}</h1>
        <div className="flex items-center gap-4">
          <PublishToggle table="lessons" id={lesson.id} initial={lesson.published} />
          {lesson.published && <Link href={`/learn/${lesson.slug}`} className="text-sm font-semibold underline">View</Link>}
        </div>
      </div>
      <LessonEditor id={lesson.id} doc={doc} />
    </div>
  );
}
