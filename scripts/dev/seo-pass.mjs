// Post-launch SEO pass: crawl every sitemap URL on production and tabulate on-page signals.
const BASE = process.argv[2] || 'https://alloygp.co';
const sm = await (await fetch(BASE + '/sitemap-0.xml')).text();
const urls = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({ loc: m[1].match(/<loc>([^<]+)/)[1], lastmod: (m[1].match(/<lastmod>([^<]+)/) || [])[1] || '', changefreq: (m[1].match(/<changefreq>([^<]+)/) || [])[1] || '', priority: (m[1].match(/<priority>([^<]+)/) || [])[1] || '' }));
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (h, re) => { const m = h.match(re); return m ? m[1] : ''; };
const rows = [];
for (const u of urls) {
  const r = await fetch(u.loc, { headers: { 'User-Agent': 'Mozilla/5.0 (seo-pass)' } });
  const h = await r.text();
  const head = h.slice(0, h.indexOf('</head>'));
  const body = h.slice(h.indexOf('<main'), h.lastIndexOf('</main>') + 7) || h;
  const title = attr(head, /<title>([^<]*)<\/title>/);
  const desc = attr(head, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(head, /<link rel="canonical" href="([^"]*)"/);
  const og = { title: /property="og:title"/.test(head), desc: /property="og:description"/.test(head), image: attr(head, /property="og:image" content="([^"]*)"/), url: /property="og:url"/.test(head), type: attr(head, /property="og:type" content="([^"]*)"/) };
  const tw = attr(head, /name="twitter:card" content="([^"]*)"/);
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { try { const j = JSON.parse(m[1]); return (Array.isArray(j) ? j : [j]).map((x) => x['@type']); } catch { return ['INVALID']; } });
  const h1s = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]));
  const h2 = (body.match(/<h2[\s>]/g) || []).length, h3 = (body.match(/<h3[\s>]/g) || []).length;
  const words = strip(body).split(' ').filter(Boolean).length;
  const links = [...body.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)].map((m) => m[1]);
  const imgs = [...body.matchAll(/<img ([^>]*)>/g)].map((m) => m[1]);
  const noAlt = imgs.filter((a) => !/\balt=/.test(a)).length;
  const lazyFirst = imgs.length ? /loading="lazy"/.test(imgs[0]) : null;
  const breadcrumb = /rd-breadcrumb/.test(body);
  const faq = /<details|rd-faq-item/.test(body);
  const robots = attr(head, /<meta name="robots" content="([^"]*)"/);
  const lang = attr(h, /<html[^>]*lang="([^"]*)"/);
  const dates = (body.match(/Updated|Published|\b20\d\d\b/g) || []).length;
  const external = [...body.matchAll(/<a [^>]*href="(https?:\/\/[^"]+)"/g)].map((m) => new URL(m[1]).host).filter((host) => !host.endsWith('alloygp.co'));
  rows.push({ path: new URL(u.loc).pathname, status: r.status, title, tLen: title.length, dLen: desc.length, canonicalOk: canonical === u.loc, og, tw, ld, h1: h1s.length, h1Text: h1s[0] || '', h2, h3, words, internalLinks: new Set(links).size, imgs: imgs.length, noAlt, lazyFirst, breadcrumb, faq, robots, lang, lastmod: u.lastmod, external: [...new Set(external)] });
}
const sitemapUrls = new Set(urls.map((u) => new URL(u.loc).pathname));
const inbound = new Map();
for (const r of rows) for (const l of new Set([...(await (async () => r)()).internalLinksList || []])) {}
// inbound link counts (recrawl links from the rows' bodies cheaply: refetch is wasteful, so recompute from a second pass)
const linkMap = {};
for (const u of urls) { const h = await (await fetch(u.loc)).text(); const body = h.slice(h.indexOf('<main'), h.lastIndexOf('</main>') + 7) || h; for (const m of body.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)) { const p = m[1].replace(/\/$/, '') || '/'; linkMap[p] = (linkMap[p] || 0) + 1; } }
// header/footer links are in every page; count main-only inbound (above) so orphan = only reachable via chrome
console.log(JSON.stringify({ count: rows.length, rows, inboundMainOnly: Object.fromEntries([...sitemapUrls].map((p) => [p, linkMap[p] || 0])) }, null, 0));
