// Load pages in headless Chrome and report JS exceptions, console errors, and failed network requests (>=400) per page.
import { spawn } from 'node:child_process';
const [base, wArg = '1440', hArg = '900', ...paths] = process.argv.slice(2);
const port = 9300 + Math.floor(Math.random() * 400);
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=/tmp/cdp-cc-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (code) => { try { chrome.kill('SIGKILL'); } catch {} process.exit(code); };
setTimeout(() => die(2), 180000);
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1500) })).json(); if (list.length) break; } catch {} await sleep(200); }
const page = list.find((t) => t.type === 'page') ?? list[0];
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); let events = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else if (d.method) events.push(d); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await new Promise((r) => (ws.onopen = r));
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +wArg, height: +hArg, deviceScaleFactor: 1, mobile: +wArg < 600 });
for (const p of paths) {
  events = [];
  await send('Page.navigate', { url: base + p });
  for (let i = 0; i < 100 && !events.some((e) => e.method === 'Page.loadEventFired'); i++) await sleep(100);
  await sleep(2500);
  await send('Runtime.evaluate', { expression: 'window.scrollTo(0, document.body.scrollHeight)' }); await sleep(1200);
  const exceptions = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  const consoleErr = events.filter((e) => e.method === 'Runtime.consoleAPICalled' && (e.params.type === 'error' || e.params.type === 'warning')).map((e) => e.params.type + ': ' + e.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160));
  const logErr = events.filter((e) => e.method === 'Log.entryAdded' && e.params.entry.level === 'error').map((e) => e.params.entry.text.slice(0, 160) + (e.params.entry.url ? ' @ ' + e.params.entry.url.slice(0, 80) : ''));
  const failed = events.filter((e) => e.method === 'Network.responseReceived' && e.params.response.status >= 400).map((e) => e.params.response.status + ' ' + e.params.response.url.slice(0, 100));
  const netFail = events.filter((e) => e.method === 'Network.loadingFailed' && !e.params.canceled).map((e) => 'loadingFailed ' + (e.params.errorText || '') + ' ' + (e.params.blockedReason || ''));
  const issues = [...exceptions, ...consoleErr, ...logErr, ...failed, ...netFail];
  console.log(`${p.padEnd(42)} ${issues.length ? issues.length + ' issue(s)' : 'clean'}`);
  for (const i of [...new Set(issues)].slice(0, 8)) console.log('    - ' + i);
}
die(0);
