'use client';

import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';

export type EditorLanguage = 'html' | 'css' | 'javascript' | 'web';

const theme = EditorView.theme({
  '&': { fontSize: '14px', backgroundColor: '#FFFEFA', height: '100%' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
  '.cm-gutters': { backgroundColor: '#EFEDE4', color: '#778391', border: 'none' },
  '.cm-activeLine': { backgroundColor: '#F8F7F2' },
  '.cm-activeLineGutter': { backgroundColor: '#E2DFD4' },
  '&.cm-focused': { outline: 'none' },
  '.cm-content': { caretColor: '#17212B', padding: '10px 0' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: '#DDF2E6 !important' },
});

function lang(l: EditorLanguage) {
  if (l === 'css') return css();
  if (l === 'javascript') return javascript();
  return html();
}

/** CodeMirror 6 editor. Tab indents; Escape then Tab moves focus out (CodeMirror default). */
export default function CodeEditor({ value, onChange, language, label, minHeight = 220 }: { value: string; onChange: (v: string) => void; language: EditorLanguage; label: string; minHeight?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const langComp = useRef(new Compartment());
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          keymap.of([indentWithTab]),
          langComp.current.of(lang(language)),
          theme,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // The editor owns its document after mount; external resets go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // External value changes (reset, show solution).
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
    }
  }, [value]);

  useEffect(() => {
    view.current?.dispatch({ effects: langComp.current.reconfigure(lang(language)) });
  }, [language]);

  return <div ref={host} className="h-full overflow-hidden" style={{ minHeight }} />;
}
