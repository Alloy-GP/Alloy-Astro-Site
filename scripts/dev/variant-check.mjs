// Drives /cai-growth and /growth-playbook in headless Chrome: captures the strings that differ
// per variant (eyebrow, seat line, ICP sameness warning, playbook credit) and screenshots.
import puppeteer from 'puppeteer-core'; // not a dependency: npm i --no-save puppeteer-core
import { mkdirSync } from 'node:fs';
mkdirSync('.context', { recursive: true }); // screenshots land in the gitignored scratch dir
const BASE = process.argv[2] ?? 'http://127.0.0.1:4321';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const txt = (page, sel) => page.$$eval(sel, (els) => els.map((e) => e.textContent.trim()));
const next = async (page) => { await page.click('.ge-card .ge-row > .ge-btn:not(.ge-ghost)'); await new Promise((r) => setTimeout(r, 150)); };
const type = async (page, sel, val) => { await page.waitForSelector(sel); await page.click(sel); await page.type(sel, val); };
for (const path of ['/cai-growth', '/growth-playbook']) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + path, { waitUntil: 'networkidle2' });
  await page.waitForSelector('#ge-app h1');
  const out = { path };
  out.title = await page.title();
  out.variant = await page.$eval('#ge-root', (e) => e.dataset.variant);
  out.eyebrow = (await txt(page, '.ge-mast .ge-eyebrow'))[0];
  out.h1 = (await txt(page, '#ge-app h1'))[0];
  out.bookClubParas = await txt(page, '#ge-book-club > p');
  out.honeypot = await page.$eval('#ge-book-club input[name="website"]', (e) => (e.value === '' ? 'present, empty' : 'FILLED'));
  const slug = path.replace('/', '');
  await page.screenshot({ path: `.context/${slug}-desktop.png`, fullPage: true });
  await page.setViewport({ width: 390, height: 844 });
  await page.screenshot({ path: `.context/${slug}-mobile.png`, fullPage: true });
  await page.setViewport({ width: 1280, height: 900 });
  // Walk the ICP wizard to question 6 and trip the table-stakes warning.
  await page.click('.ge-fn');
  await type(page, '.ge-fld input', 'Cypress Creek, Stonegate'); await next(page);
  await type(page, '.ge-fld textarea', 'Tight route, engaged treasurer'); await next(page);
  await type(page, '.ge-fld textarea', 'Forty-five minutes off route'); await next(page);
  await page.waitForSelector('.ge-chip'); await page.click('.ge-chip'); await new Promise((r) => setTimeout(r, 150)); await next(page);
  await type(page, '.ge-fld input', 'Inside Loop 1604'); await next(page);
  await type(page, '.ge-fld textarea', 'We are responsive and local'); await next(page);
  await page.waitForSelector('.ge-flag');
  out.icpWarning = (await txt(page, '.ge-flag'))[0];
  out.question = (await txt(page, '.ge-counter'))[0];
  await page.screenshot({ path: `.context/${slug}-icp-warning.png` });
  // Export view: first two lines of the assembled playbook.
  await page.click('#ge-export');
  await page.waitForSelector('.ge-artifact');
  out.playbookHeader = (await txt(page, '.ge-artifact'))[0].split('\n').slice(0, 2);
  // Drill: the method deck answer for "responsive and local" (deck B, card 2) via the app's data is
  // not exposed; read it from the bundled module text instead.
  out.errors = errors;
  console.log(JSON.stringify(out, null, 2));
  await ctx.close();
}
await browser.close();
