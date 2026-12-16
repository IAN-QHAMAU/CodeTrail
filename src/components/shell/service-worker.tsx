'use client';

import { useEffect } from 'react';

const LOCAL_PREFIXES = ['ct-offline-queue', 'ct-draft:'];

export function ServiceWorker() {
  useEffect(() => {
    // After sign-out, remove anything personal kept on this device:
    // cached pages, queued actions and drafts.
    if (new URLSearchParams(location.search).has('signed_out')) {
      try {
        for (const k of Object.keys(localStorage)) if (LOCAL_PREFIXES.some((p) => k.startsWith(p))) localStorage.removeItem(k);
        sessionStorage.clear();
      } catch {}
      if ('caches' in window) void caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('ct-pages')).map((k) => caches.delete(k))));
    }
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Offline support is an enhancement; the app works without it.
    });
  }, []);
  return null;
}
