// Generates src/data/sections.ts from the pinned wsd dataset (compact summaries).
// Run: node scripts/generate-site-sections.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const BASE = 'node_modules/whiteout-survival-data/data/';
const load = (rel) => JSON.parse(readFileSync(BASE + rel, 'utf8'));
// Verified Arabic names from the registry names bank (official-wiki paired).
const namesBank = new Map();
try {
  const nb = JSON.parse(readFileSync('data/registry/names.ar.json', 'utf8'));
  for (const e of nb.entries) if (e.ar && (e.status === 'verified' || e.status === 'official')) namesBank.set(e.uid, e.ar);
} catch { /* bank optional */ }
const arName = (uid) => namesBank.get(uid) ?? null;
const LIB_TO_SITE = {
  'bear-hunt': 'bear-trap', 'fishing-tournament': 'fishing-event', 'flame-and-fang': 'flame-and-fangs',
  'hall-of-chief': 'hall-of-chiefs', 'mia-fortune': 'mias-fortune', 'svs-state-of-power': 'state-of-power',
  'tundra-trading-station-guide': 'tundra-trading-station', 'tundra-album-2': 'tundra-album',
  'heros-mission': 'heroes-mission', 'dreamscape-memory': 'dream-memory',
};

const eventLib = {};
for (const f of readdirSync(BASE + 'events').filter((x) => x.endsWith('.json'))) {
  const ev = JSON.parse(readFileSync(BASE + 'events/' + f, 'utf8'));
  const slug = LIB_TO_SITE[ev.id] ?? ev.id;
  eventLib[slug] = {
    arName: arName(`event:${slug}`),
    category: ev.category ?? null,
    schedule: ev.schedule ? JSON.stringify(ev.schedule) : null,
    descriptionEn: ev.description ?? null,
  };
}

const pets = load('chief/pets.json').map((p) => ({
  id: p.id, name: p.name, arName: arName(`pet:${p.id}`), rarity: p.rarity ?? null, maxLevel: p.maxLevel ?? null,
  skillName: p.skill?.name ?? null,
  skillDesc: p.skill?.description ?? null,
  unlock: p.unlockRequirement ?? null,
}));

const troops = load('chief/troops.json').map((t) => ({
  id: t.id, name: t.name, arName: arName(`troop:${t.id}`),
  tiers: (t.tiers ?? []).map((x) => ({
    tier: x.tier, power: x.power ?? null, unlockCampLevel: x.unlockCampLevel ?? null,
    trainingTimeSeconds: x.trainingTimeSeconds ?? null,
    cost: (x.cost ?? []).map((c) => ({ itemId: c.itemId, amount: c.amount })),
  })),
}));

const buildings = load('chief/buildings.json').map((b) => ({
  id: b.id, name: b.name, arName: arName(`building:${b.id}`), category: b.category ?? null,
  maxLevelLabel: b.maxLevelLabel ?? null,
  levelsCount: Array.isArray(b.levels) ? b.levels.length : null,
  description: (b.description ?? '').slice(0, 220) || null,
}));

const researchRaw = load('chief/research.json');
const research = (Array.isArray(researchRaw) ? researchRaw : Object.values(researchRaw)).map((r) => ({
  id: r.id, name: r.name, arName: arName(`research:${r.id}`), category: r.category ?? null, queue: r.queue ?? null, tier: r.tier ?? null,
  levelsCount: Array.isArray(r.levels) ? r.levels.length : null,
}));

const expertsRaw = load('chief/experts.json');
const experts = (Array.isArray(expertsRaw) ? expertsRaw : Object.values(expertsRaw)).map((x) => ({
  id: x.id, name: x.name, arName: arName(`expert:${x.id}`), title: x.title ?? null, specialty: x.specialty ?? null,
  generation: x.generation ?? null,
  skillNames: (x.skills ?? []).map((s) => s.name ?? s).filter(Boolean).slice(0, 8),
}));

const chiefGearSlots = load('chief/gear-slots.json').map((g) => ({
  id: g.id, name: g.name, troopType: g.troopType ?? null, rarities: Object.keys(g.images ?? {}),
}));
const charmSlots = load('chief/charm-slots.json').map((c) => ({
  id: c.id, name: c.name, troopType: c.troopType ?? null,
  slotsCount: Array.isArray(c.images) ? c.images.length : null,
}));
const heroGearSlots = load('chief/hero-gear-slots.json').map((g) => ({
  id: g.id, name: g.name, variants: Object.keys(g.images ?? {}),
}));

const items = load('chief/items.json').map((it) => ({
  id: it.id, name: it.name, arName: arName(`item:${it.id}`), category: it.category ?? null,
  description: (it.description ?? '').slice(0, 160) || null,
  sourcesCount: Array.isArray(it.sources) ? it.sources.length : null,
}));

const out = `// GENERATED from whiteout-survival-data@0.12.0 (MIT dataset) by scripts/generate-site-sections.mjs
// English names/descriptions as in source. Arabic names pending verification (names bank).
export const EVENT_LIB: Record<string, { arName: string | null; category: string | null; schedule: string | null; descriptionEn: string | null }> = ${JSON.stringify(eventLib, null, 1)};
export const PETS_LIB = ${JSON.stringify(pets, null, 1)} as const;
export const TROOPS_LIB = ${JSON.stringify(troops, null, 1)} as const;
export const BUILDINGS_LIB = ${JSON.stringify(buildings, null, 1)} as const;
export const RESEARCH_LIB = ${JSON.stringify(research, null, 1)} as const;
export const EXPERTS_LIB = ${JSON.stringify(experts, null, 1)} as const;
export const CHIEF_GEAR_SLOTS = ${JSON.stringify(chiefGearSlots, null, 1)} as const;
export const CHARM_SLOTS = ${JSON.stringify(charmSlots, null, 1)} as const;
export const HERO_GEAR_SLOTS = ${JSON.stringify(heroGearSlots, null, 1)} as const;
export const ITEMS_LIB = ${JSON.stringify(items, null, 1)} as const;
`;
writeFileSync('src/data/sections.ts', out);
console.log(`sections.ts written: events=${Object.keys(eventLib).length} pets=${pets.length} troops=${troops.length} buildings=${buildings.length} research=${research.length} experts=${experts.length} items=${items.length}`);
