import Link from 'next/link';
import { CheckCircle2, Settings2 } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getPulse, type ArticleCard } from '@/lib/data/pulse';
import { SECTIONS, SECTION_LABEL, CATEGORY_LABEL } from '@/lib/pulse/categories';
import { ArticleDate, CategoryTag, ConfirmationBadge } from '@/components/pulse/meta';
import { SaveButton } from '@/components/pulse/save-button';
import { TopicPicker } from '@/components/pulse/topic-picker';
import { CompanionNote } from '@/components/companions/companion';
import { formatDate, cn } from '@/lib/utils';

export const metadata = { title: 'Tech Pulse' };

type Search = { section?: string; topic?: string; view?: string; edit?: string };

function href(cur: Search, patch: Partial<Search>) {
  const q = new URLSearchParams();
  const next = { ...cur, ...patch };
  for (const [k, v] of Object.entries(next)) if (v && k !== 'edit') q.set(k, v);
  if (patch.edit) q.set('edit', patch.edit);
  const s = q.toString();
  return s ? `/pulse?${s}` : '/pulse';
}

export default async function PulsePage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const profile = await requireProfile();
  const { articles, saved, read, topics } = await getPulse(profile.id);

  let list = articles;
  if (sp.view === 'saved') list = list.filter((a) => saved.has(a.id));
  if (sp.section) list = list.filter((a) => a.section === sp.section);
  if (sp.topic) list = list.filter((a) => a.category === sp.topic);

  const filtered = Boolean(sp.section || sp.topic || sp.view);
  const lead = !filtered ? list.find((a) => !read.has(a.id) && (topics.length === 0 || topics.includes(a.category))) ?? list.find((a) => !read.has(a.id)) : undefined;
  const rest = list.filter((a) => a.id !== lead?.id);
  const unread = list.filter((a) => !read.has(a.id)).length;
  const today = formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div>
      <header className="border-b-2 border-ink pb-4">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-slate-deep">
          <span>{today}</span>
          <span>{unread ? `${unread} unread` : 'All read'}</span>
        </div>
        <h1 className="mt-3 font-serif text-5xl font-semibold italic tracking-tight md:text-6xl">Tech Pulse</h1>
        <p className="mt-2 max-w-xl text-slate-deep">What is happening in technology, explained for someone learning to build. Every update carries its source and date.</p>
      </header>

      <nav aria-label="Sections" className="-mx-4 overflow-x-auto border-b border-line px-4">
        <ul className="flex gap-5 py-3 text-sm font-semibold">
          {[{ key: '', label: 'Front page' }, ...SECTIONS].map((s) => {
            const active = !sp.view && (sp.section ?? '') === s.key;
            return <li key={s.key}><Link href={href({ topic: sp.topic }, { section: s.key || undefined })} aria-current={active ? 'page' : undefined} className={cn('whitespace-nowrap pb-3', active ? 'border-b-2 border-ink text-ink' : 'text-slate-deep hover:text-ink')}>{s.label}</Link></li>;
          })}
          <li><Link href={href({}, { view: 'saved' })} aria-current={sp.view === 'saved' ? 'page' : undefined} className={cn('whitespace-nowrap pb-3', sp.view === 'saved' ? 'border-b-2 border-ink text-ink' : 'text-slate-deep hover:text-ink')}>Saved ({saved.size})</Link></li>
        </ul>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-slate-deep">Topics:</span>
        {(topics.length ? topics : []).map((t) => (
          <Link key={t} href={href(sp, { topic: sp.topic === t ? undefined : t })} className={cn('rounded-full border px-2.5 py-0.5 font-semibold', sp.topic === t ? 'border-ink bg-ink text-paper' : 'border-line bg-card hover:border-ink/40')}>{CATEGORY_LABEL[t]}</Link>
        ))}
        {sp.topic && !topics.includes(sp.topic) && <Link href={href(sp, { topic: undefined })} className="rounded-full border border-ink bg-ink px-2.5 py-0.5 font-semibold text-paper">{CATEGORY_LABEL[sp.topic]} ✕</Link>}
        <Link href={href(sp, { edit: '1' })} className="inline-flex items-center gap-1 font-semibold text-slate-deep hover:text-ink"><Settings2 size={14} aria-hidden /> {topics.length ? 'Edit' : 'Choose topics to follow'}</Link>
      </div>

      {sp.edit && (
        <section className="mt-4 rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="mb-1 font-semibold">Topics you follow</h2>
          <p className="mb-4 text-sm text-slate-deep">These shape your front page and suggestions. Everything stays visible in the sections.</p>
          <TopicPicker initial={topics} />
          <Link href={href(sp, {})} className="mt-3 inline-block text-sm font-semibold text-slate-deep hover:text-ink">Close</Link>
        </section>
      )}

      {lead && (
        <article className="mt-8 grid gap-6 border-b border-line pb-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-3"><CategoryTag category={lead.category} /><ConfirmationBadge value={lead.confirmation} /></div>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight md:text-4xl"><Link href={`/pulse/${lead.slug}`} className="hover:underline decoration-2 underline-offset-4">{lead.title}</Link></h2>
            <p className="editorial mt-3 text-ink-soft">{lead.summary}</p>
          </div>
          <div className="flex flex-col justify-end gap-2 border-l-0 border-line md:border-l md:pl-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-deep">{SECTION_LABEL[lead.section]}</p>
            <ArticleDate publishedAt={lead.published_at} section={lead.section} />
            {lead.source_name && <p className="text-sm text-slate-deep">Source: {lead.source_name}</p>}
            <p className="text-sm text-slate-deep">{lead.reading_minutes} min read</p>
            <CompanionNote who="flux" expression="encouraging" size={44} className="mt-3" tone="paper">Start here today.</CompanionNote>
          </div>
        </article>
      )}

      {list.length === 0 ? (
        <div className="py-12">
          <CompanionNote who="flux" expression="thinking">
            {sp.view === 'saved' ? 'Nothing saved yet. Use the bookmark on any article to keep it for later.' : 'Nothing published here yet. New sourced updates appear once an editor has checked them.'}
          </CompanionNote>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {rest.map((a) => <Row key={a.id} a={a} read={read.has(a.id)} saved={saved.has(a.id)} />)}
        </ul>
      )}

      {list.length > 0 && (
        <p className="mt-10 flex items-center justify-center gap-2 border-t-2 border-ink pt-6 text-center font-serif text-lg italic text-slate-deep">
          <CheckCircle2 size={18} className="text-fern-deep" aria-hidden /> You&apos;re up to date. That is everything{filtered ? ' in this view' : ''}.
        </p>
      )}
    </div>
  );
}

function Row({ a, read, saved }: { a: ArticleCard; read: boolean; saved: boolean }) {
  return (
    <li className="flex gap-4 py-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <CategoryTag category={a.category} />
          <span className="text-xs text-slate-deep">{SECTION_LABEL[a.section]}</span>
          {a.section !== 'big_idea' && <ConfirmationBadge value={a.confirmation} />}
        </div>
        <h3 className={cn('mt-1.5 font-serif text-xl font-semibold leading-snug', read && 'text-ink-soft')}>
          <Link href={`/pulse/${a.slug}`} className="hover:underline underline-offset-4">{a.title}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[15px] text-slate-deep">{a.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-deep">
          <ArticleDate publishedAt={a.published_at} section={a.section} />
          {a.source_name && <span>{a.source_name}</span>}
          <span>{a.reading_minutes} min</span>
          {read && <span className="inline-flex items-center gap-1 font-semibold text-fern-deep"><CheckCircle2 size={12} aria-hidden /> Read</span>}
        </div>
      </div>
      <SaveButton articleId={a.id} initial={saved} compact />
    </li>
  );
}
