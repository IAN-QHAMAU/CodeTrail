'use client';

import { useEffect } from 'react';
import { setQueueRunner, flushQueue } from '@/lib/offline/queue';
import { submitExercise, completeLesson } from '@/app/actions/learning';

/** Connects the offline queue to the server actions that replay it. */
export function QueueRunner() {
  useEffect(() => {
    setQueueRunner(async (a) => {
      if (a.kind === 'exercise') return (await submitExercise(a.exerciseId, a.answer, a.clientPassed)).ok;
      if (a.kind === 'complete_lesson') return (await completeLesson(a.lessonId, a.minutes)).ok;
      return true;
    });
    if (navigator.onLine) void flushQueue();
  }, []);
  return null;
}
