import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LabEditor } from '@/components/admin/editors';

const TEMPLATE = {
  slug: 'new-activity',
  title: 'New activity',
  summary: 'One line on what the learner practises.',
  exercise_type: 'writing',
  content: { intro: '', framework: { name: '', steps: [] }, key_points: [], before: '', after: '', why: '' },
  prompt: 'What the learner should write or say.',
  scenario: null,
  audience: null,
  starter_text: null,
  assessment_criteria: [
    { id: 'len', criterion: 'completeness', type: 'min_words', params: { min: 40 }, label: 'Covers the task', pass: 'Long enough to cover the task.', fail: 'Too short to cover every part of the task.', why: 'Short answers usually skip something the reader needs.' },
  ],
  self_review: ['My main point is in the first sentence'],
  model_answer: 'A strong example answer.',
  min_words: null,
  max_words: null,
  time_limit_seconds: null,
  estimated_minutes: 8,
  related_stage: 1,
  xp: 25,
  order_index: 99,
};

export default async function AdminLabLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: tracks } = await supabase.from('communication_tracks').select('id, letter, title').order('order_index');
  let doc: Record<string, unknown>;
  let title = 'New activity';
  if (id === 'new') {
    doc = { ...TEMPLATE, track_id: tracks?.[0]?.id ?? null };
  } else {
    const { data } = await supabase.from('communication_lessons').select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    const { id: _id, created_at: _c, updated_at: _u, published: _p, ...rest } = data;
    void _id; void _c; void _u; void _p;
    doc = rest;
    title = data.title;
  }
  return (
    <div>
      <Link href="/admin/lab" className="text-sm font-semibold text-slate-deep hover:text-ink">← Communication Lab</Link>
      <h1 className="mb-2 mt-2 text-2xl font-bold">{title}</h1>
      <p className="mb-4 text-sm text-slate-deep">Track ids: {(tracks ?? []).map((t) => `${t.letter} = ${t.id}`).join(' · ')}</p>
      <LabEditor id={id === 'new' ? null : id} doc={doc} />
    </div>
  );
}
