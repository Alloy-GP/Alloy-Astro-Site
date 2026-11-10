// node scripts/dev/eval.mjs <url> <width> <height> "<js expression (may return a promise)>"  → prints the JSON result
import { spawn } from 'node:child_process';
const [url, wArg = '390', hArg = '844', expr = '1'] = process.argv.slice(2);
const w = +wArg, h = +hArg;
const port = 9300 + Math.floor(Math.random() * 400);
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=/tmp/cdp-${port}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (code, msg) => { if (msg) console.error(msg); try { chrome.kill('SIGKILL'); } catch {} process.exit(code); };
setTimeout(() => die(2, 'timeout'), 60000);
let list;
for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1500) })).json(); if (list.length) break; } catch {} await sleep(200); }
if (!list?.length) die(3, 'no target');
const page = list.find((t) => t.type === 'page') ?? list[0];
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const events = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else if (d.method) events.push(d.method); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await new Promise((r) => (ws.onopen = r));
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 600 });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !events.includes('Page.loadEventFired'); i++) await sleep(100);
await sleep(1200);
const r = await send('Runtime.evaluate', { expression: `(async () => { const v = await (async () => { ${expr.includes('return') ? expr : 'return (' + expr + ')'} })(); return JSON.stringify(v); })()`, awaitPromise: true, returnByValue: true });
console.log(r.result?.result?.value ?? JSON.stringify(r.result).slice(0, 600));
die(0);
