'use client';

import { CompanionNote } from '@/components/companions/companion';
import { Button } from '@/components/ui/button';

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  return (
    <div className="mx-auto max-w-lg py-10">
      <CompanionNote who="byte" expression="concerned">
        {offline ? 'You are offline, and this page has not been saved on this device yet.' : 'Something went wrong loading this page. It is not your fault.'}
      </CompanionNote>
      <p className="mt-6 text-sm text-slate-deep">{offline ? 'Reconnect, then try again. Pages you opened before still work offline.' : 'Try again. If it keeps happening, the details below help us fix it.'}</p>
      {!offline && error.digest && <p className="mt-2 font-mono text-xs text-slate">Reference: {error.digest}</p>}
      <Button variant="secondary" className="mt-6" onClick={reset}>Try again</Button>
    </div>
  );
}
