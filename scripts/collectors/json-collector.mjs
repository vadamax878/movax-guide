import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, logFailure, touchSource, alreadyQueued, writeCandidates } from './_shared.mjs';

const SOURCE_ID = 'wsd';
const LIB = 'node_modules/whiteout-survival-data';
const now = new Date().toISOString();

try {
  if (!existsSync(join(LIB, 'data/chief/heroes.json'))) throw new Error('whiteout-survival-data package not installed (run npm install)');

  const pkg = readJson(join(LIB, 'package.json'), {});
  const pkgVersion = pkg.version ?? 'unknown';

  const entitiesDoc = readJson(join(REG, 'entities.json'));
  const factsDoc = readJson(join(REG, 'facts.json'));
  if (!entitiesDoc || !factsDoc) throw new Error('registry not seeded (run npm run seed:registry)');

  const heroBySlug = new Map(entitiesDoc.entities.heroes.map((h) => [h.slug, h]));
  const eventBySlug = new Map(entitiesDoc.entities.events.map((e) => [e.slug, e]));
  const factValue = (uid, key) => factsDoc.facts.find((f) => f.uid === uid && f.key === key)?.value ?? null;
  const hasFact = (uid, key) => factsDoc.facts.some((f) => f.uid === uid && f.key === key);

  const candidates = [];
  let agreed = 0;

  const push = (c) => {
    if (alreadyQueued(c.kind, c.uid, c.key, c.newValue)) return;
    candidates.push(c);
  };

  const prov = (relPath) => ({
    sourceId: SOURCE_ID,
    sourceUrl: `https://github.com/chiefpansancolt/whiteout-survival-data/blob/main/data/${relPath}`,
    packageVersion: pkgVersion,
    retrievedAt: now,
    confidence: 'high',
    status: 'needs-review',
  });

  // ---- Heroes ----
  const libHeroes = readJson(join(LIB, 'data/chief/heroes.json'), []);
  const MAP_RARITY = { Rare: 'rare', Epic: 'epic', Legendary: 'mythic' };
  const MAP_CLASS = { Infantry: 'infantry', Lancer: 'lancer', Marksman: 'marksman' };
  const MAP_GEN = (g) => (g === 0 ? 1 : g); // library gen 0 = starter roster (project Gen 1); season gens align 1:1

  for (const lh of libHeroes) {
    const ent = heroBySlug.get(lh.id);
    if (!ent) {
      push({ kind: 'new-entity', uid: `hero:${lh.id}`, key: 'entity', oldValue: null, newValue: { slug: lh.id, name: lh.name }, ...prov('chief/heroes.json') });
      continue;
    }
    const uid = ent.uid;
    const checks = [
      ['generation', MAP_GEN(lh.generation), lh.generation],
      ['rarity', MAP_RARITY[lh.rarity] ?? null, lh.rarity],
      ['troopClass', MAP_CLASS[lh.class] ?? null, lh.class],
    ];
    for (const [key, mapped, raw] of checks) {
      if (mapped === null || mapped === undefined) continue;
      const old = factValue(uid, key) ?? ent.attrs?.[key] ?? null;
      if (old === mapped) { agreed++; continue; }
      push({ kind: hasFact(uid, key) ? 'fact-update' : 'fact-new', uid, key, oldValue: old, newValue: mapped, libraryRawValue: raw, ...prov('chief/heroes.json') });
    }
    const skillNames = [...new Set([...(lh.skills?.exploration ?? []), ...(lh.skills?.expedition ?? [])].map((s) => s.name).filter(Boolean))];
    if (skillNames.length && !hasFact(uid, 'skillNames.en')) {
      push({ kind: 'fact-new', uid, key: 'skillNames.en', oldValue: null, newValue: skillNames, ...prov('chief/heroes.json') });
    }
  }

  // ---- Events ----
  const RENAMES = {
    'bear-trap': 'bear-hunt', 'fishing-event': 'fishing-tournament', 'flame-and-fangs': 'flame-and-fang',
    'hall-of-chiefs': 'hall-of-chief', 'mias-fortune': 'mia-fortune', 'state-of-power': 'svs-state-of-power',
    'tundra-trading-station': 'tundra-trading-station-guide', 'tundra-album': 'tundra-album-2',
    'heroes-mission': 'heros-mission', 'dream-memory': 'dreamscape-memory',
  };
  const slugByLibId = new Map([...eventBySlug.keys()].map((s) => [RENAMES[s] ?? s, s]));

  for (const f of readdirSync(join(LIB, 'data/events'))) {
    if (!f.endsWith('.json')) continue;
    const le = readJson(join(LIB, 'data/events', f));
    if (!le?.id) continue;
    const slug = slugByLibId.get(le.id);
    if (!slug) continue; // library-only events: Phase 2+
    const uid = `event:${slug}`;
    for (const [key, val] of [['category', le.category ?? null], ['frequency', le.frequency ?? null]]) {
      if (!val || hasFact(uid, key)) continue;
      push({ kind: 'fact-new', uid, key, oldValue: null, newValue: val, ...prov(`events/${f}`) });
    }
  }

  let outPath = null;
  if (candidates.length) outPath = writeCandidates(SOURCE_ID, candidates);
  touchSource(SOURCE_ID, 'ok');

  console.log(`[json-collector] package v${pkgVersion}`);
  console.log(`[json-collector] agreed facts: ${agreed}`);
  console.log(`[json-collector] new candidates: ${candidates.length} -> ${outPath ?? '(none written)'}`);
  const byKind = {};
  for (const c of candidates) byKind[c.kind] = (byKind[c.kind] ?? 0) + 1;
  console.log('[json-collector] by kind:', JSON.stringify(byKind));
} catch (err) {
  logFailure(SOURCE_ID, `json-collector failed: ${err.message}`);
  touchSource(SOURCE_ID, 'error');
  console.error(`[json-collector] FAILED: ${err.message} (logged to queue/failures.json; registry untouched)`);
  process.exit(1);
}
