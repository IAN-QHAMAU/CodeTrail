import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ArticleEditor } from '@/components/admin/editors';
import { ActionButton } from '@/components/admin/controls';
import { setArticleStatus } from '@/app/actions/admin';
import { Pill } from '@/components/ui/card';

export default async function AdminArticle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: a } = await supabase.from('tech_articles').select('*').eq('id', id).maybeSingle();
  if (!a) notFound();
  const { data: quiz } = await supabase.from('tech_article_quizzes').select('question, options, correct_option, explanation').eq('article_id', id).order('question_order');
  const { id: _i, status, feed_item_id: _f, created_by: _c, created_at: _ca, updated_at: _u, ...fields } = a;
  void _i; void _f; void _c; void _ca; void _u;
  return (
    <div>
      <Link href="/admin/pulse" className="text-sm font-semibold text-slate-deep hover:text-ink">← Tech Pulse</Link>
      <div className="mb-4 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{a.title}</h1>
        <div className="flex flex-wrap items-start gap-2">
          <Pill tone={status === 'published' ? 'fern' : status === 'draft' ? 'ember' : 'neutral'}>{status}</Pill>
          {status !== 'published' && <ActionButton action={setArticleStatus.bind(null, id, 'published')} variant="primary">Publish</ActionButton>}
          {status === 'published' && <ActionButton action={setArticleStatus.bind(null, id, 'draft')}>Unpublish</ActionButton>}
          {status !== 'archived' && <ActionButton action={setArticleStatus.bind(null, id, 'archived')}>Archive</ActionButton>}
          {status === 'published' && <Link href={`/pulse/${a.slug}`} className="self-center text-sm font-semibold underline">View</Link>}
        </div>
      </div>
      <ArticleEditor id={id} doc={{ ...fields, quiz: quiz ?? [] }} />
    </div>
  );
}
