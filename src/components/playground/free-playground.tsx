'use client';

import { useEffect, useState } from 'react';
import { Playground } from './playground';
import type { EditorLanguage } from './editor';
import { loadDraft, saveDraft } from '@/lib/offline/queue';
import { cn } from '@/lib/utils';

const STARTERS: Record<EditorLanguage, string> = {
  web: `<!-- Try anything here. It saves on this device as you type. -->
<style>
  body { font-family: system-ui, sans-serif; padding: 24px; background: #F8F7F2; color: #17212B; }
  .card { max-width: 320px; padding: 20px; border-radius: 14px; background: white; border: 1px solid #E2E0D8; }
  button { margin-top: 12px; padding: 8px 14px; border: 0; border-radius: 10px; background: #F4A261; font-weight: 700; }
</style>

<div class="card">
  <h1>Hello, trail</h1>
  <p>Change this text and watch the preview update.</p>
  <button>Click me</button>
</div>`,
  html: `<h1>My page</h1>\n<p>Write HTML here.</p>`,
  css: `/* CSS on its own styles a small sample page. */\nh1 { color: #2F7A5A; }\np { font-size: 18px; }`,
  javascript: `// Press Run to execute. Output appears in the Console tab.\nconst name = 'trail';\nconsole.log('Hello, ' + name);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log('Step', i);\n}`,
};

const MODES: { id: EditorLanguage; label: string }[] = [
  { id: 'web', label: 'HTML + CSS' },
  { id: 'javascript', label: 'JavaScript' },
];

export function FreePlayground() {
  const [mode, setMode] = useState<EditorLanguage>('web');
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    // Read the saved draft after mount so the server and client render the same thing.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode(loadDraft(`playground:${mode}`) ?? STARTERS[mode]);
  }, [mode]);

  const update = (v: string) => {
    setCode(v);
    saveDraft(`playground:${mode}`, v);
  };

  return (
    <div>
      <div role="tablist" aria-label="Language" className="mb-4 inline-flex rounded-full border border-line bg-card p-1">
        {MODES.map((m) => (
          <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)} className={cn('rounded-full px-4 py-1.5 text-sm font-semibold', mode === m.id ? 'bg-ink text-paper' : 'text-slate-deep hover:text-ink')}>
            {m.label}
          </button>
        ))}
      </div>
      {code !== null && <Playground key={mode} code={code} onCode={update} language={mode} starter={STARTERS[mode]} label={`${mode} playground`} />}
    </div>
  );
}
