// Generates src/data/calculatorData2.ts (phase 2 systems) from the pinned wsd
// dataset (MIT). Only calculator-relevant fields are kept.
// Run: node scripts/generate-calculator-data2.mjs
// See docs/calculator-phase2-data-audit.md for semantics and known gaps
// (exclusive-weapon costs absent upstream; pet skill costs absent; expert
// advancement consumable unnamed; hero shard specific/universal split absent).
import { readFileSync, writeFileSync } from 'node:fs';

const BASE = 'node_modules/whiteout-survival-data/data/';
const load = (rel) => JSON.parse(readFileSync(BASE + rel, 'utf8'));

const namesBank = new Map();
try {
  const nb = JSON.parse(readFileSync('data/registry/names.ar.json', 'utf8'));
  for (const e of nb.entries) if (e.ar && (e.status === 'verified' || e.status === 'official')) namesBank.set(e.uid, e.ar);
} catch { /* bank optional */ }
const arName = (uid) => namesBank.get(uid) ?? null;

const costOf = (arr) => (arr ?? []).map((c) => ({ itemId: c.itemId, amount: c.count ?? c.amount ?? 0 }));

// --- chief gear (one global ordered ladder; slots share step costs) ---
const chiefGearSlots = load('chief/gear-slots.json').map((s) => ({ id: s.id, name: s.name, troopType: s.troopType }));
const chiefGearSteps = load('chief/gear-levels.json')
  .slice().sort((a, b) => a.order - b.order)
  .map((g) => ({
    id: g.id, name: g.name, tier: g.tier, tierId: g.tierId, stars: g.stars, stage: g.stage,
    cost: costOf(g.materials), powerTotal: g.powerTotal ?? 0, statTotal: g.statTotalPercent ?? 0,
  }));

// --- charms ---
const charmSlots = load('chief/charm-slots.json').map((s) => ({ id: s.id, name: s.name, troopType: s.troopType }));
const charmSteps = load('chief/charm-levels.json')
  .slice().sort((a, b) => a.order - b.order)
  .map((c) => ({
    id: c.id, name: c.name, level: c.level, stage: c.stage,
    cost: costOf(c.materials), powerTotal: c.powerTotal ?? 0, statTotal: c.statTotalPercent ?? 0,
  }));

// --- hero gear tracks (independent system; costs per track step) ---
const hgEnhancement = load('chief/hero-gear-enhancement.json')
  .slice().sort((a, b) => a.level - b.level)
  .map((x) => ({ level: x.level, cost: costOf(x.cost), power: x.power ?? 0 }));
const hgEmpowerment = load('chief/hero-gear-empowerment.json')
  .slice().sort((a, b) => a.level - b.level)
  .map((x) => ({ level: x.level, cost: costOf(x.cost), power: x.power ?? 0 }));
const hgMastery = load('chief/hero-gear-mastery-forging.json')
  .slice()
  .map((x) => ({ level: x.level, stage: x.stage ?? 0, cost: costOf(x.cost), statsUp: x.statsUpPercent ?? 0 }));
const heroGearSlots = load('chief/hero-gear-slots.json').map((s) => ({ id: s.id, name: s.name }));
const heroGearPieces = load('chief/hero-gear-stats.json').map((p) => ({
  id: p.id, slot: p.slot, troopType: p.troopType, combatStat: p.combatStat, percentStat: p.percentStat,
  levels: (p.levels ?? []).map((l) => ({ level: l.level, combat: l.combatStat ?? 0, health: l.health ?? 0, percent: l.percentStat ?? 0 })),
}));

// --- pets (refinedValue excluded on purpose; skill has no costs upstream) ---
const pets = load('chief/pets.json').map((p) => ({
  id: p.id,
  name: p.name,
  arName: arName(`pet:${p.id}`),
  rarity: p.rarity ?? null,
  maxLevel: p.maxLevel ?? (p.levels?.length ?? 0),
  skillName: p.skill?.name ?? null,
  skillValues: p.skill?.values ?? [],
  levels: (p.levels ?? []).map((l) => ({
    level: l.level,
    food: l.petFoodCost ?? 0,
    cost: costOf(l.advancementMaterials),
    power: l.troopsPower?.value ?? 0,
    attack: l.troopAttack?.value ?? 0,
    defense: l.troopDefense?.value ?? 0,
  })),
}));

// --- experts (affinity steps; advancement consumable unnamed upstream) ---
const experts = load('chief/experts.json').map((e) => ({
  id: e.id,
  name: e.name,
  arName: arName(`expert:${e.id}`),
  generation: e.generation ?? null,
  bonusStat: e.baseBonuses?.[0]?.stat ?? null,
  affinity: (e.affinityLevels ?? []).map((l) => ({
    level: l.level,
    required: l.affinityRequired ?? 0,
    advancement: l.advancementCost ?? null,
    statBonus: l.statBonus ?? 0,
    // levelPower absent upstream for all 100 Justus levels — keep null (unknown), never 0.
    power: l.levelPower ?? null,
  })),
}));

// --- heroes: star steps only (weapon costs absent upstream — meta only) ---
const heroes = load('chief/heroes.json').map((h) => {
  const steps = [];
  for (const sc of h.shardCosts ?? []) {
    (sc.tierCosts ?? []).forEach((shards, ti) => {
      // tierPower absent upstream for 36/65 heroes — keep null (unknown), never 0.
      steps.push({ star: sc.star, tier: ti + 1, shards, power: (sc.tierPower ?? [])[ti] ?? null });
    });
  }
  steps.sort((a, b) => a.star - b.star || a.tier - b.tier);
  const w = h.exclusiveWeapon;
  return {
    id: h.id,
    name: h.name,
    powerAtZero: h.powerAtStarZero ?? null,
    steps,
    weapon: w ? {
      name: w.name,
      powers: (w.levels ?? []).map((l) => l.power ?? 0),
      skills: (w.skills ?? []).map((s) => ({ name: s.name, unlockLevel: s.unlockLevel ?? null })),
    } : null,
  };
});

// --- item display names (phase-2 materials + per-hero shard pseudo-items) ---
const itemsRaw = load('chief/items.json');
const itemNameById = new Map(itemsRaw.map((i) => [i.id, i.name]));
const costItemIds = new Set();
const collect = (entries) => { for (const c of entries) costItemIds.add(c.itemId); };
for (const s of chiefGearSteps) collect(s.cost);
for (const s of charmSteps) collect(s.cost);
for (const x of hgEnhancement) collect(x.cost);
for (const x of hgEmpowerment) collect(x.cost);
for (const x of hgMastery) collect(x.cost);
for (const p of pets) for (const l of p.levels) collect(l.cost);
const itemNames = {};
for (const id of [...costItemIds].sort()) {
  itemNames[id] = { name: itemNameById.get(id) ?? id, arName: arName(`item:${id}`) };
}
itemNames['pet-food'] = { name: itemNameById.get('pet-food') ?? 'Pet Food', arName: arName('item:pet-food') };
itemNames['expert-advancement'] = { name: 'Expert Advancement Material', arName: null };
itemNames['expert-affinity'] = { name: 'Affinity Points', arName: null };
for (const h of heroes) {
  itemNames[`hero-shard:${h.id}`] = { name: `${h.name} Shard`, arName: arName(`hero:${h.id}`) };
}

const header = `// GENERATED by scripts/generate-calculator-data2.mjs from whiteout-survival-data@0.12.0 (MIT dataset — see ATTRIBUTION.md).
// Phase-2 systems: chief gear, charms, hero gear, pets, experts, hero stars.
// Verification: single-source community dataset (registry grade: needs-review).
// Known upstream gaps (see docs/calculator-phase2-data-audit.md): exclusive-weapon
// costs absent, pet skill costs absent, expert advancement item unnamed,
// hero specific/universal shard split absent. Do not edit by hand.
export interface P2Cost { itemId: string; amount: number }
export interface P2ChiefGearStep { id: string; name: string; tier: string; tierId: string; stars: number; stage: number; cost: P2Cost[]; powerTotal: number; statTotal: number }
export interface P2CharmStep { id: string; name: string; level: number; stage: number; cost: P2Cost[]; powerTotal: number; statTotal: number }
export interface P2HeroGearLevel { level: number; cost: P2Cost[]; power: number }
export interface P2MasteryStep { level: number; stage: number; cost: P2Cost[]; statsUp: number }
export interface P2HeroGearPieceLevel { level: number; combat: number; health: number; percent: number }
export interface P2HeroGearPiece { id: string; slot: string; troopType: string; combatStat: string; percentStat: string; levels: P2HeroGearPieceLevel[] }
export interface P2PetLevel { level: number; food: number; cost: P2Cost[]; power: number; attack: number; defense: number }
export interface P2Pet { id: string; name: string; arName: string | null; rarity: string | null; maxLevel: number; skillName: string | null; skillValues: number[]; levels: P2PetLevel[] }
export interface P2ExpertLevel { level: number; required: number; advancement: number | null; statBonus: number; power: number | null }
export interface P2Expert { id: string; name: string; arName: string | null; generation: number | null; bonusStat: string | null; affinity: P2ExpertLevel[] }
export interface P2HeroStarStep { star: number; tier: number; shards: number; power: number | null }
export interface P2HeroWeapon { name: string; powers: number[]; skills: Array<{ name: string; unlockLevel: number | null }> }
export interface P2Hero { id: string; name: string; powerAtZero: number | null; steps: P2HeroStarStep[]; weapon: P2HeroWeapon | null }
export const P2_SOURCE_META = {
  sourceId: 'wsd',
  dataset: 'whiteout-survival-data',
  version: '0.12.0',
  license: 'MIT (dataset); game artwork reference-only',
  lastChecked: '2026-12-15',
  verification: 'single-source',
} as const;
`;

const out = `${header}export const P2_CHIEF_GEAR_SLOTS = ${JSON.stringify(chiefGearSlots)};
export const P2_CHIEF_GEAR_STEPS: P2ChiefGearStep[] = ${JSON.stringify(chiefGearSteps)};
export const P2_CHARM_SLOTS = ${JSON.stringify(charmSlots)};
export const P2_CHARM_STEPS: P2CharmStep[] = ${JSON.stringify(charmSteps)};
export const P2_HERO_GEAR_SLOTS = ${JSON.stringify(heroGearSlots)};
export const P2_HG_ENHANCEMENT: P2HeroGearLevel[] = ${JSON.stringify(hgEnhancement)};
export const P2_HG_EMPOWERMENT: P2HeroGearLevel[] = ${JSON.stringify(hgEmpowerment)};
export const P2_HG_MASTERY: P2MasteryStep[] = ${JSON.stringify(hgMastery)};
export const P2_HERO_GEAR_PIECES: P2HeroGearPiece[] = ${JSON.stringify(heroGearPieces)};
export const P2_PETS: P2Pet[] = ${JSON.stringify(pets)};
export const P2_EXPERTS: P2Expert[] = ${JSON.stringify(experts)};
export const P2_HEROES: P2Hero[] = ${JSON.stringify(heroes)};
export const P2_ITEM_NAMES: Record<string, { name: string; arName: string | null }> = ${JSON.stringify(itemNames)};
`;
writeFileSync('src/data/calculatorData2.ts', out);
console.log(`calculatorData2.ts written: gearSteps=${chiefGearSteps.length} charmSteps=${charmSteps.length} hgEnh=${hgEnhancement.length} hgEmp=${hgEmpowerment.length} hgMas=${hgMastery.length} pieces=${heroGearPieces.length} pets=${pets.length} experts=${experts.length} heroes=${heroes.length} heroesWithWeapon=${heroes.filter((h) => h.weapon).length} items=${Object.keys(itemNames).length}`);
