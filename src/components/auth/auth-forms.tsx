'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { signIn, signUp, requestPasswordReset, updatePassword, resendConfirmation, type FormState } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Input, Label, Hint } from '@/components/ui/field';
import { Notice } from '@/components/ui/card';

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" variant="secondary" size="lg" className="w-full" disabled={pending}>
      {pending && <Loader2 className="animate-spin" size={18} aria-hidden />}
      {children}
    </Button>
  );
}

function PasswordInput({ id, name, autoComplete, describedBy }: { id: string; name: string; autoComplete: string; describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} required minLength={8} aria-describedby={describedBy} className="pr-12" />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-deep hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

function Feedback({ state }: { state: FormState }) {
  if (state.error) return <Notice tone="danger">{state.error}</Notice>;
  if (state.message) return <Notice tone="fern">{state.message}</Notice>;
  return null;
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? '/home'} />
      <Feedback state={state} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.fields?.email} />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/auth/forgot" className="mb-1.5 text-sm font-semibold text-fern-deep underline-offset-4 hover:underline">Forgot password?</Link>
        </div>
        <PasswordInput id="password" name="password" autoComplete="current-password" />
      </div>
      <Submit pending={pending}>Sign in</Submit>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div>
        <Label htmlFor="name">What should we call you?</Label>
        <Input id="name" name="name" autoComplete="given-name" required maxLength={40} defaultValue={state.fields?.name} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.fields?.email} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" describedBy="pw-hint" />
        <Hint><span id="pw-hint">At least 8 characters. A short sentence is easy to remember and hard to guess.</span></Hint>
      </div>
      <Submit pending={pending}>Create account</Submit>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.fields?.email} />
      </div>
      <Submit pending={pending}>Send reset link</Submit>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(updatePassword, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div>
        <Label htmlFor="password">New password</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
      </div>
      <div>
        <Label htmlFor="confirm">Type it again</Label>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" />
      </div>
      <Submit pending={pending}>Save new password</Submit>
    </form>
  );
}

export function ResendForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(resendConfirmation, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="email" value={email} />
      <Feedback state={state} />
      <Button type="submit" variant="ghost" disabled={pending || !email}>
        {pending && <Loader2 className="animate-spin" size={16} aria-hidden />} Resend the email
      </Button>
    </form>
  );
}
