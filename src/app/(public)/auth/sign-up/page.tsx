import Link from 'next/link';
import { SignUpForm } from '@/components/auth/auth-forms';
import { CompanionNote } from '@/components/companions/companion';

export const metadata = { title: 'Create your account' };

export default function SignUp() {
  return (
    <div className="animate-rise">
      <CompanionNote who="sprout" expression="encouraging" className="mb-6">Hi, I&apos;m Sprout. No experience needed. We start from the very beginning.</CompanionNote>
      <h1 className="mb-2 text-3xl font-bold">Start your trail</h1>
      <p className="mb-6 text-slate-deep">Free, and it takes under a minute.</p>
      <SignUpForm />
      <p className="mt-6 text-center text-[15px] text-slate-deep">
        Already have an account? <Link href="/auth/sign-in" className="font-semibold text-fern-deep underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  );
}
