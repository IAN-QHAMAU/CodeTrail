'use client';

import { useEffect, useState } from 'react';
import { CloudOff, RefreshCw } from 'lucide-react';
import { pendingCount, flushQueue, subscribeQueue } from '@/lib/offline/queue';

/** Shows when the device is offline, and how many changes are waiting to sync. */
export function NetworkStatus() {
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const refresh = () => setPending(pendingCount());
    update();
    refresh();
    const onOnline = async () => {
      update();
      setSyncing(true);
      await flushQueue();
      setSyncing(false);
      refresh();
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', update);
    const unsub = subscribeQueue(refresh);
    if (navigator.onLine && pendingCount() > 0) onOnline();
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', update);
      unsub();
    };
  }, []);

  if (online && pending === 0 && !syncing) return null;

  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-ink px-4 py-2 text-sm font-semibold text-paper">
      {!online ? (
        <>
          <CloudOff size={16} aria-hidden />
          You are offline. Lessons you have opened still work.
          {pending > 0 && <span className="rounded-full bg-ember px-2 text-ink">{pending} saved on this device</span>}
        </>
      ) : (
        <>
          <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} aria-hidden />
          {syncing ? 'Syncing your progress…' : `${pending} change${pending === 1 ? '' : 's'} saved on this device, not yet synced.`}
          {!syncing && (
            <button className="underline underline-offset-4" onClick={async () => { setSyncing(true); await flushQueue(); setSyncing(false); setPending(pendingCount()); }}>
              Try now
            </button>
          )}
        </>
      )}
    </div>
  );
}
