// Full-site crawl: BFS over every same-host link from "/", recording status, redirect hops, content-type; checks external links too.
const BASE = process.argv[2] || 'https://alloygp.co';
const host = new URL(BASE).host;
const seen = new Map(); const queue = ['/']; const externals = new Map(); const inlinks = new Map();
const norm = (href, from) => { try { const u = new URL(href, BASE); u.hash = ''; if (u.host !== host) return { ext: u.toString() }; return { path: u.pathname + u.search }; } catch { return null; } };
async function fetchFollow(path) {
  const hops = []; let url = BASE + path; let res;
  for (let i = 0; i < 6; i++) {
    res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (alloygp post-launch sweep)' } });
    if ([301, 302, 307, 308].includes(res.status)) { const loc = new URL(res.headers.get('location'), url).toString(); hops.push(`${res.status}→${loc.replace(BASE, '')}`); url = loc; if (new URL(url).host !== host) break; continue; }
    break;
  }
  return { status: res.status, hops, finalUrl: url, type: res.headers.get('content-type') || '', body: res.status === 200 && (res.headers.get('content-type') || '').includes('text/html') ? await res.text() : '' };
}
while (queue.length) {
  const path = queue.shift(); if (seen.has(path)) continue;
  const r = await fetchFollow(path); seen.set(path, r);
  if (!r.body) continue;
  const links = [...r.body.matchAll(/<(?:a|link|img|script|source|iframe)\s[^>]*?(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((h) => !h.startsWith('mailto:') && !h.startsWith('tel:') && !h.startsWith('data:') && !h.startsWith('javascript:'));
  for (const l of links) {
    const n = norm(l, path); if (!n) continue;
    if (n.ext) { if (!externals.has(n.ext)) externals.set(n.ext, new Set()); externals.get(n.ext).add(path); continue; }
    if (!inlinks.has(n.path)) inlinks.set(n.path, new Set()); inlinks.get(n.path).add(path);
    if (!seen.has(n.path) && !queue.includes(n.path)) queue.push(n.path);
  }
}
const rows = [...seen.entries()];
const bad = rows.filter(([, r]) => r.status >= 400 || r.status === 0);
const redirected = rows.filter(([, r]) => r.hops.length);
const chains = redirected.filter(([, r]) => r.hops.length > 1);
console.log(`crawled ${rows.length} same-host URLs (${rows.filter(([, r]) => r.type.includes('text/html')).length} HTML) · ${externals.size} external URLs`);
console.log('\n== 4xx/5xx/unreachable =='); for (const [p, r] of bad) console.log(`  ${r.status}  ${p}   ← linked from: ${[...(inlinks.get(p) || [])].slice(0, 3).join(', ')}`); if (!bad.length) console.log('  none');
console.log('\n== internal links that redirect (should point at final URLs) =='); for (const [p, r] of redirected) console.log(`  ${p} ${r.hops.join(' ')}   ← ${[...(inlinks.get(p) || [])].slice(0, 2).join(', ')}`); if (!redirected.length) console.log('  none');
console.log('\n== redirect chains (>1 hop) =='); for (const [p, r] of chains) console.log(`  ${p} ${r.hops.join(' ')}`); if (!chains.length) console.log('  none');
console.log('\n== external links =='); 
for (const [u, from] of externals) { try { const r = await fetch(u, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; alloygp link check)' }, signal: AbortSignal.timeout(15000) }); console.log(`  ${r.status}  ${u.slice(0, 90)}   ← ${[...from].slice(0, 2).join(', ')}`); } catch (e) { console.log(`  ERR  ${u.slice(0, 90)}  ${e.message}`); } }
