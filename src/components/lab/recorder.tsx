'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Records audio for the learner to play back. The recording never leaves
 * the device and is not analysed: CodeTrail has no speech assessment, so it
 * does not pretend to judge pronunciation or delivery.
 */
export function Recorder({ limit }: { limit: number | null }) {
  const [supported, setSupported] = useState(true);
  const [state, setState] = useState<'idle' | 'recording' | 'done'>('idle');
  const [url, setUrl] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(typeof window !== 'undefined' && 'MediaRecorder' in window && Boolean(navigator.mediaDevices?.getUserMedia));
    return () => {
      if (timer.current) clearInterval(timer.current);
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    if (rec.current?.state === 'recording') rec.current.stop();
  };

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })));
        setState('done');
      };
      rec.current = r;
      r.start();
      setSeconds(0);
      setState('recording');
      timer.current = setInterval(() => {
        setSeconds((s) => {
          if (limit && s + 1 >= limit + 30) stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      setError('Microphone access was blocked. You can still practise aloud and type your notes.');
    }
  };

  if (!supported) return <p className="text-sm text-slate-deep">Recording is not available in this browser. Practise aloud, then type your notes below.</p>;

  const over = limit !== null && seconds > limit;
  return (
    <div className="rounded-[var(--radius-control)] border border-dusk-deep/20 bg-dusk/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        {state === 'recording' ? (
          <Button variant="danger" size="sm" onClick={stop}><Square size={14} aria-hidden /> Stop</Button>
        ) : (
          <Button variant="lab" size="sm" onClick={start}><Mic size={14} aria-hidden /> {state === 'done' ? 'Record again' : 'Record yourself'}</Button>
        )}
        {state === 'recording' && (
          <span className={`font-mono text-sm font-bold ${over ? 'text-danger' : ''}`} aria-live="off">
            <span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-danger" aria-hidden />
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}{limit ? ` / ${Math.floor(limit / 60)}:${String(limit % 60).padStart(2, '0')}` : ''}
          </span>
        )}
        {url && state === 'done' && (
          <>
            <audio controls src={url} className="h-9 max-w-full" />
            <button type="button" onClick={() => { setUrl(null); setState('idle'); }} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-deep hover:text-ink"><Trash2 size={14} aria-hidden /> Delete</button>
          </>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-deep">Stays on this device and is never uploaded. Listen back and use the self-review to judge it; CodeTrail does not score your voice.</p>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
