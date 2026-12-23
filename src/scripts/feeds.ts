/** Build-time fetches. Every function falls back to known values if the network fails. */
import { writingFallback, leetcodeFallback, site } from '../data/site';

export type Post = { title: string; link: string; date?: string; year: string; tags: string[] };

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

export async function mediumPosts(): Promise<{ posts: Post[]; live: boolean }> {
  try {
    const res = await fetch('https://medium.com/feed/@shahzaneer', { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const xml = await res.text();
    const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
      const pick = (tag: string) => decode(item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '');
      const date = pick('pubDate');
      // The guid is the post's permanent short link (medium.com/p/<id>): it works even if the title changes.
      const guid = decode(item.match(/<guid[^>]*>([\s\S]*?)<\/guid>/)?.[1] ?? '');
      const link = /^https:\/\/medium\.com\/p\/[0-9a-f]+$/.test(guid) ? guid : pick('link').split('?')[0];
      return {
        title: pick('title'),
        link,
        date,
        year: date ? String(new Date(date).getFullYear()) : '',
        tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => decode(m[1])).slice(0, 4),
      };
    });
    // Skip any post whose title arrives without real words (Medium strips styled Unicode letters).
    const readable = posts.filter((p) => /[A-Za-z]{2,}/.test(p.title));
    if (!readable.length) throw new Error('empty feed');
    return { posts: readable, live: true };
  } catch {
    return {
      posts: writingFallback.map((w) => ({ title: w.title, link: site.links.medium, year: w.year, tags: [] })),
      live: false,
    };
  }
}

export async function leetcode() {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json', referer: 'https://leetcode.com' },
      body: JSON.stringify({
        query: 'query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}}',
        variables: { u: 'shahzaneer' },
      }),
      signal: AbortSignal.timeout(8000),
    });
    const json = await res.json();
    const arr: { difficulty: string; count: number }[] = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
    if (!arr) throw new Error('no data');
    const get = (d: string) => arr.find((a) => a.difficulty === d)?.count ?? 0;
    return { solved: get('All'), easy: get('Easy'), medium: get('Medium'), hard: get('Hard'), asOf: new Date().toISOString().slice(0, 10) };
  } catch {
    return leetcodeFallback;
  }
}
