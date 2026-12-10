// Query BigQuery with the service account (RS256 JWT → access token → REST). Usage: node scripts/dev/bq.mjs datasets | node scripts/dev/bq.mjs sql "<query>"
import { readFileSync, existsSync } from 'node:fs'; import { createSign } from 'node:crypto';
// Service account: GOOGLE_APPLICATION_CREDENTIALS_B64 (base64 JSON) or GOOGLE_APPLICATION_CREDENTIALS (path); default .secrets/gcp-service-account.json (gitignored).
const SA_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS || '.secrets/gcp-service-account.json';
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS_B64 && !existsSync(SA_PATH)) { console.error(`No service-account key: set GOOGLE_APPLICATION_CREDENTIALS_B64 or put the JSON at ${SA_PATH}`); process.exit(2); }
const sa = process.env.GOOGLE_APPLICATION_CREDENTIALS_B64 ? JSON.parse(Buffer.from(process.env.GOOGLE_APPLICATION_CREDENTIALS_B64, 'base64').toString('utf8')) : JSON.parse(readFileSync(SA_PATH, 'utf8'));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/bigquery.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
const tok = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${sig}` })).json();
if (!tok.access_token) { console.error('token error', tok); process.exit(1); }
const H = { Authorization: `Bearer ${tok.access_token}`, 'Content-Type': 'application/json' };
const [cmd, arg] = process.argv.slice(2);
if (cmd === 'datasets') {
  const d = await (await fetch(`https://bigquery.googleapis.com/bigquery/v2/projects/${sa.project_id}/datasets`, { headers: H })).json();
  console.log(JSON.stringify((d.datasets ?? []).map((x) => x.datasetReference.datasetId)), d.error ? d.error.message : '');
  for (const ds of d.datasets ?? []) { const t = await (await fetch(`https://bigquery.googleapis.com/bigquery/v2/projects/${sa.project_id}/datasets/${ds.datasetReference.datasetId}/tables`, { headers: H })).json(); console.log(' ', ds.datasetReference.datasetId, '→', (t.tables ?? []).map((x) => x.tableReference.tableId).join(', ') || '(no tables yet)'); }
} else if (cmd === 'sql') {
  const d = await (await fetch(`https://bigquery.googleapis.com/bigquery/v2/projects/${sa.project_id}/queries`, { method: 'POST', headers: H, body: JSON.stringify({ query: arg, useLegacySql: false, timeoutMs: 60000 }) })).json();
  if (d.error) { console.error(d.error.message); process.exit(1); }
  const cols = d.schema.fields.map((f) => f.name); console.log(cols.join('\t'));
  for (const r of d.rows ?? []) console.log(r.f.map((c) => c.v).join('\t'));
  console.log(`(${d.totalRows} rows, ${(Number(d.totalBytesProcessed || 0) / 1e6).toFixed(1)} MB)`);
}
