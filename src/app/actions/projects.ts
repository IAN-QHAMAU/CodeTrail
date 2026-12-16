'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getUserId } from '@/lib/auth';

export type ProjectDraft = {
  projectId: string;
  projectUrl: string;
  repoUrl: string;
  description: string;
  reflection: string;
  checklist: number[];
};

const valid = (u: string) => {
  try {
    return Boolean(new URL(u).hostname.includes('.'));
  } catch {
    return false;
  }
};

const url = (v: string) => {
  const t = v.trim();
  if (!t) return null;
  return /^https?:\/\//i.test(t) ? t.slice(0, 500) : `https://${t}`.slice(0, 500);
};

export async function saveProject(d: ProjectDraft) {
  const userId = await getUserId();
  if (!userId) return { ok: false as const, error: 'Please sign in again.' };
  const projectUrl = url(d.projectUrl);
  const repoUrl = url(d.repoUrl);
  for (const u of [projectUrl, repoUrl]) {
    if (u && !valid(u)) return { ok: false as const, error: `"${u}" does not look like a web address.` };
  }
  const supabase = await createClient();
  const { data: existing } = await supabase.from('user_project_submissions').select('completion_status').eq('user_id', userId).eq('project_id', d.projectId).maybeSingle();
  const status = existing?.completion_status === 'submitted' ? 'submitted' : d.checklist.length > 0 || projectUrl || repoUrl ? 'building' : 'planning';
  const { error } = await supabase.from('user_project_submissions').upsert(
    {
      user_id: userId,
      project_id: d.projectId,
      project_url: projectUrl,
      repo_url: repoUrl,
      description: d.description.slice(0, 2000) || null,
      reflection: d.reflection.slice(0, 3000) || null,
      checklist: [...new Set(d.checklist)].sort((a, b) => a - b),
      completion_status: status,
    },
    { onConflict: 'user_id,project_id' },
  );
  if (error) return { ok: false as const, error: 'Could not save just now. Please try again.' };
  revalidatePath('/build');
  return { ok: true as const };
}

export async function submitProject(d: ProjectDraft) {
  const saved = await saveProject(d);
  if (!saved.ok) return saved;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('submit_project', { p_project_id: d.projectId });
  if (error) return { ok: false as const, error: error.message.replace(/^.*?ERROR:\s*/i, '') };
  revalidatePath('/build');
  revalidatePath('/progress');
  revalidatePath('/home');
  return { ok: true as const, data: data as { xp_awarded: number; achievements: string[] } };
}
