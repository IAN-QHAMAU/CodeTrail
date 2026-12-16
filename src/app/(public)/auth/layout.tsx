import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { Notice } from '@/components/ui/card';
import { supabaseEnv } from '@/lib/supabase/env';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { configured } = supabaseEnv();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 py-5">
        <Link href="/" aria-label="CodeTrail home"><Logo /></Link>
      </header>
      <main id="main" className="flex flex-1 items-start justify-center px-5 pb-16 pt-6 md:items-center md:pt-0">
        <div className="w-full max-w-md">
          {!configured && (
            <Notice tone="ember" title="Database not connected" className="mb-5">
              Add your Supabase URL and anon key to <code>.env.local</code>, then restart the app. See the README, section 16.
            </Notice>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
