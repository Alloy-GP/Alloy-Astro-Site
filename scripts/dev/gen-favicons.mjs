// Generate PNG/ICO favicons from the 1500px logomark. Run: node scripts/dev/gen-favicons.mjs
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const SRC = 'public/assets/alloy-icon-1500.png';
// Trim transparent padding, then letterbox into a square with ~6% breathing room.
const trimmed = await sharp(SRC).trim().toBuffer();
const meta = await sharp(trimmed).metadata();
const side = Math.max(meta.width, meta.height);
const pad = Math.round(side * 0.06);
const square = await sharp(trimmed)
  .extend({ top: pad + Math.floor((side - meta.height) / 2), bottom: pad + Math.ceil((side - meta.height) / 2),
            left: pad + Math.floor((side - meta.width) / 2), right: pad + Math.ceil((side - meta.width) / 2),
            background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png().toBuffer();

const png = (s) => sharp(square).resize(s, s, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();

const out = {
  'public/favicon-48.png': 48,
  'public/favicon-96.png': 96,
  'public/icon-192.png': 192,
  'public/icon-512.png': 512,
};
for (const [file, s] of Object.entries(out)) writeFileSync(file, await png(s));

// Apple touch icon: iOS ignores alpha and shows black — composite onto the brand purple.
const apple = await sharp(square).resize(180, 180).flatten({ background: '#381c4f' }).png().toBuffer();
writeFileSync('public/apple-touch-icon.png', apple);

// favicon.ico: ICO container holding PNG-encoded 16/32/48 frames (supported by every modern browser + Googlebot).
const frames = await Promise.all([16, 32, 48].map(png));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(frames.length, 4);
const dir = Buffer.alloc(16 * frames.length);
let offset = 6 + dir.length;
frames.forEach((buf, i) => {
  const s = [16, 32, 48][i];
  dir.writeUInt8(s, i * 16); dir.writeUInt8(s, i * 16 + 1); dir.writeUInt8(0, i * 16 + 2); dir.writeUInt8(0, i * 16 + 3);
  dir.writeUInt16LE(1, i * 16 + 4); dir.writeUInt16LE(32, i * 16 + 6);
  dir.writeUInt32LE(buf.length, i * 16 + 8); dir.writeUInt32LE(offset, i * 16 + 12);
  offset += buf.length;
});
writeFileSync('public/favicon.ico', Buffer.concat([header, dir, ...frames]));

writeFileSync('public/site.webmanifest', JSON.stringify({
  name: 'Alloy Growth Partners', short_name: 'Alloy',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
  theme_color: '#381c4f', background_color: '#ffffff', display: 'browser', start_url: '/',
}, null, 2) + '\n');
console.log('ok', Object.keys(out).concat('public/apple-touch-icon.png', 'public/favicon.ico', 'public/site.webmanifest').join(' '));
