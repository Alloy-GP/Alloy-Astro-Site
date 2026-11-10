// Search Console API via the service account. Usage:
//   node scripts/dev/gsc.mjs sites
//   node scripts/dev/gsc.mjs query <siteUrl> <dateFrom> <dateTo> <dimension: page|query|date> [rowLimit]
//   node scripts/dev/gsc.mjs inspect <siteUrl> <url> [<url>…]
import { readFileSync, existsSync } from 'node:fs'; import { createSign } from 'node:crypto';
// Service account: GOOGLE_APPLICATION_CREDENTIALS_B64 (base64 JSON) or GOOGLE_APPLICATION_CREDENTIALS (path); default .secrets/gcp-service-account.json (gitignored).
const SA_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS || '.secrets/gcp-service-account.json';
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS_B64 && !existsSync(SA_PATH)) { console.error(`No service-account key: set GOOGLE_APPLICATION_CREDENTIALS_B64 or put the JSON at ${SA_PATH}`); process.exit(2); }
const sa = process.env.GOOGLE_APPLICATION_CREDENTIALS_B64 ? JSON.parse(Buffer.from(process.env.GOOGLE_APPLICATION_CREDENTIALS_B64, 'base64').toString('utf8')) : JSON.parse(readFileSync(SA_PATH, 'utf8'));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
const tok = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${sig}` })).json();
if (!tok.access_token) { console.error('token error', tok); process.exit(1); }
const H = { Authorization: `Bearer ${tok.access_token}`, 'Content-Type': 'application/json' };
const [cmd, site, ...rest] = process.argv.slice(2);
if (cmd === 'sites') { const d = await (await fetch('https://www.googleapis.com/webmasters/v3/sites', { headers: H })).json(); console.log(JSON.stringify(d, null, 1)); }
else if (cmd === 'query') {
  const [from, to, dim = 'page', limit = '500'] = rest;
  const d = await (await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, { method: 'POST', headers: H, body: JSON.stringify({ startDate: from, endDate: to, dimensions: [dim], rowLimit: +limit, dataState: 'all' }) })).json();
  if (d.error) { console.error(d.error.message); process.exit(1); }
  console.log(JSON.stringify(d.rows ?? []));
} else if (cmd === 'inspect') {
  for (const u of rest) {
    const d = await (await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { method: 'POST', headers: H, body: JSON.stringify({ inspectionUrl: u, siteUrl: site, languageCode: 'en-US' }) })).json();
    if (d.error) { console.log(JSON.stringify({ url: u, error: d.error.message })); continue; }
    const r = d.inspectionResult?.indexStatusResult ?? {};
    console.log(JSON.stringify({ url: u, verdict: r.verdict, coverage: r.coverageState, indexing: r.indexingState, lastCrawl: r.lastCrawlTime, googleCanonical: r.googleCanonical, userCanonical: r.userCanonical, robots: r.robotsTxtState, pageFetch: r.pageFetchState }));
  }
}
