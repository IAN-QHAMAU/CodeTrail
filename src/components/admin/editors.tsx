'use client';

import { useRouter } from 'next/navigation';
import { JsonEditor } from './controls';
import { saveLessonDocument, saveLabLesson, saveArticle, type LessonDocument } from '@/app/actions/admin';

export function LessonEditor({ id, doc }: { id: string; doc: unknown }) {
  return (
    <JsonEditor
      initial={doc}
      rows={40}
      onSave={(v: LessonDocument) => saveLessonDocument(id, v)}
      help={
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>blocks</strong> run in order. Types: explanation {'{title?, body}'}, illustration {'{title, steps[{label, note}], caption}'}, code_example {'{language, code, notes[{line, text}]}'}, callout {'{tone: tip|warning|why, title, body}'}, exercise {'{ref: n}'} and summary {'{points[]}'}.</li>
          <li><strong>exercises</strong> are numbered by position; exercise blocks point to them with ref. Each needs an <strong>answer</strong> with an explanation. Answers are stored separately and are never sent to learners.</li>
          <li>Keep exercises in the same order when editing, so learners&apos; past attempts stay attached.</li>
        </ul>
      }
    />
  );
}

export function LabEditor({ id, doc }: { id: string | null; doc: unknown }) {
  const router = useRouter();
  return (
    <JsonEditor
      initial={doc}
      rows={40}
      onSave={async (v: Record<string, unknown>) => {
        const r = await saveLabLesson(id, v);
        if (r.ok && !id && r.id) router.push(`/admin/lab/${r.id}`);
        return r;
      }}
      help={<p>assessment_criteria are transparent rules (min_words, max_words, includes_any, includes_all, excludes_any, has_question, has_greeting, has_signoff, has_number, max_sentence_words, min_sentences, min_paragraphs). Each needs id, criterion, label, pass, fail and why. They check structure, never meaning.</p>}
    />
  );
}

export function ArticleEditor({ id, doc }: { id: string; doc: unknown }) {
  return (
    <JsonEditor
      initial={doc}
      rows={44}
      onSave={(v: Record<string, unknown>) => saveArticle(id, v)}
      help={
        <ul className="list-disc space-y-1 pl-5">
          <li>Write only what the source says. Keep source_name, source_url and published_at exactly as the original; published news cannot go live without them.</li>
          <li>confirmation: confirmed, opinion, prediction or rumour for news; evergreen only for The Big Idea.</li>
          <li>quiz: [{'{question, options[{id, text}], correct_option, explanation}'}]. Saving replaces the quiz.</li>
        </ul>
      }
    />
  );
}
