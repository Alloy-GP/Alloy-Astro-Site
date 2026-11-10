// Usage: node scripts/dev/shot.mjs <url> <out.png> [width=1440] [height=1200] [full=0|1]
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [url, out, wArg = '1440', hArg = '1200', full = '0'] = process.argv.slice(2);
const w = +wArg, h = +hArg;
const port = 9300 + Math.floor(Math.random() * 400);
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/cdp-${port}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (code, msg) => { if (msg) console.error(msg); try { chrome.kill('SIGKILL'); } catch {} process.exit(code); };
setTimeout(() => die(2, 'timeout'), 60000);
let list;
for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.length) break; } catch {} await sleep(200); }
if (!list?.length) die(3, 'no target');
const ws = new WebSocket(list[0].webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const events = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else if (d.method) events.push(d.method); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await new Promise((r) => (ws.onopen = r));
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !events.includes('Page.loadEventFired'); i++) await sleep(100);
await sleep(1800);
let clip;
if (full === '1') {
  const m = await send('Page.getLayoutMetrics');
  const cs = m.result.cssContentSize ?? m.result.contentSize;
  const H = Math.min(Math.ceil(cs.height), 16000);
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: H, deviceScaleFactor: 1, mobile: w < 600 });
  await sleep(2500);
  clip = { x: 0, y: 0, width: w, height: H, scale: 1 };
}
const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, ...(clip ? { clip } : {}) });
if (!shot.result?.data) die(4, JSON.stringify(shot).slice(0, 300));
writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
console.log(out, 'ok');
die(0);
