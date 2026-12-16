'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { siteUrl, supabaseEnv } from '@/lib/supabase/env';

export type FormState = { error?: string; message?: string; fields?: Record<string, string> };

const notConfigured: FormState = { error: 'CodeTrail is not connected to its database yet. Add the Supabase keys to .env.local and restart.' };

function safeNext(value: FormDataEntryValue | null, fallback = '/home') {
  const v = typeof value === 'string' ? value : '';
  return v.startsWith('/') && !v.startsWith('//') ? v : fallback;
}

function friendly(message: string) {
  if (/invalid login credentials/i.test(message)) return 'That email and password do not match. Check for typos, or reset your password.';
  if (/email not confirmed/i.test(message)) return 'Please confirm your email first. Check your inbox for the link we sent.';
  if (/already registered|already been registered/i.test(message)) return 'An account with this email already exists. Try signing in instead.';
  if (/rate limit/i.test(message)) return 'Too many attempts. Please wait a minute and try again.';
  if (/password/i.test(message) && /least/i.test(message)) return 'Your password needs to be at least 8 characters.';
  return message;
}

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseEnv().configured) return notConfigured;
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Enter your email and password.', fields: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: friendly(error.message), fields: { email } };
  redirect(safeNext(formData.get('next')));
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseEnv().configured) return notConfigured;
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const fields = { name, email };
  if (!name) return { error: 'Tell us what to call you.', fields };
  if (name.length > 40) return { error: 'Please use 40 characters or fewer for your name.', fields };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter a valid email address.', fields };
  if (password.length < 8) return { error: 'Your password needs to be at least 8 characters.', fields };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: name }, emailRedirectTo: `${siteUrl()}/auth/callback?next=/onboarding` },
  });
  if (error) return { error: friendly(error.message), fields };
  // If email confirmation is disabled, a session exists immediately.
  if (data.session) redirect('/onboarding');
  redirect(`/auth/check-email?email=${encodeURIComponent(email)}`);
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseEnv().configured) return notConfigured;
  const email = String(formData.get('email') ?? '').trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter the email you signed up with.', fields: { email } };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/auth/reset` });
  if (error && /rate limit/i.test(error.message)) return { error: friendly(error.message), fields: { email } };
  // Same message whether or not the account exists, so emails cannot be probed.
  return { message: 'If an account exists for that email, a reset link is on its way. It expires in one hour.' };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseEnv().configured) return notConfigured;
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  if (password.length < 8) return { error: 'Your new password needs to be at least 8 characters.' };
  if (password !== confirm) return { error: 'The two passwords do not match.' };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: /session/i.test(error.message) ? 'This reset link has expired. Request a new one.' : friendly(error.message) };
  redirect('/home?reset=1');
}

export async function resendConfirmation(_: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseEnv().configured) return notConfigured;
  const email = String(formData.get('email') ?? '').trim();
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${siteUrl()}/auth/callback?next=/onboarding` } });
  if (error) return { error: friendly(error.message) };
  return { message: 'Sent. Check your inbox and spam folder.' };
}

export async function signOut() {
  if (supabaseEnv().configured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect('/?signed_out=1');
}
