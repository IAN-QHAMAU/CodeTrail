'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { ExerciseResult } from '@/lib/types';

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

function fail(message: string): { ok: false; error: string } {
  return { ok: false, error: message.replace(/^.*?ERROR:\s*/i, '') };
}

export async function startLesson(lessonId: string) {
  const supabase = await createClient();
  await supabase.rpc('start_lesson', { p_lesson_id: lessonId });
}

export async function submitExercise(exerciseId: string, answer: unknown, clientPassed?: boolean): Promise<ActionResult<ExerciseResult>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('submit_exercise', {
    p_exercise_id: exerciseId,
    p_answer: answer ?? null,
    p_client_passed: clientPassed ?? null,
  });
  if (error) return fail(error.message);
  return { ok: true, data: data as ExerciseResult };
}

export type CompletionResult = { xp_awarded: number; mastery: string; revision: boolean; achievements: string[] };

export async function completeLesson(lessonId: string, minutes: number): Promise<ActionResult<CompletionResult>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('complete_lesson', { p_lesson_id: lessonId, p_minutes: Math.round(minutes) });
  if (error) return fail(error.message);
  revalidatePath('/home');
  revalidatePath('/learn');
  revalidatePath('/trail');
  return { ok: true, data: data as CompletionResult };
}
