// Pre-launch SEO sweep: node scripts/dev/launch-audit.mjs [stgBase=https://stg.alloygp.co] [liveBase=https://alloygp.co]
// A. every live sitemap URL → 200 at same path or single-hop redirect → 200; title/description unchanged (except /)
// B. every redirect source in astro.config.mjs → single hop → 200
// C. crawl canonical pages: internal links (404 / redirecting / retired), images (404 / missing alt)
// D. per page: H1 count, title/description presence+length+duplicates, canonical, JSON-LD validity, FAQ schema ↔ visible FAQ, word count vs live
import { readFileSync } from 'node:fs';
const [STG = 'https://stg.alloygp.co', LIVE = 'https://alloygp.co'] = process.argv.slice(2);
const cfg = readFileSync('astro.config.mjs', 'utf8');
const SITEMAP = [...cfg.match(/const SITEMAP_ROUTES = new Set\(\[([\s\S]*?)\]\)/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const REDIRECTS = [...cfg.matchAll(/^\s*'([^']+)':\s*'([^']+)',/gm)].map((m) => [m[1], m[2]]);
const UA = { 'User-Agent': 'alloy-launch-audit/1.0' };
const get = async (url, redirect = 'manual') => { try { const r = await fetch(url, { redirect, headers: UA, signal: AbortSignal.timeout(30000) }); return { status: r.status, location: r.headers.get('location'), body: r.status === 200 ? await r.text() : '' }; } catch (e) { return { status: 0, location: null, body: '', err: String(e) }; } };
const follow = async (base, path) => { let url = base + path; const hops = []; for (let i = 0; i < 6; i++) { const r = await get(url); if ([301, 302, 307, 308].includes(r.status) && r.location) { const next = r.location.startsWith('http') ? r.location : base + r.location; hops.push(`${r.status}→${next.replace(base, '')}`); url = next; continue; } return { final: url.replace(base, ''), status: r.status, hops, body: r.body }; } return { final: url.replace(base, ''), status: 0, hops: [...hops, 'LOOP'], body: '' }; };
const pick = (h, re) => { const m = h.match(re); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };
const meta = (h) => ({
  title: pick(h, /<title>([^<]*)<\/title>/),
  desc: pick(h, /<meta name="description" content="([^"]*)"/),
  canonical: pick(h, /<link rel="canonical" href="([^"]*)"/),
  robots: pick(h, /<meta name="robots" content="([^"]*)"/),
  h1s: [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()),
  ld: [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]),
  faqVisible: /class="rd-faq-item"/.test(h),
  words: (() => { const m = h.match(/<main[^>]*>([\s\S]*?)<\/main>/); const t = (m ? m[1] : h).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' '); return (t.match(/[A-Za-z0-9'’]+/g) || []).length; })(),
  links: [...new Set([...h.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]).filter((p) => !p.startsWith('/_') && !p.startsWith('/assets/') && !p.startsWith('/api/') && !p.startsWith('/fonts/')))],
  imgs: [...h.matchAll(/<img\b([^>]*)>/g)].map((m) => ({ src: pick(m[1], /src="([^"]*)"/), hasAlt: /\balt=/.test(m[1]) })),
});
const issues = []; const note = (sev, msg) => issues.push([sev, msg]);

// A. live sitemap URLs
const liveSm = await get(LIVE + '/sitemap-0.xml', 'follow');
const livePaths = [...liveSm.body.matchAll(/<loc>https?:\/\/alloygp\.co([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
console.log(`A. ${livePaths.length} live sitemap URLs`);
const stgPages = new Map();
for (const p of livePaths) {
  const [live, stg] = await Promise.all([get(LIVE + p, 'follow'), follow(STG, p)]);
  if (stg.status !== 200) { note('FAIL', `${p} → stg ${stg.hops.join(' ')} ${stg.status}`); continue; }
  if (stg.hops.length > 1) note('WARN', `${p} redirect chain on stg: ${stg.hops.join(' ')}`);
  const lm = meta(live.body), sm = meta(stg.body);
  if (stg.final === p && p !== '/') {
    if (lm.title && lm.title !== sm.title) note('WARN', `${p} title changed: "${lm.title}" → "${sm.title}"`);
    if (lm.desc && lm.desc !== sm.desc) note('WARN', `${p} description changed`);
    if (lm.words && sm.words < lm.words * 0.7) note('WARN', `${p} words ${lm.words} → ${sm.words} (−${Math.round(100 - sm.words / lm.words * 100)}%)`);
  }
  if (stg.final !== p) note('INFO', `${p} moved → ${stg.final} (${stg.hops.join(' ')})`);
  stgPages.set(stg.final, sm);
}
// B. redirects
console.log(`B. ${REDIRECTS.length} redirect rules`);
const targets = new Set(REDIRECTS.map(([, t]) => t.split('#')[0]));
for (const [src] of REDIRECTS) {
  const r = await follow(STG, src);
  if (r.status !== 200) note('FAIL', `redirect ${src} → ${r.hops.join(' ')} → ${r.status}`);
  else if (r.hops.length !== 1) note('WARN', `redirect ${src} hops: ${r.hops.join(' ')}`);
}
// C/D. canonical pages
console.log(`C/D. ${SITEMAP.length} canonical routes`);
const titles = new Map(), descs = new Map(); const linkSet = new Set(); const imgSet = new Set();
for (const p of SITEMAP) {
  let sm = stgPages.get(p);
  if (!sm) { const r = await follow(STG, p); if (r.status !== 200 || r.hops.length) { note('FAIL', `canonical ${p} → ${r.hops.join(' ')} ${r.status}`); continue; } sm = meta(r.body); stgPages.set(p, sm); }
  if (sm.h1s.length !== 1) note('WARN', `${p} has ${sm.h1s.length} <h1>: ${sm.h1s.map((x) => `"${x.slice(0, 50)}"`).join(' | ')}`);
  if (!sm.title) note('FAIL', `${p} missing <title>`); else if (sm.title.length > 65) note('INFO', `${p} title ${sm.title.length} chars`);
  if (!sm.desc) note('FAIL', `${p} missing description`); else if (sm.desc.length > 165 || sm.desc.length < 70) note('INFO', `${p} description ${sm.desc.length} chars`);
  if (sm.canonical !== `${LIVE}${p === '/' ? '/' : p}` && sm.canonical !== `${LIVE}${p}`) note('WARN', `${p} canonical is ${sm.canonical}`);
  if (sm.robots && !/noindex,nofollow/.test(sm.robots)) note('INFO', `${p} robots=${sm.robots}`);
  (titles.get(sm.title) ?? titles.set(sm.title, []).get(sm.title)).push(p);
  (descs.get(sm.desc) ?? descs.set(sm.desc, []).get(sm.desc)).push(p);
  let types = [];
  for (const ld of sm.ld) { try { const j = JSON.parse(ld); types.push(...(Array.isArray(j) ? j : [j]).map((x) => x['@type'])); } catch { note('FAIL', `${p} invalid JSON-LD`); } }
  if (types.includes('FAQPage') && !sm.faqVisible) note('FAIL', `${p} emits FAQPage schema without a visible FAQ`);
  if (sm.faqVisible && !types.includes('FAQPage')) note('INFO', `${p} has a visible FAQ but no FAQPage schema`);
  sm.links.forEach((l) => linkSet.add(l)); sm.imgs.forEach((i) => { if (!i.hasAlt) note('WARN', `${p} <img ${i.src}> missing alt`); if (i.src.startsWith('/')) imgSet.add(i.src); });
}
for (const [t, ps] of titles) if (ps.length > 1) note('WARN', `duplicate title "${t}" on ${ps.join(', ')}`);
for (const [d, ps] of descs) if (ps.length > 1) note('WARN', `duplicate description on ${ps.join(', ')}`);
console.log(`   ${linkSet.size} unique internal links, ${imgSet.size} images`);
const retired = new Set(REDIRECTS.map(([s]) => s));
for (const l of linkSet) {
  if (retired.has(l)) { note('WARN', `internal link to retired path ${l} (redirects)`); continue; }
  const r = await get(STG + l);
  if (r.status === 404 || r.status === 0) note('FAIL', `internal link ${l} → ${r.status}`);
  else if ([301, 302, 307, 308].includes(r.status)) note('WARN', `internal link ${l} redirects → ${r.location}`);
}
for (const i of imgSet) { const r = await get(STG + i); if (r.status !== 200) note('FAIL', `image ${i} → ${r.status}`); }
const og = await get(STG + '/assets/alloy-og.png'); if (og.status !== 200) note('FAIL', `og image → ${og.status}`);
for (const f of ['/favicon.ico', '/favicon-48.png', '/apple-touch-icon.png', '/site.webmanifest', '/robots.txt']) { const r = await get(STG + f, 'follow'); if (r.status !== 200) note('FAIL', `${f} → ${r.status}`); }
const notFound = await get(STG + '/this-page-does-not-exist-xyz'); if (notFound.status !== 404) note('WARN', `unknown URL returns ${notFound.status}, expected 404`);
// report
const order = { FAIL: 0, WARN: 1, INFO: 2 }; issues.sort((a, b) => order[a[0]] - order[b[0]]);
console.log(`\n${issues.filter((i) => i[0] === 'FAIL').length} FAIL · ${issues.filter((i) => i[0] === 'WARN').length} WARN · ${issues.filter((i) => i[0] === 'INFO').length} INFO`);
for (const [s, m] of issues) console.log(`${s.padEnd(5)} ${m}`);
