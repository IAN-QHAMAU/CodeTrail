import Link from 'next/link';
import { ForgotForm } from '@/components/auth/auth-forms';

export const metadata = { title: 'Reset your password' };

export default function Forgot() {
  return (
    <div className="animate-rise">
      <h1 className="mb-2 text-3xl font-bold">Forgot your password?</h1>
      <p className="mb-6 text-slate-deep">It happens to everyone. We will email you a link to choose a new one.</p>
      <ForgotForm />
      <p className="mt-6 text-center text-[15px]"><Link href="/auth/sign-in" className="font-semibold text-fern-deep underline underline-offset-4">Back to sign in</Link></p>
    </div>
  );
}
