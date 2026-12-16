import { ResetForm } from '@/components/auth/auth-forms';

export const metadata = { title: 'Choose a new password' };

export default function Reset() {
  return (
    <div className="animate-rise">
      <h1 className="mb-2 text-3xl font-bold">Choose a new password</h1>
      <p className="mb-6 text-slate-deep">Pick something at least 8 characters long.</p>
      <ResetForm />
    </div>
  );
}
