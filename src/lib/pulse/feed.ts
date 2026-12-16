/**
 * Minimal RSS 2.0 and Atom parser. It extracts only the title, link and date
 * of each entry: enough for an editor to review a candidate. Article text is
 * never generated from feeds automatically.
 */
export type FeedEntry = { title: string; url: string; publishedAt: string | null };

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tag(block: string, name: string) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : null;
}

function date(v: string | null) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function absolute(url: string, base: string) {
  try {
    const u = new URL(url, base);
    return /^https?:$/.test(u.protocol) ? u.toString() : null;
  } catch {
    return null;
  }
}

export function parseFeed(xml: string, base: string, limit = 20): FeedEntry[] {
  const out: FeedEntry[] = [];
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  for (const it of items) {
    const title = tag(it, 'title');
    const link = tag(it, 'link') ?? tag(it, 'guid');
    const url = link && absolute(link, base);
    if (title && url) out.push({ title: title.slice(0, 300), url, publishedAt: date(tag(it, 'pubDate') ?? tag(it, 'dc:date')) });
  }
  const entries = xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  for (const en of entries) {
    const title = tag(en, 'title');
    const links = [...en.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
    const preferred = links.find((l) => /rel=["']alternate["']/.test(l)) ?? links.find((l) => !/rel=/.test(l)) ?? links[0];
    const href = preferred?.match(/href=["']([^"']+)["']/)?.[1];
    const url = href && absolute(decode(href), base);
    if (title && url) out.push({ title: title.slice(0, 300), url, publishedAt: date(tag(en, 'published') ?? tag(en, 'updated')) });
  }
  return out.slice(0, limit);
}
