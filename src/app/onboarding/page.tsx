import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { Logo } from '@/components/ui/logo';
import { OnboardingFlow } from './onboarding-flow';

export const metadata = { title: 'Welcome' };

export default async function Onboarding() {
  const profile = await requireProfile({ allowUnonboarded: true });
  if (profile.onboarded) redirect('/home');
  return (
    <div className="min-h-dvh">
      <header className="px-5 py-5"><Logo /></header>
      <main id="main" className="mx-auto max-w-lg px-5 pb-16 pt-4">
        <OnboardingFlow initialName={profile.display_name ?? ''} />
      </main>
    </div>
  );
}
