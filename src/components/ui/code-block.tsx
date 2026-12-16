import { cn } from '@/lib/utils';

type Lang = 'html' | 'css' | 'javascript' | 'web' | string;

/** Lightweight, dependency-free syntax colouring for short teaching snippets. */
function highlight(code: string, lang: Lang) {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const span = (cls: string, s: string) => `<span class="${cls}">${esc(s)}</span>`;
  const rules: [RegExp, string][] =
    lang === 'css'
      ? [[/\/\*[\s\S]*?\*\//y, 'tok-com'], [/"[^"]*"|'[^']*'/y, 'tok-str'], [/[a-z-]+(?=\s*:)/y, 'tok-prop'], [/#[0-9a-fA-F]{3,8}\b|\b\d+(\.\d+)?(px|rem|em|fr|%|vh|vw)?\b/y, 'tok-num'], [/@[a-z-]+/y, 'tok-key']]
      : lang === 'html' || lang === 'web'
        ? [[/<!--[\s\S]*?-->/y, 'tok-com'], [/<\/?[a-zA-Z][\w-]*|\/?>|<!DOCTYPE/y, 'tok-tag'], [/"[^"]*"/y, 'tok-str'], [/[a-zA-Z-]+(?==)/y, 'tok-attr']]
        : [[/\/\/[^\n]*|\/\*[\s\S]*?\*\//y, 'tok-com'], [/"[^"]*"|'[^']*'|`[^`]*`/y, 'tok-str'], [/\b(const|let|var|function|return|if|else|for|while|new|true|false|null|undefined|import|export|from|async|await|class)\b/y, 'tok-key'], [/\b\d+(\.\d+)?\b/y, 'tok-num'], [/<\/?[A-Za-z][\w]*|\/?>/y, 'tok-tag']];
  let out = '';
  let i = 0;
  outer: while (i < code.length) {
    for (const [re, cls] of rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length) {
        out += span(cls, m[0]);
        i += m[0].length;
        continue outer;
      }
    }
    out += esc(code[i]);
    i++;
  }
  return out;
}

export function CodeBlock({ code, language = 'javascript', notes = [], caption, className }: { code: string; language?: Lang; notes?: { line: number; text: string }[]; caption?: string; className?: string }) {
  const lines = code.split('\n');
  const noteFor = new Map(notes.map((n) => [n.line, n.text]));
  return (
    <figure className={cn('overflow-hidden rounded-[var(--radius-card)] border border-line bg-card', className)}>
      <div className="flex items-center justify-between border-b border-line bg-paper-deep px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-deep">
        <span>{language === 'web' ? 'HTML + CSS' : language.toUpperCase()}</span>
        {notes.length > 0 && <span className="normal-case tracking-normal font-normal">Numbered lines have notes</span>}
      </div>
      <pre className="overflow-x-auto py-3 text-[14px] leading-6">
        <code>
          {lines.map((line, idx) => {
            const n = idx + 1;
            const note = noteFor.get(n);
            return (
              <div key={idx} className={cn('grid grid-cols-[2.5rem_1fr] px-2', note && 'bg-ember-soft/60')}>
                <span className={cn('select-none pr-3 text-right text-slate', note && 'font-bold text-ember-deep')} aria-hidden>{n}</span>
                <span className="whitespace-pre pr-4" dangerouslySetInnerHTML={{ __html: highlight(line, language) || ' ' }} />
              </div>
            );
          })}
        </code>
      </pre>
      {notes.length > 0 && (
        <ol className="space-y-1.5 border-t border-line px-4 py-3 text-sm">
          {notes.map((n) => (
            <li key={n.line} className="flex gap-2">
              <span className="font-mono font-bold text-ember-deep">{n.line}</span>
              <span>{n.text}</span>
            </li>
          ))}
        </ol>
      )}
      {caption && <figcaption className="border-t border-line px-4 py-2 text-sm text-slate-deep">{caption}</figcaption>}
    </figure>
  );
}
