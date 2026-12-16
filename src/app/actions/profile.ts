'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getUserId } from '@/lib/auth';

const EXPERIENCE = ['none', 'a_little', 'some'];
const GOALS = ['career', 'build_idea', 'school', 'curiosity'];
const AVATARS = ['sprout', 'pixel', 'byte', 'echo', 'flux'];

function validTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function completeOnboarding(_: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const userId = await getUserId();
  if (!userId) redirect('/auth/sign-in');
  const display_name = String(formData.get('name') ?? '').trim();
  const experience_level = String(formData.get('experience') ?? '');
  const learning_goal = String(formData.get('goal') ?? '');
  const weekly_target = Number(formData.get('weekly') ?? 4);
  const prior_exposure = String(formData.get('prior') ?? '').trim().slice(0, 300) || null;
  const timezone = String(formData.get('timezone') ?? 'UTC');

  if (!display_name || display_name.length > 40) return { error: 'Please enter a name of up to 40 characters.' };
  if (!EXPERIENCE.includes(experience_level)) return { error: 'Choose your experience so far.' };
  if (!GOALS.includes(learning_goal)) return { error: 'Choose what you most want from CodeTrail.' };
  if (![3, 4, 5].includes(weekly_target)) return { error: 'Choose 3, 4 or 5 days a week.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ display_name, experience_level, learning_goal, weekly_target, prior_exposure, timezone: validTimezone(timezone) ? timezone : 'UTC', onboarded: true })
    .eq('id', userId);
  if (error) return { error: 'We could not save that. Please try again.' };
  await supabase.rpc('set_weekly_target', { p_target: weekly_target });
  redirect('/home?welcome=1');
}

export type SettingsState = { error?: string; message?: string };

export async function updateSettings(_: SettingsState, formData: FormData): Promise<SettingsState> {
  const userId = await getUserId();
  if (!userId) redirect('/auth/sign-in');
  const display_name = String(formData.get('name') ?? '').trim();
  const weekly_target = Number(formData.get('weekly') ?? 4);
  const timezone = String(formData.get('timezone') ?? 'UTC');
  const avatar = String(formData.get('avatar') ?? 'sprout');
  const learning_goal = String(formData.get('goal') ?? '');
  const trail_notes_enabled = formData.get('trail_notes') === 'on';

  if (!display_name || display_name.length > 40) return { error: 'Please enter a name of up to 40 characters.' };
  if (![3, 4, 5].includes(weekly_target)) return { error: 'Weekly target must be 3, 4 or 5 days.' };
  if (!validTimezone(timezone)) return { error: 'That timezone is not recognised.' };
  if (!AVATARS.includes(avatar)) return { error: 'Choose one of the companions.' };
  if (learning_goal && !GOALS.includes(learning_goal)) return { error: 'Choose a goal from the list.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ display_name, timezone, avatar, trail_notes_enabled, ...(learning_goal ? { learning_goal } : {}) })
    .eq('id', userId);
  if (error) return { error: 'We could not save your settings. Please try again.' };
  const { error: targetError } = await supabase.rpc('set_weekly_target', { p_target: weekly_target });
  if (targetError) return { error: 'Saved, but the weekly target did not update. Please try again.' };
  revalidatePath('/', 'layout');
  return { message: 'Settings saved.' };
}
