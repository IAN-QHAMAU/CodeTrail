import Link from 'next/link';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Card, Pill, SectionTitle } from '@/components/ui/card';
import { ActionButton } from '@/components/admin/controls';
import { createEvergreenArticle, draftFromFeedItem, dismissFeedItem } from '@/app/actions/admin';
import { SECTION_LABEL } from '@/lib/pulse/categories';
import { formatDate } from '@/lib/utils';

export default async function AdminPulse() {
  const supabase = await createClient();
  const [articles, items, sources] = await Promise.all([
    supabase.from('tech_articles').select('id, title, section, status, published_at, updated_at').order('updated_at', { ascending: false }).limit(100),
    supabase.from('tech_feed_items').select('id, title, url, published_at, tech_sources(name)').eq('status', 'new').order('published_at', { ascending: false, nullsFirst: false }).limit(40),
    supabase.from('tech_sources').select('id, name, homepage_url, feed_url, active, last_fetched_at, last_error').order('name'),
  ]);
  type Item = { id: string; title: string; url: string; published_at: string | null; tech_sources: { name: string } | null };

  return (
    <div className="space-y-10">
      <section>
        <SectionTitle title="Articles" action={<ActionButton action={createEvergreenArticle} variant="secondary">New Big Idea</ActionButton>} />
        <Card>
          <ul className="divide-y divide-line">
            {(articles.data ?? []).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                <Link href={`/admin/pulse/${a.id}`} className="font-semibold hover:underline">{a.title}</Link>
                <span className="flex items-center gap-3 text-xs text-slate-deep">
                  {SECTION_LABEL[a.section]}
                  <Pill tone={a.status === 'published' ? 'fern' : a.status === 'draft' ? 'ember' : 'neutral'}>{a.status}</Pill>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <SectionTitle title="From the feeds" eyebrow="Candidates to review" />
        <p className="mb-3 text-sm text-slate-deep">Collected by the ingestion route. Nothing here is published. Open the source, check it, then draft an explanation in plain language.</p>
        {(items.data ?? []).length === 0 ? (
          <p className="text-sm text-slate-deep">No new candidates. Run the ingestion route to collect some (see the README).</p>
        ) : (
          <Card>
            <ul className="divide-y divide-line">
              {((items.data ?? []) as unknown as Item[]).map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <a href={i.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold hover:underline">{i.title} <ExternalLink size={12} aria-hidden /></a>
                    <p className="text-xs text-slate-deep">{i.tech_sources?.name} · {i.published_at ? formatDate(i.published_at) : 'No date given'}</p>
                  </div>
                  <span className="flex gap-2">
                    <ActionButton action={draftFromFeedItem.bind(null, i.id)} variant="secondary">Draft</ActionButton>
                    <ActionButton action={dismissFeedItem.bind(null, i.id)}>Dismiss</ActionButton>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <SectionTitle title="Sources" />
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate-deep"><tr><th className="px-4 py-3">Source</th><th className="px-4 py-3">Last checked</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-line">
              {(sources.data ?? []).map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2.5"><a href={s.homepage_url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">{s.name}</a>{!s.active && <span className="ml-2 text-xs text-slate-deep">inactive</span>}</td>
                  <td className="px-4 py-2.5 text-slate-deep">{s.last_fetched_at ? formatDate(s.last_fetched_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never'}</td>
                  <td className="px-4 py-2.5">{s.last_error ? <span className="inline-flex items-center gap-1 text-danger"><AlertTriangle size={14} aria-hidden /> {s.last_error}</span> : s.last_fetched_at ? <span className="text-fern-deep">OK</span> : <span className="text-slate-deep">Not run</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
}
