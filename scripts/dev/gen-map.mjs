// Render the committed default hero map with the same recipe as /api/map (src/lib/map-tiles.ts).
//   node --experimental-strip-types scripts/dev/gen-map.mjs [slug] [lat] [lng]      (Node ≥ 22.6 strips the TS types)
// Default: Austin → public/assets/map/austin.webp (1200×1200, 5×5 OSM z12 tiles, cream multiply).
import { writeFileSync } from 'node:fs';
const { renderMetroMap } = await import('../../src/lib/map-tiles.ts');
const [slug = 'austin', lat = '30.2672', lng = '-97.7431'] = process.argv.slice(2);
const buf = await renderMetroMap(+lat, +lng, { grid: 5, size: 1200 });
writeFileSync(`public/assets/map/${slug}.webp`, buf);
console.log(`public/assets/map/${slug}.webp ${(buf.length / 1024).toFixed(0)} KB`);
