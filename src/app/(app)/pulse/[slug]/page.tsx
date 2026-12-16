import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, History, Lightbulb, Compass, MessageCircleQuestion } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getArticle } from '@/lib/data/pulse';
import { SECTION_LABEL, isOlderUpdate, CONFIRMATION, FRESH_DAYS } from '@/lib/pulse/categories';
import { ArticleDate, CategoryTag, ConfirmationBadge } from '@/components/pulse/meta';
import { SaveButton } from '@/components/pulse/save-button';
import { MarkRead, Quiz } from '@/components/pulse/article-actions';
import { FlowDiagram } from '@/components/lesson/blocks';
import { Markdown } from '@/components/ui/markdown';
import { CompanionNote } from '@/components/companions/companion';
import { formatDate } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) };
}

const TWO_MIN = [
  ['what_happened', 'What happened?'],
  ['what_is_it', 'What is it?'],
  ['why_it_matters', 'Why does it matter?'],
  ['who_is_affected', 'Who is affected?'],
  ['beginner_takeaway', 'What should a beginner take from it?'],
] as const;

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireProfile();
  const data = await getArticle(profile.id, slug);
  if (!data) notFound();
  const { article: a, quiz, saved, read, lastQuiz, related } = data;
  const older = isOlderUpdate(a.published_at, a.section);
  const twoMin = TWO_MIN.filter(([k]) => a[k]);

  return (
    <article className="mx-auto max-w-2xl">
      <Link href="/pulse" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-slate-deep hover:text-ink"><ArrowLeft size={15} aria-hidden /> Tech Pulse</Link>

      <header className="border-b-2 border-ink pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryTag category={a.category} />
          <span className="text-xs text-slate-deep">{SECTION_LABEL[a.section]}</span>
          <ConfirmationBadge value={a.confirmation} />
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.1] md:text-5xl">{a.title}</h1>
        <p className="editorial mt-4 text-ink-soft">{a.summary}</p>

        <dl className="mt-6 grid gap-x-6 gap-y-2 rounded-[var(--radius-control)] bg-paper-deep px-4 py-3 text-sm sm:grid-cols-2">
          {a.section === 'big_idea' ? (
            <div className="sm:col-span-2"><dt className="sr-only">Type</dt><dd><ArticleDate publishedAt={null} section="big_idea" /> · Background knowledge that does not go out of date.</dd></div>
          ) : (
            <>
              <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-deep">Published by source</dt><dd className="mt-0.5"><ArticleDate publishedAt={a.published_at} section={a.section} className="text-sm text-ink" /></dd></div>
              <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-deep">Source</dt><dd className="mt-0.5">{a.source_url ? <a href={a.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">{a.source_name} <ExternalLink size={12} aria-hidden /></a> : a.source_name}</dd></div>
              {a.retrieved_at && <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-deep">Retrieved</dt><dd className="mt-0.5">{formatDate(a.retrieved_at)}</dd></div>}
              <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-deep">Status</dt><dd className="mt-0.5">{CONFIRMATION[a.confirmation].help}</dd></div>
            </>
          )}
        </dl>
        {older && (
          <p className="mt-3 flex items-start gap-2 text-sm text-ember-deep"><History size={16} className="mt-0.5 shrink-0" aria-hidden /> This is an older update, more than {FRESH_DAYS} days old. Details may have changed since; check the source for the latest.</p>
        )}
        <div className="mt-4 flex items-center gap-3 text-sm text-slate-deep">
          <span>{a.reading_minutes} min read</span>
          <SaveButton articleId={a.id} initial={saved} />
        </div>
      </header>

      {twoMin.length > 0 && (
        <section className="mt-8 rounded-[var(--radius-card)] border border-ink bg-card p-5" aria-labelledby="two-min">
          <h2 id="two-min" className="text-xs font-bold uppercase tracking-[0.14em] text-slate-deep">In two minutes</h2>
          <dl className="mt-3 space-y-4">
            {twoMin.map(([k, q]) => (
              <div key={k}>
                <dt className="font-display font-semibold">{q}</dt>
                <dd className="mt-0.5 text-ink-soft">{a[k]}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {a.content && <Markdown text={a.content} className="prose-ct editorial mt-8" />}

      {a.diagram?.steps?.length ? <div className="mt-8"><FlowDiagram steps={a.diagram.steps} tone="ink" /></div> : null}

      {a.deeper_content && (
        <details className="group mt-8 rounded-[var(--radius-card)] border border-line bg-card">
          <summary className="cursor-pointer list-none px-5 py-4 font-semibold">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-deep">Go deeper</span>
            <span className="mt-0.5 block">More detail, for when you are ready</span>
          </summary>
          <div className="border-t border-line px-5 py-4"><Markdown text={a.deeper_content} /></div>
        </details>
      )}

      {(a.reflection_question || a.exploration_task) && (
        <section className="mt-8 grid gap-3 sm:grid-cols-2">
          {a.reflection_question && <div className="rounded-[var(--radius-card)] bg-dusk p-4"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-dusk-deep"><MessageCircleQuestion size={15} aria-hidden /> Think about it</p><p className="mt-2">{a.reflection_question}</p></div>}
          {a.exploration_task && <div className="rounded-[var(--radius-card)] bg-mint p-4"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fern-deep"><Compass size={15} aria-hidden /> Try this</p><p className="mt-2">{a.exploration_task}</p></div>}
        </section>
      )}

      {quiz.length > 0 && (
        <section className="mt-10 border-t border-line pt-8" aria-labelledby="quiz">
          <h2 id="quiz" className="mb-4 flex items-center gap-2 text-xl font-semibold"><Lightbulb size={20} className="text-ember-deep" aria-hidden /> Quick check</h2>
          <Quiz articleId={a.id} questions={quiz} last={lastQuiz} />
        </section>
      )}

      <section className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
        <MarkRead articleId={a.id} initial={read} />
        <SaveButton articleId={a.id} initial={saved} />
      </section>

      {a.further_reading.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-deep">Further reading</h2>
          <ul className="space-y-2">
            {a.further_reading.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-2">{f.title} <ExternalLink size={13} aria-hidden /></a></li>)}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-deep">More on this topic</h2>
          <ul className="divide-y divide-line border-t border-line">
            {related.map((r) => <li key={r.id} className="py-3"><Link href={`/pulse/${r.slug}`} className="font-serif text-lg font-semibold hover:underline">{r.title}</Link><div className="mt-1"><ArticleDate publishedAt={r.published_at} section={r.section} /></div></li>)}
          </ul>
        </section>
      )}

      {a.min_stage > 1 && <CompanionNote who="flux" expression="neutral" className="mt-10" size={44}>Written with Stage {a.min_stage} learners in mind. If parts feel advanced, that is expected.</CompanionNote>}
    </article>
  );
}
