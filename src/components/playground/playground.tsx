'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Terminal, BookOpenText, Loader2 } from 'lucide-react';
import type { Check } from '@/lib/types';
import { buildPreview } from './sandbox';
import { explainCode } from './explain';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { EditorLanguage } from './editor';

const CodeEditor = dynamic(() => import('./editor'), {
  ssr: false,
  loading: () => <div className="h-full min-h-[220px] animate-pulse bg-paper-deep" aria-label="Loading editor" />,
});

export type CheckResult = { ok: boolean; message: string };
type LogLine = { level: string; text: string };

export function usePreview() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const pending = useRef<{ token: string; resolve: (r: { results: CheckResult[]; error: string | null } | null) => void } | null>(null);
  const tokenRef = useRef('');

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const d = e.data;
      if (!d || d.source !== 'ct-preview' || d.token !== tokenRef.current) return;
      if (d.type === 'console') setLogs((l) => [...l.slice(-99), d.payload]);
      if (d.type === 'error') setLogs((l) => [...l.slice(-99), { level: 'error', text: d.payload.text }]);
      const waiting = pending.current;
      if (d.type === 'results' && waiting && waiting.token === d.token) {
        pending.current = null;
        waiting.resolve(d.payload);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const render = useCallback((code: string, language: string, checks?: Check[] | null) => {
    const token = crypto.randomUUID();
    tokenRef.current = token;
    setLogs([]);
    if (frame.current) frame.current.srcdoc = buildPreview(code, language, { checks, token });
    if (!checks) return Promise.resolve(null);
    return new Promise<{ results: CheckResult[]; error: string | null } | null>((resolve) => {
      pending.current = { token, resolve };
      setTimeout(() => {
        if (pending.current?.token === token) {
          pending.current = null;
          resolve(null);
        }
      }, 4000);
    });
  }, []);

  return { frame, logs, render };
}

export function Playground({
  code,
  onCode,
  language,
  starter,
  checks,
  onChecked,
  checking,
  label = 'Code editor',
  autoRun = true,
  footer,
}: {
  code: string;
  onCode: (v: string) => void;
  language: EditorLanguage;
  starter?: string;
  checks?: Check[] | null;
  onChecked?: (r: { results: CheckResult[]; error: string | null } | null) => void;
  checking?: boolean;
  label?: string;
  autoRun?: boolean;
  footer?: React.ReactNode;
}) {
  const { frame, logs, render } = usePreview();
  const [tab, setTab] = useState<'console' | 'explain'>('console');
  const [busy, setBusy] = useState(false);
  const explained = useMemo(() => (tab === 'explain' ? explainCode(code, language) : []), [tab, code, language]);

  // Live preview for HTML and CSS; JavaScript runs when asked.
  useEffect(() => {
    if (!autoRun || language === 'javascript') return;
    const t = setTimeout(() => render(code, language), 400);
    return () => clearTimeout(t);
  }, [code, language, autoRun, render]);

  useEffect(() => {
    render(code, language);
    // first paint only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runChecks = async () => {
    setBusy(true);
    const r = await render(code, language, checks ?? []);
    setBusy(false);
    onChecked?.(r);
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-card">
      <div className="grid lg:grid-cols-2">
        <div className="flex min-h-[260px] flex-col border-b border-line lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-line bg-paper-deep px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-deep">
            <span>{language === 'web' ? 'HTML + CSS' : language}</span>
            {starter !== undefined && (
              <button type="button" onClick={() => onCode(starter)} className="inline-flex items-center gap-1 rounded px-2 py-1 normal-case tracking-normal hover:bg-line" aria-label="Reset code to the starting point">
                <RotateCcw size={13} aria-hidden /> Reset
              </button>
            )}
          </div>
          <div className="flex-1"><CodeEditor value={code} onChange={onCode} language={language} label={label} /></div>
        </div>
        <div className="flex min-h-[260px] flex-col">
          <div className="flex items-center justify-between border-b border-line bg-paper-deep px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-deep">
            <span>Preview</span>
            <button type="button" onClick={() => render(code, language)} className="inline-flex items-center gap-1 rounded px-2 py-1 normal-case tracking-normal hover:bg-line">
              <Play size={13} aria-hidden /> Run
            </button>
          </div>
          <iframe ref={frame} title="Preview of your code" sandbox="allow-scripts allow-modals" className="h-full min-h-[220px] w-full flex-1 bg-white" />
        </div>
      </div>

      <div className="border-t border-line">
        <div role="tablist" aria-label="Output" className="flex gap-1 border-b border-line bg-paper px-2 pt-1.5">
          {([['console', 'Console', Terminal], ['explain', 'What\'s in my code', BookOpenText]] as const).map(([id, text, Icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('inline-flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-sm font-semibold', tab === id ? 'bg-card text-ink' : 'text-slate-deep hover:text-ink')}>
              <Icon size={14} aria-hidden /> {text}{id === 'console' && logs.length > 0 ? ` (${logs.length})` : ''}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="max-h-44 overflow-auto px-4 py-3 font-mono text-[13px]">
          {tab === 'console' ? (
            logs.length ? (
              logs.map((l, i) => <div key={i} className={cn('py-0.5', l.level === 'error' && 'text-danger', l.level === 'warn' && 'text-ember-deep')}>{l.level === 'error' ? '✕ ' : '› '}{l.text}</div>)
            ) : (
              <p className="font-sans text-sm text-slate-deep">Nothing printed yet. Use console.log() in JavaScript to see values here.</p>
            )
          ) : explained.length ? (
            <dl className="grid gap-x-4 gap-y-1.5 font-sans text-sm sm:grid-cols-[auto_1fr]">
              {explained.map((e) => (
                <div key={e.term} className="contents">
                  <dt className="font-mono font-bold">{e.term}</dt>
                  <dd className="text-ink-soft">{e.meaning}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="font-sans text-sm text-slate-deep">Write some code and this will explain each part you used.</p>
          )}
        </div>
      </div>

      {(checks || footer) && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-paper px-4 py-3">
          {checks && (
            <Button variant="secondary" onClick={runChecks} disabled={busy || checking}>
              {(busy || checking) && <Loader2 size={16} className="animate-spin" aria-hidden />} Check my code
            </Button>
          )}
          {footer}
        </div>
      )}
    </div>
  );
}
