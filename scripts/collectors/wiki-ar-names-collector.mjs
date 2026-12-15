// Collects official-wiki Arabic names paired with English by identical card
// portrait image (heroes/pets/buildings/experts/items/events) or identical
// detail href slug (research). Writes candidates (needs-review); applies nothing.
// Polite: sequential fetches, 900ms delay, UA identifying the fan encyclopedia.
import { writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, writeJson } from './_shared.mjs';

const UA = 'MOVAX-GUIDE-RegistryCollector/1.0 (fan encyclopedia research; respects robots.txt)';
const BASE = 'https://www.whiteoutsurvival.wiki';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = new Date().toISOString();

async function fetchPage(path) {
  const res = await fetch(BASE + path, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${path} HTTP ${res.status}`);
  return res.text();
}

const decodeEntities = (s) => s
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function parseCards(html) {
  const cards = [];
  const re = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const href = m[1];
    const inner = m[2];
    const img = inner.match(/<img[^>]+src="([^"]+)"/i)?.[1] ?? null;
    const strong = inner.match(/<strong>([\s\S]*?)<\/strong>/i)?.[1] ?? null;
    if (!strong) continue;
    const name = decodeEntities(strong.replace(/<[^>]+>/g, '').trim());
    if (!name || name.length > 80) continue;
    let imgBase = null;
    if (img) {
      try { imgBase = decodeURIComponent(img.split('/').pop().split('?')[0]); } catch { imgBase = img.split('/').pop(); }
    }
    cards.push({ href, name, imgBase });
  }
  return cards;
}

const slugFromHref = (href) => {
  try {
    const p = decodeURIComponent(href).split('?')[0];
    const parts = p.split('/').filter(Boolean);
    return parts[parts.length - 1] ?? null;
  } catch { return null; }
};

const entitiesDoc = readJson(join(REG, 'entities.json'));
const E = entitiesDoc.entities;
const normName = (s) => (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

function indexByEnName(section) {
  const map = new Map();
  for (const e of E[section] ?? []) {
    const n = normName(e.name?.en);
    if (n) map.set(n, e);
    // Fallback key from slug (events with blank EN name in registry).
    map.set(normName(e.slug), e);
  }
  if (section === 'events') {
    // Fallback: lib event English name -> site slug (LIB_TO_SITE rename map).
    const LIB_TO_SITE = {
      'bear-hunt': 'bear-trap', 'fishing-tournament': 'fishing-event', 'flame-and-fang': 'flame-and-fangs',
      'hall-of-chief': 'hall-of-chiefs', 'mia-fortune': 'mias-fortune', 'svs-state-of-power': 'state-of-power',
      'tundra-trading-station-guide': 'tundra-trading-station', 'tundra-album-2': 'tundra-album',
      'heros-mission': 'heroes-mission', 'dreamscape-memory': 'dream-memory',
    };
    const bySlug = new Map((E.events ?? []).map((e) => [e.slug, e]));
    try {
      for (const f of readdirSync('node_modules/whiteout-survival-data/data/events').filter((x) => x.endsWith('.json'))) {
        const ev = JSON.parse(readFileSync('node_modules/whiteout-survival-data/data/events/' + f, 'utf8'));
        const ent = bySlug.get(LIB_TO_SITE[ev.id] ?? ev.id);
        if (ent && ev.name) map.set(normName(ev.name), ent);
      }
    } catch { /* lib optional */ }
  }
  return map;
}

const SECTIONS = [
  { key: 'heroes', en: '/hero', ar: '/ar/hero', entitySection: 'heroes', mode: 'image' },
  { key: 'events', en: '/event', ar: '/ar/event', entitySection: 'events', mode: 'image' },
  { key: 'pets', en: '/pet', ar: '/ar/pet', entitySection: 'pets', mode: 'image' },
  { key: 'buildings', en: '/building', ar: '/ar/building', entitySection: 'buildings', mode: 'image' },
  { key: 'experts', en: '/expert', ar: '/ar/expert', entitySection: 'experts', mode: 'image' },
  { key: 'items', en: '/item', ar: '/ar/item', entitySection: 'items', mode: 'image' },
  { key: 'research', en: '/research', ar: '/ar/research', entitySection: 'research', mode: 'href' },
];

const candidates = [];
const failures = [];
const stats = {};

for (const sec of SECTIONS) {
  try {
    const enHtml = await fetchPage(sec.en);
    writeFileSync(join(REG, 'cache', `wiki-en-${sec.key}.html`), enHtml);
    await sleep(900);
    const arHtml = await fetchPage(sec.ar);
    writeFileSync(join(REG, 'cache', `wiki-ar-${sec.key}.html`), arHtml);
    await sleep(900);

    const enCards = parseCards(enHtml);
    const arCards = parseCards(arHtml);
    const byName = sec.key === 'events' ? indexByEnName('events') : indexByEnName(sec.entitySection);
    let paired = 0, matched = 0;

    const pairMap = new Map(); // pairKey -> {en, ar}
    if (sec.mode === 'image') {
      const enByImg = new Map();
      const dupImgs = new Set();
      for (const c of enCards) {
        if (!c.imgBase) continue;
        if (enByImg.has(c.imgBase)) dupImgs.add(c.imgBase);
        enByImg.set(c.imgBase, c);
      }
      for (const c of arCards) {
        if (!c.imgBase || dupImgs.has(c.imgBase)) continue;
        const en = enByImg.get(c.imgBase);
        if (en) pairMap.set(c.imgBase, { en, ar: c });
      }
    } else {
      const enBySlug = new Map(enCards.map((c) => [slugFromHref(c.href), c]));
      for (const c of arCards) {
        const s = slugFromHref(c.href);
        const en = enBySlug.get(s);
        if (en) pairMap.set(s, { en, ar: c });
      }
    }
    paired = pairMap.size;

    for (const { en, ar } of pairMap.values()) {
      const ent = byName.get(normName(en.name));
      if (!ent) continue;
      matched++;
      candidates.push({
        kind: 'name-ar-candidate',
        uid: ent.uid,
        key: 'name.ar',
        oldValue: ent.name?.ar ?? null,
        newValue: ar.name,
        enName: en.name,
        matchedBy: sec.mode === 'image' ? 'portrait-image-pair' : 'href-slug-pair',
        sourceId: 'official-wiki',
        sourceUrl: BASE + sec.ar,
        retrievedAt: now,
        confidence: sec.mode === 'image' ? 'high' : 'medium',
        status: 'needs-review',
      });
    }
    stats[sec.key] = { enCards: enCards.length, arCards: arCards.length, paired, matched };
    console.log(`${sec.key}: EN=${enCards.length} AR=${arCards.length} paired=${paired} matched=${matched}`);
  } catch (err) {
    failures.push({ ts: now, sourceId: 'official-wiki', message: `ar-names ${sec.key}: ${err.message}` });
    console.log(`${sec.key}: FAILED ${err.message}`);
  }
}

const fname = `candidates-ar-names-${now.replace(/[:.]/g, '-')}.json`;
writeFileSync(join(REG, 'queue', fname), JSON.stringify({
  version: '1.0.0', sourceId: 'official-wiki', generatedAt: now,
  note: 'Arabic names paired EN<->AR by identical card portrait image (or href slug for research). Nothing applied automatically.',
  candidates,
}, null, 2));

const idxPath = join(REG, 'queue', 'candidates-index.json');
const idx = existsSync(idxPath) ? readJson(idxPath) : { version: '1.0.0', files: [] };
if (!idx.files.includes(fname)) idx.files.push(fname);
idx.updatedAt = now;
writeJson(idxPath, idx);

if (failures.length) {
  const fPath = join(REG, 'queue', 'failures.json');
  const fDoc = existsSync(fPath) ? readJson(fPath) : { version: '1.0.0', failures: [] };
  fDoc.failures.push(...failures);
  fDoc.updatedAt = now;
  writeJson(fPath, fDoc);
}

console.log(`Candidates: ${candidates.length} -> queue/${fname}`);
console.log(JSON.stringify(stats));
