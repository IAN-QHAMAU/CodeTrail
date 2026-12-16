import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { Fact } from '@/components/shell/trail-note';

/** One unseen fact suitable for the learner's stage, or null. */
export async function pickFact(userId: string, stageNumber: number, enabled: boolean): Promise<Fact | null> {
  if (!enabled) return null;
  const supabase = await createClient();
  const [{ data: facts }, { data: seen }] = await Promise.all([
    supabase.from('tech_facts').select('id, fact, source_name, source_url').eq('published', true).lte('min_stage', stageNumber),
    supabase.from('user_seen_facts').select('fact_id').eq('user_id', userId),
  ]);
  const seenIds = new Set((seen ?? []).map((s) => s.fact_id));
  const pool = (facts ?? []).filter((f) => !seenIds.has(f.id));
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)] as Fact;
}
