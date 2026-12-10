// Mobile QA via CDP: node scripts/dev/mobile-qa.mjs <url> [width=390] [height=844] [out.png]
// Prints JSON: horizontal overflow, offending elements, <16px inputs, small tap targets. Optional full-page screenshot.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [url, wArg = '390', hArg = '844', out] = process.argv.slice(2);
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
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !events.includes('Page.loadEventFired'); i++) await sleep(100);
await sleep(1500);
await send('Runtime.evaluate', { expression: "document.head.insertAdjacentHTML('beforeend','<style>.site-header,.rd-toc{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}</style>')" });
if (process.env.PRE_JS) { await send('Runtime.evaluate', { expression: process.env.PRE_JS, awaitPromise: true }); await sleep(600); }
const audit = `(() => {
  const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
  const sel = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const c = typeof el.className === 'string' ? el.className.trim() : ''; if (c) s += '.' + c.split(/\\s+/).slice(0, 3).join('.'); return s; };
  const over = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.rd-chips,.rd-news-rail,.rd-table-wrap,.site-mobile-nav,svg')) continue;
    const cs = getComputedStyle(el); if (cs.position === 'fixed' || cs.display === 'none') continue;
    const r = el.getBoundingClientRect(); if (r.width === 0) continue;
    if (r.right > vw + 1 || r.left < -1) { over.push(sel(el) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']'); if (over.length >= 15) break; }
  }
  const smallInputs = [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea')].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).map(sel);
  const small = [];
  for (const el of document.querySelectorAll('a,button,summary')) {
    if (el.closest('.site-mobile-nav,svg')) continue;
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
    if (r.height < 40) small.push(sel(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  return JSON.stringify({ url: location.pathname, vw, sw, overflow: sw > vw, over, smallInputs, smallTargetCount: small.length, smallTargets: small.slice(0, 12) });
})()`;
const r = await send('Runtime.evaluate', { expression: audit, returnByValue: true });
console.log(r.result?.result?.value ?? JSON.stringify(r).slice(0, 400));
if (out) {
  const m = await send('Page.getLayoutMetrics');
  const cs = m.result.cssContentSize ?? m.result.contentSize;
  const H = Math.min(Math.ceil(cs.height), 14000);
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: H, deviceScaleFactor: 1, mobile: true });
  await sleep(1500);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: H, scale: 1 } });
  if (shot.result?.data) { writeFileSync(out, Buffer.from(shot.result.data, 'base64')); console.error(out, 'ok'); }
}
die(0);
