import Link from 'next/link';
import { SignInForm } from '@/components/auth/auth-forms';
import { CompanionNote } from '@/components/companions/companion';
import { Notice } from '@/components/ui/card';

export const metadata = { title: 'Sign in' };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; verified?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="animate-rise">
      <CompanionNote who="sprout" expression="encouraging" className="mb-6">Welcome back. Your trail is right where you left it.</CompanionNote>
      <h1 className="mb-6 text-3xl font-bold">Sign in</h1>
      {sp.error === 'link' && <Notice tone="danger" className="mb-4">That link has expired or was already used. Sign in, or request a new link.</Notice>}
      {sp.verified && <Notice tone="fern" className="mb-4">Email confirmed. Sign in to begin.</Notice>}
      <SignInForm next={sp.next} />
      <p className="mt-6 text-center text-[15px] text-slate-deep">
        New here? <Link href="/auth/sign-up" className="font-semibold text-fern-deep underline underline-offset-4">Create a free account</Link>
      </p>
    </div>
  );
}
