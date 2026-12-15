// Collects Arabic research names from the official wiki AR research listing.
// EN and AR directory cards share order; pairing is ONLY emitted when lists have
// equal length AND every pair agrees on its roman-numeral suffix (I..IX).
// EN wiki name is then bridged to the registry uid via names-bank EN name
// (WSD spelling 'Assaut' normalized to wiki 'Assault'). Candidates only —
// nothing is applied until a human-approved decision exists.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { REG } from './_shared.mjs';

const CACHE = join(REG, 'cache');
mkdirSync(CACHE, { recursive: true });
const UA = 'MOVAX-GUIDE-RegistryCollector/1.0 (fan encyclopedia research; respects robots.txt)';
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function getHtml(url, cacheName) {
  const p = join(CACHE, cacheName);
  if (existsSync(p)) return readFileSync(p, 'utf8');
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const html = await res.text();
  writeFileSync(p, html);
  await delay(900);
  return html;
}

const parseCards = (html) =>
  [...html.matchAll(/<a class="hero-card directory-card" href="([^"]+)">[\s\S]*?<strong>([^<]+)<\/strong>/g)]
    .map((m) => ({ href: m[1], name: m[2].trim() }));

const enHtml = await getHtml('https://www.whiteoutsurvival.wiki/research', 'wiki-en-research.html');
const arHtml = await getHtml('https://www.whiteoutsurvival.wiki/ar/research', 'wiki-ar-research.html');
const en = parseCards(enHtml);
const ar = parseCards(arHtml);
console.log(`EN cards: ${en.length} | AR cards: ${ar.length}`);

const ROMAN = /\b(IX|VIII|VII|VI|IV|V|III|II|I)\b/g;
const romanOf = (s) => (s.match(ROMAN) ?? []).join('+');

let failures = [];
if (en.length !== ar.length) failures.push(`card count mismatch EN=${en.length} AR=${ar.length}`);
let romanOk = 0;
en.forEach((e, i) => {
  const a = ar[i];
  if (a && romanOf(e.name) === romanOf(a.name) && romanOf(e.name)) romanOk++;
  else failures.push(`roman mismatch @${i}: EN "${e.name}" vs AR "${a?.name}"`);
});
console.log(`Roman-numeral agreement: ${romanOk}/${en.length}`);
if (failures.length) {
  console.log('VALIDATION FAILED — no candidates emitted:');
  failures.slice(0, 10).forEach((f) => console.log(' -', f));
  process.exit(1);
}

const namesDoc = JSON.parse(readFileSync(join(REG, 'names.ar.json'), 'utf8'));
const norm = (s) => s.toLowerCase().replace(/\bassaut\b/g, 'assault').trim();
const byEn = new Map(
  namesDoc.entries.filter((e) => e.uid.startsWith('research:')).map((e) => [norm(e.en), e]),
);

const now = new Date().toISOString();
const candidates = [];
const unmatched = [];
en.forEach((e, i) => {
  const entry = byEn.get(norm(e.name));
  if (!entry) { unmatched.push(e.name); return; }
  candidates.push({
    kind: 'name-ar-candidate',
    uid: entry.uid,
    key: 'name.ar',
    oldValue: entry.ar ?? null,
    newValue: ar[i].name,
    enName: entry.en,
    matchedBy: 'roman-validated-order+en-name-bridge',
    validation: `equal-list-length; roman suffix agreement ${romanOk}/${en.length}`,
    sourceId: 'official-wiki',
    sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/research',
    retrievedAt: now,
    confidence: 'high',
    status: 'needs-review',
  });
});
console.log(`Candidates: ${candidates.length} | EN names without registry match: ${unmatched.length}`);
if (unmatched.length) console.log(' unmatched:', unmatched.slice(0, 10));

const file = `candidates-ar-research-${now.replace(/[:.]/g, '-')}.json`;
writeFileSync(join(REG, 'queue', file), JSON.stringify({
  version: '1.0.0', sourceId: 'official-wiki', generatedAt: now,
  note: 'Arabic research names paired EN<->AR by directory order, emitted only because both lists have equal length and 100% roman-numeral suffix agreement. EN name bridges to registry uid (WSD Assaut->Assault normalized). Nothing applied automatically.',
  candidates,
}, null, 2));

const idxPath = join(REG, 'queue', 'candidates-index.json');
const idx = JSON.parse(readFileSync(idxPath, 'utf8'));
if (!idx.files.includes(file)) idx.files.push(file);
idx.updatedAt = now;
writeFileSync(idxPath, JSON.stringify(idx, null, 2));
console.log(`Wrote data/registry/queue/${file}`);
