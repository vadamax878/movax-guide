// Phase 2 batch 1 — Heroes & Generations ingestion.
// Sources: wsd (whiteout-survival-data@0.12.0, pinned) cross-checked against
// existing MOVAX site data (movax-existing). Single-source facts stay
// 'needs-review'; two-source agreements become 'confirmed'. Never invents data.
import { existsSync, mkdirSync, copyFileSync, appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, writeJson } from './collectors/_shared.mjs';

const now = new Date().toISOString();
const WSD_URL = 'https://github.com/chiefpansancolt/whiteout-survival-data/blob/main/data/chief/heroes.json';
const TS_URL = 'https://github.com/chiefpansancolt/whiteout-survival-data/blob/main/data/server-timeline.json';

// ---------- Backup first ----------
const stamp = now.replace(/[:.]/g, '-');
const backupDir = join(REG, 'backups', `phase2-heroes-${stamp}`);
mkdirSync(backupDir, { recursive: true });
for (const f of ['entities.json', 'names.ar.json', 'facts.json', 'sources.json', 'changelog.jsonl']) {
  const src = join(REG, f);
  if (existsSync(src)) copyFileSync(src, join(backupDir, f));
}
console.log(`Backup: ${backupDir}`);

const entitiesDoc = readJson(join(REG, 'entities.json'));
const factsDoc = readJson(join(REG, 'facts.json'));
const sourcesDoc = readJson(join(REG, 'sources.json'));

// Register internal source if absent (site data already references it).
if (!sourcesDoc.sources.some((s) => s.id === 'movax-existing')) {
  sourcesDoc.sources.push({
    id: 'movax-existing', name: 'MOVAX GUIDE existing site data (src/data)',
    url: 'https://github.com/vadamax878/movax-guide',
    kind: 'internal-seed', robotsPolicy: 'n/a (own repository)',
    lastChecked: now, status: 'ok',
  });
}

const heroes = [...entitiesDoc.entities.heroes];
const heroBySlug = new Map(heroes.map((h) => [h.slug, h]));
const lib = JSON.parse(readFileSync('node_modules/whiteout-survival-data/data/chief/heroes.json', 'utf8'));
const timeline = JSON.parse(readFileSync('node_modules/whiteout-survival-data/data/server-timeline.json', 'utf8'));

const RARITY = { Rare: 'rare', Epic: 'epic', Legendary: 'mythic' };
const TROOP = { Infantry: 'infantry', Lancer: 'lancer', Marksman: 'marksman' };

const factIdx = new Map(factsDoc.facts.map((f) => [`${f.uid}|${f.key}`, f]));
let added = 0, upgraded = 0, confirmed = 0, needsReview = 0, conflicts = 0;

function upsert(uid, key, value, { sourceId, sourceUrl, confidence, status, agreeingSourceId }) {
  const k = `${uid}|${key}`;
  const entry = {
    uid, key, value, sourceId, sourceUrl,
    retrievedAt: now, sourceUpdatedAt: null, confidence, status,
    ...(agreeingSourceId ? { agreeingSourceId } : {}),
  };
  const existing = factIdx.get(k);
  let finalStatus = status;
  if (existing && existing.status === 'confirmed' && status !== 'confirmed' &&
      JSON.stringify(existing.value) !== JSON.stringify(value)) {
    finalStatus = 'conflicting';
    entry.status = 'conflicting';
    entry.value = existing.value; // keep confirmed value, flag conflict
    conflicts++;
  }
  if (existing) {
    Object.assign(existing, entry);
    upgraded++;
  } else {
    factsDoc.facts.push(entry);
    factIdx.set(k, entry);
    added++;
  }
  if (finalStatus === 'confirmed') confirmed++;
  else if (finalStatus === 'conflicting') { /* counted above */ }
  else needsReview++;
}

const missingLib = [];
const genOf = new Map(); // slug -> generation (lib)

for (const lh of lib) {
  const ent = heroBySlug.get(lh.id);
  if (!ent) { missingLib.push(lh.id); continue; }
  const uid = ent.uid;
  const gen = lh.generation === 0 ? 1 : lh.generation;
  genOf.set(lh.id, gen);
  const rarity = RARITY[lh.rarity] ?? lh.rarity;
  const troop = TROOP[lh.class] ?? lh.class;

  // Cross-checked structural attrs: confirmed only when wsd agrees with site data.
  const cross = (key, libValue) => {
    const siteValue = ent.attrs?.[key];
    const agree = JSON.stringify(siteValue) === JSON.stringify(libValue);
    upsert(uid, key, libValue, {
      sourceId: 'wsd', sourceUrl: WSD_URL, confidence: 'high',
      status: agree ? 'confirmed' : 'conflicting',
      agreeingSourceId: agree ? 'movax-existing' : undefined,
    });
    if (!agree) conflicts++;
  };
  cross('generation', gen);
  cross('rarity', rarity);
  cross('troopClass', troop);

  // Single-source wsd facts -> needs-review (never confirmed from one source).
  if (lh.subClass) upsert(uid, 'subClass', lh.subClass, { sourceId: 'wsd', sourceUrl: WSD_URL, confidence: 'high', status: 'needs-review' });
  if (lh.powerAtStarZero != null) upsert(uid, 'powerAtStarZero', lh.powerAtStarZero, { sourceId: 'wsd', sourceUrl: WSD_URL, confidence: 'high', status: 'needs-review' });
  if (lh.stats?.exploration) upsert(uid, 'statsExploration', lh.stats.exploration, { sourceId: 'wsd', sourceUrl: WSD_URL, confidence: 'high', status: 'needs-review' });

  const pack = (branch) => (lh.skills?.[branch] ?? []).map((s) => ({
    name: s.name,
    description: s.description ?? null,
    levels: Array.isArray(s.levels) ? s.levels.length : null,
  }));
  const skills = { exploration: pack('exploration'), expedition: pack('expedition') };
  if ((lh.skills?.talent ?? []).length) skills.talent = pack('talent');
  upsert(uid, 'skills', skills, { sourceId: 'wsd', sourceUrl: WSD_URL, confidence: 'high', status: 'needs-review' });
}

// Heroes present on site but absent from the pinned library (Gen18-19 overlap etc.)
const siteMissingLib = heroes.filter((h) => !genOf.has(h.slug)).map((h) => h.slug);

// ---------- Generations ----------
const gens = entitiesDoc.entities.generations ?? [];
// Timeline: first day each hero appears (wsd) -> generation unlock context.
const heroDay = new Map();
for (const t of timeline) for (const id of t.heroIds ?? []) if (!heroDay.has(id)) heroDay.set(id, t.day);

for (const g of gens) {
  const uid = g.uid;
  const n = g.attrs?.number;
  const members = heroes.filter((h) => h.attrs?.generation === n).map((h) => h.slug);
  upsert(uid, 'heroCount', members.length, { sourceId: 'movax-existing', sourceUrl: null, confidence: 'medium', status: 'needs-review' });
  upsert(uid, 'heroSlugs', members, { sourceId: 'movax-existing', sourceUrl: null, confidence: 'medium', status: 'needs-review' });
  const days = members.map((s) => heroDay.get(s)).filter((d) => d != null);
  if (days.length) {
    upsert(uid, 'firstHeroDay', Math.min(...days), { sourceId: 'wsd', sourceUrl: TS_URL, confidence: 'high', status: 'needs-review' });
  }
}

// ---------- Persist ----------
factsDoc.updatedAt = now;
sourcesDoc.updatedAt = now;
writeJson(join(REG, 'facts.json'), factsDoc);
writeJson(join(REG, 'sources.json'), sourcesDoc);

const entry = {
  ts: now, action: 'phase2-batch-heroes-generations',
  detail: `libHeroes=${lib.length} siteHeroes=${heroes.length} added=${added} updated=${upgraded} confirmed=${confirmed} needsReview=${needsReview} conflicts=${conflicts} siteMissingLib=${siteMissingLib.join(',')}`,
  sourceId: 'wsd',
};
appendFileSync(join(REG, 'changelog.jsonl'), JSON.stringify(entry) + '\n');

console.log(`Heroes ingested: ${genOf.size}/${heroes.length} | site heroes absent from lib: ${siteMissingLib.join(', ') || 'none'}`);
console.log(`Facts: added=${added} updated=${upgraded} confirmed=${confirmed} needsReview=${needsReview} conflicts=${conflicts}`);
console.log(`Generations: ${gens.length} entities enriched (heroCount/heroSlugs/firstHeroDay).`);
console.log(`Rollback: copy ${backupDir} back over data/registry`);
