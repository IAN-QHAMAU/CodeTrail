import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { ResendForm } from '@/components/auth/auth-forms';

export const metadata = { title: 'Check your email' };

export default async function CheckEmail({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email = '' } = await searchParams;
  return (
    <div className="animate-rise">
      <MailCheck size={40} className="text-fern-deep" aria-hidden />
      <h1 className="mb-2 mt-4 text-3xl font-bold">Check your email</h1>
      <p className="mb-6 text-slate-deep">
        We sent a confirmation link to {email ? <strong className="text-ink">{email}</strong> : 'your inbox'}. Open it on this device to finish creating your account.
      </p>
      <p className="mb-3 text-sm text-slate-deep">Nothing after a few minutes? Check spam, or:</p>
      <ResendForm email={email} />
      <p className="mt-8 text-[15px]"><Link href="/auth/sign-in" className="font-semibold text-fern-deep underline underline-offset-4">Back to sign in</Link></p>
    </div>
  );
}
