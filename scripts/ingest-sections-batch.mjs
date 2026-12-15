// Phase 2 batch 2 — Sections ingestion from pinned wsd (0.12.0).
// Events(55 site-matched), Pets, Troops, Buildings, Research, Experts,
// Chief Gear/Charms, Hero Gear, Items. All facts single-source => needs-review.
// Compact summaries only (no multi-MB dumps into facts.json). Idempotent.
import { existsSync, mkdirSync, copyFileSync, appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, writeJson } from './collectors/_shared.mjs';

const now = new Date().toISOString();
const BASE = 'node_modules/whiteout-survival-data/data/';
const SRC = 'wsd';
const urlFor = (rel) => `https://github.com/chiefpansancolt/whiteout-survival-data/blob/main/data/${rel}`;

// ---------- Backup ----------
const stamp = now.replace(/[:.]/g, '-');
const backupDir = join(REG, 'backups', `phase2-sections-${stamp}`);
mkdirSync(backupDir, { recursive: true });
for (const f of ['entities.json', 'names.ar.json', 'facts.json', 'sources.json', 'changelog.jsonl']) {
  const src = join(REG, f);
  if (existsSync(src)) copyFileSync(src, join(backupDir, f));
}
console.log(`Backup: ${backupDir}`);

const entitiesDoc = readJson(join(REG, 'entities.json'));
const namesDoc = readJson(join(REG, 'names.ar.json'));
const factsDoc = readJson(join(REG, 'facts.json'));
const E = entitiesDoc.entities;
for (const k of ['pets', 'buildings', 'research', 'troops', 'chiefGear', 'chiefCharms', 'heroGear', 'experts', 'items', 'shops', 'formations']) {
  if (!Array.isArray(E[k])) E[k] = [];
}
const entIdx = new Map();
for (const list of Object.values(E)) for (const e of list) entIdx.set(e.uid, e);
const nameIdx = new Map(namesDoc.entries.map((n) => [n.uid, n]));
const factIdx = new Map(factsDoc.facts.map((f) => [`${f.uid}|${f.key}`, f]));

let entAdded = 0, factAdded = 0, factUpdated = 0;
const imgExists = (p) => {
  if (!p) return null;
  if (existsSync(join('public', p))) return p;
  const webp = p.replace(/\.(png|jpe?g)$/i, '.webp');
  return existsSync(join('public', webp)) ? webp : null;
};
function ensureEntity(section, type, uidPrefix, slug, enName, attrs, image) {
  const uid = `${uidPrefix}:${slug}`;
  let ent = entIdx.get(uid);
  if (!ent) {
    ent = {
      uid, type, slug,
      name: { en: enName, ar: null, arStatus: 'needs-review' },
      attrs: attrs ?? {},
      imageRefs: { portrait: imgExists(image) },
      provenance: { sourceId: SRC, status: 'needs-review' },
    };
    E[section].push(ent);
    entIdx.set(uid, ent);
    entAdded++;
    if (!nameIdx.has(uid)) {
      const ne = { uid, ar: null, en: enName, status: 'needs-review', sourceId: SRC, sourceUrl: null, updatedAt: now };
      namesDoc.entries.push(ne);
      nameIdx.set(uid, ne);
    }
  }
  return ent;
}
function upsertFact(uid, key, value, sourceUrl) {
  const k = `${uid}|${key}`;
  const entry = {
    uid, key, value, sourceId: SRC, sourceUrl,
    retrievedAt: now, sourceUpdatedAt: null, confidence: 'high', status: 'needs-review',
  };
  const ex = factIdx.get(k);
  if (ex) { Object.assign(ex, entry); factUpdated++; }
  else { factsDoc.facts.push(entry); factIdx.set(k, entry); factAdded++; }
}
const load = (rel) => JSON.parse(readFileSync(BASE + rel, 'utf8'));
const summary = {};

// ---------- Events (lib -> site slug map, same as manifest links) ----------
const LIB_TO_SITE = {
  'bear-hunt': 'bear-trap', 'fishing-tournament': 'fishing-event', 'flame-and-fang': 'flame-and-fangs',
  'hall-of-chief': 'hall-of-chiefs', 'mia-fortune': 'mias-fortune', 'svs-state-of-power': 'state-of-power',
  'tundra-trading-station-guide': 'tundra-trading-station', 'tundra-album-2': 'tundra-album',
  'heros-mission': 'heroes-mission', 'dreamscape-memory': 'dream-memory',
};
const evBySlug = new Map(E.events.map((e) => [e.slug, e]));
let evMatched = 0; const evUnmatched = [];
for (const file of readdirSync(BASE + 'events').filter((f) => f.endsWith('.json'))) {
  const ev = JSON.parse(readFileSync(BASE + 'events/' + file, 'utf8'));
  const siteSlug = LIB_TO_SITE[ev.id] ?? ev.id;
  const ent = evBySlug.get(siteSlug);
  if (!ent) { evUnmatched.push(ev.id); continue; }
  evMatched++;
  const url = urlFor('events/' + file);
  if (ev.category) upsertFact(ent.uid, 'category', ev.category, url);
  if (ev.schedule) upsertFact(ent.uid, 'schedule', ev.schedule, url);
  if (ev.description) upsertFact(ent.uid, 'descriptionEn', ev.description, url);
  const rewardNames = (ev.personalRankings?.[0]?.rankings?.[0]?.rewards ?? []).map((r) => r.name).filter(Boolean).slice(0, 8);
  if (rewardNames.length) upsertFact(ent.uid, 'topRewardsEn', rewardNames, url);
  if (!ent.imageRefs?.portrait) { const im = imgExists(ev.img); if (im) ent.imageRefs.portrait = im; }
}
summary.events = `matched=${evMatched} unmatchedLib=${evUnmatched.join(',') || 'none'}`;

// ---------- Pets ----------
{
  const pets = load('chief/pets.json');
  for (const p of pets) {
    const ent = ensureEntity('pets', 'pet', 'pet', p.id, p.name, { rarity: p.rarity, maxLevel: p.maxLevel }, p.img);
    const url = urlFor('chief/pets.json');
    upsertFact(ent.uid, 'rarity', p.rarity, url);
    upsertFact(ent.uid, 'maxLevel', p.maxLevel, url);
    if (p.unlockRequirement) upsertFact(ent.uid, 'unlockRequirement', p.unlockRequirement, url);
    if (p.skill) upsertFact(ent.uid, 'skill', { name: p.skill.name, description: p.skill.description ?? null, values: p.skill.values ?? null }, url);
    if (p.levels) upsertFact(ent.uid, 'levelsCount', p.levels.length, url);
  }
  summary.pets = pets.length;
}

// ---------- Troops ----------
{
  const troops = load('chief/troops.json');
  for (const t of troops) {
    const ent = ensureEntity('troops', 'troop', 'troop', t.id, t.name, { tiersCount: t.tiers?.length ?? 0 }, null);
    const url = urlFor('chief/troops.json');
    const tiers = (t.tiers ?? []).map((x) => ({
      tier: x.tier, power: x.power ?? null, unlockCampLevel: x.unlockCampLevel ?? null,
      trainingTimeSeconds: x.trainingTimeSeconds ?? null,
      cost: (x.cost ?? []).map((c) => ({ itemId: c.itemId, amount: c.amount })),
    }));
    upsertFact(ent.uid, 'tiers', tiers, url);
  }
  summary.troops = troops.length;
}

// ---------- Buildings ----------
{
  const buildings = load('chief/buildings.json');
  for (const b of buildings) {
    const ent = ensureEntity('buildings', 'building', 'building', b.id, b.name, { category: b.category }, b.img);
    const url = urlFor('chief/buildings.json');
    upsertFact(ent.uid, 'category', b.category, url);
    if (b.maxLevelLabel) upsertFact(ent.uid, 'maxLevelLabel', b.maxLevelLabel, url);
    if (b.levels) upsertFact(ent.uid, 'levelsCount', b.levels.length, url);
    if (b.description) upsertFact(ent.uid, 'descriptionEn', b.description, url);
  }
  summary.buildings = buildings.length;
}

// ---------- Research ----------
{
  const research = load('chief/research.json');
  const arr = Array.isArray(research) ? research : Object.values(research);
  for (const r of arr) {
    const ent = ensureEntity('research', 'research', 'research', r.id, r.name, { category: r.category, tier: r.tier }, r.img);
    const url = urlFor('chief/research.json');
    upsertFact(ent.uid, 'summary', {
      category: r.category ?? null, queue: r.queue ?? null, tier: r.tier ?? null,
      levelsCount: Array.isArray(r.levels) ? r.levels.length : null,
    }, url);
  }
  summary.research = arr.length;
}

// ---------- Experts ----------
{
  const experts = load('chief/experts.json');
  const arr = Array.isArray(experts) ? experts : Object.values(experts);
  for (const x of arr) {
    const ent = ensureEntity('experts', 'expert', 'expert', x.id, x.name, { title: x.title, generation: x.generation }, x.img);
    const url = urlFor('chief/experts.json');
    upsertFact(ent.uid, 'summary', {
      title: x.title ?? null, specialty: x.specialty ?? null, generation: x.generation ?? null,
      skillNames: (x.skills ?? []).map((s) => s.name ?? s).filter(Boolean).slice(0, 8),
    }, url);
  }
  summary.experts = arr.length;
}

// ---------- Chief gear / charms / hero gear slots ----------
{
  const gear = load('chief/gear-slots.json');
  const arr = Array.isArray(gear) ? gear : Object.values(gear);
  for (const g of arr) {
    const ent = ensureEntity('chiefGear', 'chiefGear', 'chief-gear', g.id, g.name, { troopType: g.troopType }, g.images?.Mythic ?? g.images?.Legendary);
    upsertFact(ent.uid, 'rarities', Object.keys(g.images ?? {}), urlFor('chief/gear-slots.json'));
  }
  summary.chiefGear = arr.length;
}
{
  const charms = load('chief/charm-slots.json');
  const arr = Array.isArray(charms) ? charms : Object.values(charms);
  for (const c of arr) {
    const ent = ensureEntity('chiefCharms', 'chiefCharm', 'chief-charm', c.id, c.name, { troopType: c.troopType }, c.images?.[0]);
    upsertFact(ent.uid, 'slotsCount', Array.isArray(c.images) ? c.images.length : null, urlFor('chief/charm-slots.json'));
  }
  summary.chiefCharms = arr.length;
}
{
  const hg = load('chief/hero-gear-slots.json');
  const arr = Array.isArray(hg) ? hg : Object.values(hg);
  for (const g of arr) {
    const ent = ensureEntity('heroGear', 'heroGear', 'hero-gear', g.id, g.name, {}, g.images?.infantry);
    upsertFact(ent.uid, 'troopVariants', Object.keys(g.images ?? {}), urlFor('chief/hero-gear-slots.json'));
  }
  summary.heroGear = arr.length;
}

// ---------- Items / resources ----------
{
  const items = load('chief/items.json');
  const arr = Array.isArray(items) ? items : Object.values(items);
  for (const it of arr) {
    const ent = ensureEntity('items', 'item', 'item', it.id, it.name, { category: it.category }, it.img);
    upsertFact(ent.uid, 'summary', {
      category: it.category ?? null,
      description: it.description ?? null,
      sourcesCount: Array.isArray(it.sources) ? it.sources.length : null,
    }, urlFor('chief/items.json'));
  }
  summary.items = arr.length;
}

// ---------- Persist ----------
entitiesDoc.generatedAt = now;
namesDoc.updatedAt = now;
factsDoc.updatedAt = now;
writeJson(join(REG, 'entities.json'), entitiesDoc);
writeJson(join(REG, 'names.ar.json'), namesDoc);
writeJson(join(REG, 'facts.json'), factsDoc);
const entry = {
  ts: now, action: 'phase2-batch-sections',
  detail: `entitiesAdded=${entAdded} factsAdded=${factAdded} factsUpdated=${factUpdated} ${JSON.stringify(summary)}`,
  sourceId: SRC,
};
appendFileSync(join(REG, 'changelog.jsonl'), JSON.stringify(entry) + '\n');
console.log(entry.detail);
console.log(`Rollback: copy ${backupDir} back over data/registry`);
