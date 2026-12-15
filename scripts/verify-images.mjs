import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const PUB = 'public/images';
const manifest = JSON.parse(readFileSync(join(PUB, 'manifest.json'), 'utf8'));
const missing = JSON.parse(readFileSync(join(PUB, 'missing-images.json'), 'utf8'));

const errors = [];
const referenced = new Set(); // local file paths referenced by manifest
let checks = 0;

function checkEntry(obj, label) {
  if (!obj || typeof obj !== 'object') return;
  for (const key of ['image', 'original']) {
    const p = obj[key];
    if (typeof p !== 'string') continue;
    checks++;
    if (/^https?:\/\//i.test(p)) { errors.push(`EXTERNAL URL ${label} ${key}: ${p}`); continue; }
    if (!p.startsWith('/images/')) { errors.push(`BAD PATH ${label} ${key}: ${p}`); continue; }
    const local = join(PUB, p.replace(/^\/images\//, ''));
    referenced.add(local);
    if (!existsSync(local)) errors.push(`MISSING FILE ${label} ${key}: ${p}`);
  }
}

for (const [slug, h] of Object.entries(manifest.heroes.bySlug)) {
  checkEntry(h.portrait, `hero ${slug} portrait`);
  checkEntry(h.shard, `hero ${slug} shard`);
  checkEntry(h.weapon, `hero ${slug} weapon`);
  for (const w of h.weapons ?? []) checkEntry(w, `hero ${slug} weaponForm ${w.file}`);
  for (const s of h.skills) checkEntry(s, `hero ${slug} skill ${s.name}`);
}
for (const [slug, e] of Object.entries(manifest.events.bySlug)) checkEntry(e, `event ${slug}`);
for (const [id, b] of Object.entries(manifest.buildings.byId)) {
  checkEntry(b, `building ${id}`);
  if (b.variants?.fireCrystal) checkEntry(b.variants.fireCrystal, `building ${id} FC variant`);
}
for (const [id, f] of Object.entries(manifest.facilities.byId)) checkEntry(f, `facility ${id}`);
for (const [id, p] of Object.entries(manifest.pets.byId)) {
  checkEntry(p.portrait, `pet ${id} portrait`);
  for (const s of p.skills) checkEntry(s, `pet ${id} skill ${s.name}`);
}
for (const [id, i] of Object.entries(manifest.items.byId)) checkEntry(i, `item ${id}`);
for (const [folder, files] of Object.entries(manifest.gearFiles)) {
  for (const f of files) checkEntry(f, `${folder} ${f.file}`);
}

// No external URLs anywhere in generated JSONs
for (const [name, doc] of [['manifest.json', manifest], ['missing-images.json', missing]]) {
  const text = JSON.stringify(doc);
  const urls = text.match(/https?:\/\/[^\s"']+/g) ?? [];
  for (const u of urls) {
    if (!u.includes('github.com') && !u.includes('npmjs')) errors.push(`EXTERNAL URL in ${name}: ${u}`);
  }
}

// Every copied image (excluding pre-existing SVG badges) must be referenced
const LEGACY_SVG = /^public\\images\\heroes\\[^\\]+\.svg$/;
const unreferenced = [];
const webpCount = { files: 0 };
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(png|jpe?g|webp)$/i.test(e.name)) {
      if (e.name.endsWith('.webp')) webpCount.files++;
      if (!referenced.has(p) && !LEGACY_SVG.test(p)) unreferenced.push(p);
    }
  }
}
walk(PUB);

// Duplicate reference check (same original file used by >1 distinct entity, excluding generic shards)
const useCount = new Map();
const bump = (p, label) => { if (p) { const a = useCount.get(p) ?? []; a.push(label); useCount.set(p, a); } };
for (const [slug, h] of Object.entries(manifest.heroes.bySlug)) {
  bump(h.portrait?.original, `hero:${slug}:portrait`);
  if (h.shard?.source === 'individual') bump(h.shard?.original, `hero:${slug}:shard`);
  for (const s of h.skills) bump(s.original, `hero:${slug}:skill:${s.name}`);
}
const dupes = [...useCount.entries()].filter(([, v]) => v.length > 1);

const legacySvgCount = readdirSync(join(PUB, 'heroes')).filter((f) => f.endsWith('.svg')).length;

console.log(`path checks: ${checks}`);
console.log(`webp files: ${webpCount.files}`);
console.log(`legacy SVG badges intact: ${legacySvgCount}`);
console.log(`unreferenced copied images: ${unreferenced.length}`);
for (const u of unreferenced.slice(0, 20)) console.log('  UNREF:', u);
console.log(`duplicate original references (excl. generic shards): ${dupes.length}`);
for (const [p, labels] of dupes.slice(0, 10)) console.log('  DUPE:', p, '->', labels.join(' | '));
console.log(`errors: ${errors.length}`);
for (const e of errors.slice(0, 30)) console.log('  ERR:', e);

if (errors.length > 0) process.exit(1);
console.log('VERIFY OK');
