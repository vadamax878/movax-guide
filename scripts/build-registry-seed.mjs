import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const REG = 'data/registry';
const FORCE = process.argv.includes('--force');

if (existsSync(join(REG, 'entities.json')) && !FORCE) {
  console.error('Registry already seeded. Refusing to overwrite (use --force after backup).');
  process.exit(1);
}

mkdirSync(join(REG, 'queue'), { recursive: true });
mkdirSync(join(REG, 'backups'), { recursive: true });
mkdirSync(join(REG, 'cache'), { recursive: true });

const now = new Date().toISOString();

// ---------- Parse existing project data (read-only) ----------
function parseBlocks(tsPath) {
  const text = readFileSync(tsPath, 'utf8');
  return text.split(/(?=\n  \{\n    id: ')/).filter((b) => /id: '/.test(b));
}
const field = (block, name) => block.match(new RegExp(`${name}: '([^']+)'`))?.[1] ?? null;

const heroes = parseBlocks('src/data/heroes.ts').map((b) => ({
  id: field(b, 'id'),
  slug: field(b, 'slug'),
  name: field(b, 'name'),
  nameAr: field(b, 'nameAr'),
  generation: Number(b.match(/generation: (\d+)/)?.[1] ?? 0) || null,
  troopClass: field(b, 'troopClass'),
  rarity: field(b, 'rarity'),
})).filter((h) => h && h.slug);

const events = parseBlocks('src/data/events.ts').map((b) => ({
  id: field(b, 'id'),
  slug: field(b, 'slug'),
  name: field(b, 'name'),
  nameAr: field(b, 'nameAr'),
})).filter((e) => e && e.slug);

// Image references from existing image system (if present)
let manifest = null;
try { manifest = JSON.parse(readFileSync('public/images/manifest.json', 'utf8')); } catch { /* optional */ }

// ---------- Sources registry (5th source excluded by owner decision) ----------
const sources = {
  version: '1.0.0',
  updatedAt: now,
  sources: [
    {
      id: 'wsd',
      name: 'whiteout-survival-data (GitHub/npm)',
      url: 'https://github.com/chiefpansancolt/whiteout-survival-data',
      kind: 'json',
      access: 'npm package 0.12.0 pinned in devDependencies',
      robotsPolicy: 'n/a (package)',
      license: 'MIT for dataset; game artwork reference-only (see ATTRIBUTION.md)',
      lastChecked: now,
      status: 'ok',
    },
    {
      id: 'official-wiki',
      name: 'Whiteout Survival Wiki (official, Century Games)',
      url: 'https://www.whiteoutsurvival.wiki/',
      kind: 'html',
      access: 'public HTML; WP REST API returns 401 (not used)',
      robotsPolicy: 'robots.txt: Allow / (polite crawl, sitemap-driven, rate-limited)',
      license: 'facts only; all prose rewritten in MOVAX voice',
      lastChecked: now,
      status: 'ok',
    },
    {
      id: 'wsco',
      name: 'Whiteout Survival Community (WSCO)',
      url: 'https://www.whiteoutsurvival-community.com/',
      kind: 'html',
      access: 'public static HTML databases and guides',
      robotsPolicy: 'robots.txt: Allow / for all crawlers',
      license: 'facts only; all prose rewritten in MOVAX voice',
      lastChecked: now,
      status: 'ok',
    },
    {
      id: 'wostools',
      name: 'WoSTools',
      url: 'https://wostools.net/',
      kind: 'verification-only',
      access: 'spot verification + citation links ONLY; no bulk harvest',
      robotsPolicy: 'robots.txt: Content-Signal ai-train=no; bulk-scrape bots blocked (DMCA-sensitive)',
      license: 'reference/citation only',
      lastChecked: now,
      status: 'restricted',
    },
  ],
};

// ---------- Entities (schema covers all encyclopedia sections from day one) ----------
const SECTIONS = ['heroes', 'events', 'generations', 'pets', 'buildings', 'research', 'troops', 'chiefGear', 'chiefCharms', 'heroGear', 'experts', 'items', 'shops', 'formations'];

const entities = { heroes: [], events: [], generations: [], pets: [], buildings: [], research: [], troops: [], chiefGear: [], chiefCharms: [], heroGear: [], experts: [], items: [], shops: [], formations: [] };

for (const h of heroes) {
  const img = manifest?.heroes?.bySlug?.[h.slug];
  entities.heroes.push({
    uid: `hero:${h.slug}`,
    type: 'hero',
    slug: h.slug,
    name: { en: h.name, ar: h.nameAr, arStatus: 'existing-unverified' },
    attrs: { generation: h.generation, troopClass: h.troopClass, rarity: h.rarity },
    imageRefs: img ? { portrait: img.portrait?.image ?? null, shard: img.shard?.image ?? null } : {},
    provenance: { sourceId: 'movax-existing', status: 'needs-review' },
  });
}

for (const e of events) {
  const img = manifest?.events?.bySlug?.[e.slug];
  entities.events.push({
    uid: `event:${e.slug}`,
    type: 'event',
    slug: e.slug,
    name: { en: e.name, ar: e.nameAr, arStatus: 'existing-unverified' },
    attrs: {},
    imageRefs: img ? { image: img.image ?? null } : {},
    provenance: { sourceId: 'movax-existing', status: 'needs-review' },
  });
}

for (let n = 1; n <= 19; n++) {
  entities.generations.push({
    uid: `generation:${n}`,
    type: 'generation',
    slug: `gen-${n}`,
    name: { en: `Generation ${n}`, ar: `الجيل ${n}`, arStatus: 'official' },
    attrs: { number: n },
    imageRefs: {},
    provenance: { sourceId: 'movax-existing', status: 'needs-review' },
  });
}

const entitiesDoc = {
  schemaVersion: '1.0.0',
  generatedAt: now,
  seedSource: 'existing MOVAX GUIDE data (src/data/heroes.ts, src/data/events.ts) — read-only import',
  sections: SECTIONS.reduce((acc, s) => ({ ...acc, [s]: entities[s].length }), {}),
  entities,
};

// ---------- Arabic names bank (single source of truth) ----------
const namesEntries = [];
for (const h of entities.heroes) {
  namesEntries.push({ uid: h.uid, ar: h.name.ar, en: h.name.en, status: 'existing-unverified', sourceId: 'movax-existing', sourceUrl: null, updatedAt: now });
}
for (const e of entities.events) {
  namesEntries.push({ uid: e.uid, ar: e.name.ar, en: e.name.en, status: 'existing-unverified', sourceId: 'movax-existing', sourceUrl: null, updatedAt: now });
}
// Shared terminology (troops/rarities/battle types mirror src/constants.ts)
const TERMS = [
  { uid: 'term:troop-infantry', en: 'Infantry', ar: 'المشاة', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/' },
  { uid: 'term:troop-lancer', en: 'Lancer', ar: 'الرماح', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/', note: 'community term confirmed by owner; fixes constants.ts "رمح"' },
  { uid: 'term:troop-marksman', en: 'Marksman', ar: 'الرماة', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/' },
  { uid: 'term:rarity-rare', en: 'Rare', ar: 'نادر', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/hero' },
  { uid: 'term:rarity-epic', en: 'Epic', ar: 'ملحمي', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/hero', note: 'verified in official AR hero filters; fixes constants.ts duplicate "أسطورية"' },
  { uid: 'term:rarity-mythic', en: 'Mythic', ar: 'أسطورية مطلقة', status: 'needs-review', sourceId: 'movax-existing', sourceUrl: null, note: 'official AR term not yet verified; kept from existing data pending review' },
  { uid: 'term:battle-bear-leader', en: 'Bear Leader', ar: 'قائد صيد الدببة', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/event', note: 'derived from verified official AR event name "صيد الدببة"; fixes garbled constants.ts text' },
  { uid: 'term:battle-bear-join', en: 'Bear Joiner', ar: 'منضم لصيد الدببة', status: 'official', sourceId: 'official-wiki', sourceUrl: 'https://www.whiteoutsurvival.wiki/ar/event', note: 'derived from verified official AR event name "صيد الدببة"; fixes garbled constants.ts text' },
];
for (const t of TERMS) namesEntries.push({ ...t, updatedAt: now });

const namesDoc = { version: '1.0.0', updatedAt: now, note: 'Single source of truth for Arabic names. Statuses: official (verified vs official AR source) | existing-unverified (already used on site, pending verification) | needs-review | rejected. Never invent names.', entries: namesEntries };

// ---------- Facts seed (provenance per fact; facts only, no opinions/strategies) ----------
const facts = [];
for (const h of heroes) {
  const uid = `hero:${h.slug}`;
  for (const [key, value] of [['generation', h.generation], ['troopClass', h.troopClass], ['rarity', h.rarity]]) {
    if (value !== null && value !== undefined) {
      facts.push({ uid, key, value, sourceId: 'movax-existing', sourceUrl: null, retrievedAt: now, sourceUpdatedAt: null, confidence: 'low', status: 'needs-review' });
    }
  }
}
const factsDoc = { version: '1.0.0', updatedAt: now, note: 'Numeric/structural facts only. Opinions and strategies are stored separately (Phase 3) and never mixed with facts.', facts };

// ---------- Write ----------
const write = (name, doc) => writeFileSync(join(REG, name), JSON.stringify(doc, null, 2) + '\n');
write('entities.json', entitiesDoc);
write('names.ar.json', namesDoc);
write('facts.json', factsDoc);
write('sources.json', sources);

const changelogPath = join(REG, 'changelog.jsonl');
if (!existsSync(changelogPath)) {
  writeFileSync(changelogPath, JSON.stringify({ ts: now, action: 'registry-seeded', detail: `Seeded from existing project data: ${heroes.length} heroes, ${events.length} events, 19 generations; names bank ${namesEntries.length} entries; facts ${facts.length}` }) + '\n');
}
const queueDecisions = join(REG, 'queue', 'decisions.json');
if (!existsSync(queueDecisions)) writeFileSync(queueDecisions, JSON.stringify({ version: '1.0.0', updatedAt: now, decisions: [] }, null, 2) + '\n');
const failuresPath = join(REG, 'queue', 'failures.json');
if (!existsSync(failuresPath)) writeFileSync(failuresPath, JSON.stringify({ version: '1.0.0', updatedAt: now, failures: [] }, null, 2) + '\n');

console.log(`Seeded registry: heroes=${entities.heroes.length} events=${entities.events.length} generations=${entities.generations.length}`);
console.log(`Names bank entries: ${namesEntries.length}; facts: ${facts.length}`);
console.log(`Empty-but-supported sections: ${SECTIONS.filter((s) => entities[s].length === 0).join(', ')}`);
