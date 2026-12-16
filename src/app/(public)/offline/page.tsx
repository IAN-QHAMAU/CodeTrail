import { CompanionNote } from '@/components/companions/companion';
import { Logo } from '@/components/ui/logo';
import { ReloadButton } from './reload';

export const metadata = { title: 'Offline' };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12">
      <Logo className="mb-10" />
      <h1 className="text-3xl font-bold">You are offline</h1>
      <CompanionNote who="byte" expression="thinking" className="mt-6">
        This page has not been saved on this device yet. Lessons you have opened before still work offline, and anything you answer is saved here and synced when you reconnect.
      </CompanionNote>
      <ReloadButton />
    </main>
  );
}
