'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { assess, type LabFeedback } from '@/lib/lab/assess';
import type { LabLesson } from '@/lib/types';

export type LabSubmitResult = { attempt: number; xp_awarded: number; achievements: string[]; feedback: LabFeedback };

/**
 * The feedback is recomputed on the server from the stored lesson rules,
 * so the score saved is the one the rules give, not one sent by the browser.
 */
export async function submitLab(lessonId: string, response: string, selfChecked: number[], minutes: number) {
  const text = response.slice(0, 8000);
  if (!text.trim()) return { ok: false as const, error: 'Write your response first.' };
  const supabase = await createClient();
  const { data: lesson, error: le } = await supabase
    .from('communication_lessons')
    .select('min_words, max_words, assessment_criteria, self_review')
    .eq('id', lessonId)
    .single();
  if (le || !lesson) return { ok: false as const, error: 'Activity not found.' };

  const l = lesson as Pick<LabLesson, 'min_words' | 'max_words' | 'assessment_criteria' | 'self_review'>;
  const checked = [...new Set(selfChecked)].filter((i) => Number.isInteger(i) && i >= 0 && i < l.self_review.length);
  const feedback = assess(l, text, checked);
  const selfReview = Object.fromEntries(l.self_review.map((item, i) => [item, checked.includes(i)]));

  const { data, error } = await supabase.rpc('submit_lab_response', {
    p_lesson_id: lessonId,
    p_response: text,
    p_feedback: feedback,
    p_score: feedback.score,
    p_self_review: selfReview,
    p_minutes: Math.round(Math.min(Math.max(minutes, 0), 120)),
  });
  if (error) return { ok: false as const, error: error.message.replace(/^.*?ERROR:\s*/i, '') };
  revalidatePath('/lab');
  revalidatePath('/progress');
  const r = data as { attempt: number; xp_awarded: number; achievements: string[] };
  return { ok: true as const, data: { ...r, feedback } satisfies LabSubmitResult };
}
