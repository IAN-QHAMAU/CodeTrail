import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';

/** The signed-in user's id, validated against the auth server's signing keys. */
export const getUserId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return (data?.claims?.sub as string | undefined) ?? null;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const id = await getUserId();
  if (!id) return null;
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (data) return data as Profile;
  // An account can exist without a profile (for example, created before the
  // schema was set up). Create it, then read it again.
  await supabase.rpc('ensure_profile');
  const { data: created } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  return (created as Profile | null) ?? null;
});

/** For signed-in pages: returns the profile or redirects. */
export async function requireProfile(options: { allowUnonboarded?: boolean } = {}): Promise<Profile> {
  const id = await getUserId();
  if (!id) redirect('/auth/sign-in');
  const profile = await getProfile();
  if (!profile) redirect('/auth/sign-in?error=profile');
  if (!profile.onboarded && !options.allowUnonboarded) redirect('/onboarding');
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== 'admin') redirect('/home');
  return profile;
}
