import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';

const ROOT = 'public/images';
const CATEGORIES = ['heroes', 'events', 'buildings', 'pets', 'items', 'chief-gear', 'chief-charm', 'hero-gear', 'fire-crystal', 'facilities'];
const THRESHOLD_BYTES = 60 * 1024; // only large images
const QUALITY = 88;

function walk(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(png|jpe?g)$/i.test(e.name)) out.push(p);
  }
}

const byCat = {};
let converted = 0;
let savedBytes = 0;

for (const cat of CATEGORIES) {
  const dir = join(ROOT, cat);
  if (!existsSync(dir)) continue;
  const files = [];
  walk(dir, files);
  byCat[cat] ??= { converted: 0, before: 0, after: 0 };

  for (const file of files) {
    const size = statSync(file).size;
    if (size <= THRESHOLD_BYTES) continue;
    const webpPath = file.replace(/\.(png|jpe?g)$/i, '.webp');
    if (existsSync(webpPath)) continue;
    await sharp(file).webp({ quality: QUALITY }).toFile(webpPath);
    const webpSize = statSync(webpPath).size;
    byCat[cat].converted++;
    byCat[cat].before += size;
    byCat[cat].after += webpSize;
    converted++;
    savedBytes += size - webpSize;
  }
}

console.log(`=== WebP conversion (>${THRESHOLD_BYTES / 1024}KB, quality ${QUALITY}) ===`);
for (const [cat, v] of Object.entries(byCat).sort()) {
  if (v.converted === 0) continue;
  const pct = v.before ? ((1 - v.after / v.before) * 100).toFixed(1) : '0';
  console.log(`${cat}: ${v.converted} converted, ${(v.before / 1024 / 1024).toFixed(2)}MB -> ${(v.after / 1024 / 1024).toFixed(2)}MB (saved ${pct}%)`);
}
console.log(`TOTAL: ${converted} files converted, saved ${(savedBytes / 1024 / 1024).toFixed(2)} MB if WebP served instead of originals`);
