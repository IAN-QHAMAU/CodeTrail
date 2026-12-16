import { NextResponse, type NextRequest } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { parseFeed } from '@/lib/pulse/feed';
import { timingSafeEqual } from 'node:crypto';

function authorised(header: string | null, secret: string | undefined) {
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Collects candidate items from the curated source list for editors to review.
 * Run it on a schedule with: Authorization: Bearer <CRON_SECRET>.
 * It never publishes anything. Failures are recorded per source.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  if (!authorised(req.headers.get('authorization'), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  }
  const supabase = createAdminClient();
  if (!supabase) return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not set' }, { status: 500 });
  const { data: sources, error } = await supabase.from('tech_sources').select('id, name, feed_url').eq('active', true).not('feed_url', 'is', null);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const report: { source: string; found: number; added: number; error?: string }[] = [];
  for (const s of sources ?? []) {
    try {
      const res = await fetch(s.feed_url as string, {
        headers: { 'user-agent': 'CodeTrail feed reader', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
        signal: AbortSignal.timeout(10_000),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const entries = parseFeed(await res.text(), s.feed_url as string);
      if (entries.length === 0) throw new Error('No items found in feed');
      const { data: inserted, error: insErr } = await supabase
        .from('tech_feed_items')
        .upsert(entries.map((e) => ({ source_id: s.id, title: e.title, url: e.url, published_at: e.publishedAt })), { onConflict: 'url', ignoreDuplicates: true })
        .select('id');
      if (insErr) throw new Error(insErr.message);
      await supabase.from('tech_sources').update({ last_fetched_at: new Date().toISOString(), last_error: null }).eq('id', s.id);
      report.push({ source: s.name, found: entries.length, added: inserted?.length ?? 0 });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      await supabase.from('tech_sources').update({ last_fetched_at: new Date().toISOString(), last_error: message.slice(0, 300) }).eq('id', s.id);
      report.push({ source: s.name, found: 0, added: 0, error: message });
    }
  }
  return NextResponse.json({ ok: true, report });
}

export const GET = POST;
