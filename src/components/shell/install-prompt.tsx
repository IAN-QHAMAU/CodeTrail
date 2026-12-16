'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const KEY = 'ct-install-dismissed';

/** A quiet install suggestion, shown only when the browser says the app is installable. */
export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      if (localStorage.getItem(KEY)) return;
      setEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setEvent(null));
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!event) return null;
  return (
    <div className="mb-6 flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-card px-4 py-3 animate-rise">
      <Download size={20} className="shrink-0 text-fern-deep" aria-hidden />
      <p className="flex-1 text-sm"><strong>Install CodeTrail</strong> to open it like an app and read lessons offline.</p>
      <button
        className="rounded-[var(--radius-control)] bg-ink px-3 py-1.5 text-sm font-semibold text-paper"
        onClick={async () => {
          await event.prompt();
          await event.userChoice;
          setEvent(null);
        }}
      >
        Install
      </button>
      <button aria-label="Not now" className="p-1 text-slate-deep hover:text-ink" onClick={() => { localStorage.setItem(KEY, '1'); setEvent(null); }}>
        <X size={18} />
      </button>
    </div>
  );
}
