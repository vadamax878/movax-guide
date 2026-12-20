// MOVAX Upgrade Calculator — pure calculation engine (no React, no UI strings).
// Data lives in src/data/calculatorData.ts (generated from the MIT dataset);
// this layer only resolves plans and sums documented per-level values.

import {
  CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS,
  type CalcBuilding, type CalcResearch, type CalcTroop,
} from '../data/calculatorData';
import {
  P2_CHIEF_GEAR_STEPS, P2_CHARM_STEPS, P2_PETS, P2_EXPERTS, P2_HEROES,
  P2_HG_ENHANCEMENT, P2_HG_EMPOWERMENT, P2_HG_MASTERY, P2_HERO_GEAR_PIECES,
} from '../data/calculatorData2';

export type ResourceMap = Record<string, number>;
export type SpeedCategory = 'building' | 'research' | 'training';

export const CORE_RESOURCES = [
  'meat', 'wood', 'coal', 'iron', 'steel',
  'fire-crystal', 'refined-fire-crystal', 'fire-crystal-shard',
] as const;

export interface SpeedSettings {
  /** additive percentage points, e.g. 50 means +50% (time / 1.5) */
  percent: Record<SpeedCategory, number>;
  /** total speedup seconds available per category (subtracted after percent) */
  speedupSeconds: Record<SpeedCategory, number>;
}

export const emptySpeeds = (): SpeedSettings => ({
  percent: { building: 0, research: 0, training: 0 },
  speedupSeconds: { building: 0, research: 0, training: 0 },
});

// Phase-2 systems: current/target are completed-step counts into each
// ordered ladder (0 = nothing completed yet), except troops (tier semantics).
export type HeroGearTrack = 'enhancement' | 'empowerment' | 'mastery';

export type PlanItem =
  | { kind: 'building'; buildingId: string; current: number; target: number }
  | { kind: 'research'; researchId: string; current: number; target: number }
  | { kind: 'troop'; troopId: string; mode: 'train' | 'promote'; tier: number; sourceTier?: number; count: number }
  | { kind: 'chiefGear'; slotId: string; current: number; target: number }
  | { kind: 'charm'; charmId: string; current: number; target: number }
  | { kind: 'heroGear'; heroId: string; slotId: string; troopType: string; track: HeroGearTrack; current: number; target: number }
  | { kind: 'pet'; petId: string; current: number; target: number }
  | { kind: 'expert'; expertId: string; current: number; target: number }
  | { kind: 'heroStar'; heroId: string; current: number; target: number };

export type P2Item = Extract<PlanItem, { kind: 'chiefGear' | 'charm' | 'heroGear' | 'pet' | 'expert' | 'heroStar' }>;

export type ResolvedItem =
  | { kind: 'building'; buildingId: string; current: number; target: number; autoAdded?: boolean; raisedByPrereq?: boolean }
  | { kind: 'research'; researchId: string; current: number; target: number; autoAdded?: boolean; raisedByPrereq?: boolean }
  | { kind: 'troop'; troopId: string; mode: 'train' | 'promote'; tier: number; sourceTier?: number; count: number; autoAdded?: boolean; raisedByPrereq?: boolean }
  | P2Item;

export interface PlanSettings {
  autoBuildings: boolean;
  autoResearch: boolean;
  /** assumed current level for auto-added building prerequisites */
  assumedCurrent: 'furnace' | 'first';
}

export type CalcWarningCode =
  | 'empty-range' | 'unresolved-prereq' | 'promotion-cost-missing'
  | 'promotion-time-missing' | 'unknown-ref';

export interface CalcWarning { code: CalcWarningCode; ref: string }

export interface ExternalRequirement {
  type: 'building' | 'research';
  id: string;
  level: number | string;
}

export interface CalcStep {
  kind: PlanItem['kind'];
  itemKey: string;
  refId: string;
  /** building/research level label reached by this step, or troop tier label */
  label: string;
  cost: ResourceMap;
  /** null when the dataset has no time for this step (promotion / phase-2 systems) */
  baseSeconds: number | null;
  power: number;
  /** phase-2 systems have no time data upstream: 'other' steps never enter time totals */
  category: SpeedCategory | 'other';
}

export interface ResourceRow {
  itemId: string;
  need: number;
  have: number;
  missing: number;
  sufficient: boolean;
  /** 0..1 share of need covered by inventory */
  progress: number;
}

export interface CategoryTime {
  baseSeconds: number;
  boostedSeconds: number;
  afterSpeedupSeconds: number;
  speedupUsedSeconds: number;
  speedupExcessSeconds: number;
}

export interface PlanResult {
  items: ResolvedItem[];
  steps: CalcStep[];
  resources: ResourceMap;
  resourceRows: ResourceRow[];
  /** Per-section resource needs, keyed by plan item kind (e.g. 'building', 'chiefGear'). Independent of inventory. */
  resourcesByKind: Record<string, ResourceMap>;
  power: number;
  time: Record<SpeedCategory, CategoryTime>;
  totalBaseSeconds: number;
  totalBoostedSeconds: number;
  totalAfterSpeedupSeconds: number;
  /** research stat gains from this plan, by statKey */
  bonusGains: Record<string, { stat: string; delta: number }>;
  externalRequirements: ExternalRequirement[];
  warnings: CalcWarning[];
}

export const BUILDING_BY_ID = new Map<string, CalcBuilding>(CALC_BUILDINGS.map((b) => [b.id, b]));
export const RESEARCH_BY_ID = new Map<string, CalcResearch>(CALC_RESEARCH.map((r) => [r.id, r]));
export const TROOP_BY_ID = new Map<string, CalcTroop>(CALC_TROOPS.map((t) => [t.id, t]));
export const PET_BY_ID = new Map(P2_PETS.map((p) => [p.id, p]));
export const EXPERT_BY_ID = new Map(P2_EXPERTS.map((e) => [e.id, e]));
export const P2_HERO_BY_ID = new Map(P2_HEROES.map((h) => [h.id, h]));
export const HERO_GEAR_PIECE_BY_KEY = new Map(
  P2_HERO_GEAR_PIECES.map((p) => [`${p.slot}:${p.troopType}`, p]),
);
const CHIEF_LADDER = P2_CHIEF_GEAR_STEPS.map((s) => ({ cost: s.cost, powerTotal: s.powerTotal, label: s.name }));
const CHARM_LADDER = P2_CHARM_STEPS.map((s) => ({ cost: s.cost, powerTotal: s.powerTotal, label: s.name }));
const HG_LADDERS: Record<'enhancement' | 'empowerment', Array<{ cost: typeof P2_HG_ENHANCEMENT[number]['cost']; powerTotal: number; label: string }>> = {
  enhancement: P2_HG_ENHANCEMENT.map((x) => ({ cost: x.cost, powerTotal: x.power, label: `Lv ${x.level}` })),
  empowerment: P2_HG_EMPOWERMENT.map((x) => ({ cost: x.cost, powerTotal: x.power, label: `Lv ${x.level}` })),
};

export function buildingLevelIndex(buildingId: string, label: string): number {
  const b = BUILDING_BY_ID.get(buildingId);
  if (!b) return -1;
  return b.levels.findIndex((l) => l.label === label);
}

const addCost = (into: ResourceMap, cost: ReadonlyArray<{ itemId: string; amount: number }>, multiplier = 1) => {
  for (const c of cost) {
    if (!c.itemId || !c.amount) continue;
    into[c.itemId] = (into[c.itemId] ?? 0) + c.amount * multiplier;
  }
};

const itemKeyOf = (it: PlanItem): string => {
  if (it.kind === 'building') return `building:${it.buildingId}`;
  if (it.kind === 'research') return `research:${it.researchId}`;
  if (it.kind === 'chiefGear') return `chiefGear:${it.slotId}`;
  if (it.kind === 'charm') return `charm:${it.charmId}`;
  if (it.kind === 'heroGear') return `heroGear:${it.heroId}:${it.slotId}:${it.troopType}:${it.track}`;
  if (it.kind === 'pet') return `pet:${it.petId}`;
  if (it.kind === 'expert') return `expert:${it.expertId}`;
  if (it.kind === 'heroStar') return `heroStar:${it.heroId}`;
  return `troop:${it.troopId}:${it.mode}:${it.tier}:${it.sourceTier ?? ''}`;
};

/** Merge duplicate entries (min current, max target) so nothing double-counts. Troops stay separate entries. */
export function mergePlan(items: PlanItem[]): PlanItem[] {
  const buildings = new Map<string, Extract<PlanItem, { kind: 'building' }>>();
  const research = new Map<string, Extract<PlanItem, { kind: 'research' }>>();
  const ranged = new Map<string, P2Item>();
  const troops: PlanItem[] = [];
  const addRanged = (it: P2Item) => {
    const key = itemKeyOf(it);
    const prev = ranged.get(key);
    ranged.set(key, prev
      ? { ...prev, current: Math.min(prev.current, it.current), target: Math.max(prev.target, it.target) }
      : { ...it });
  };
  for (const it of items) {
    if (it.kind === 'building') {
      const prev = buildings.get(it.buildingId);
      buildings.set(it.buildingId, prev
        ? { ...prev, current: Math.min(prev.current, it.current), target: Math.max(prev.target, it.target) }
        : { ...it });
    } else if (it.kind === 'research') {
      const prev = research.get(it.researchId);
      research.set(it.researchId, prev
        ? { ...prev, current: Math.min(prev.current, it.current), target: Math.max(prev.target, it.target) }
        : { ...it });
    } else if (it.kind === 'troop') troops.push({ ...it });
    else addRanged(it);
  }
  return [...buildings.values(), ...research.values(), ...troops, ...ranged.values()];
}

interface ResolveOutput {
  items: ResolvedItem[];
  warnings: CalcWarning[];
  externalRequirements: ExternalRequirement[];
}

export function resolvePlan(input: PlanItem[], settings: PlanSettings): ResolveOutput {
  const warnings: CalcWarning[] = [];
  const seenWarn = new Set<string>();
  const warn = (code: CalcWarningCode, ref: string) => {
    const k = `${code}:${ref}`;
    if (!seenWarn.has(k)) { seenWarn.add(k); warnings.push({ code, ref }); }
  };

  const merged = mergePlan(input);
  const buildings = new Map<string, ResolvedItem & { kind: 'building' }>();
  const research = new Map<string, ResolvedItem & { kind: 'research' }>();
  const troops: ResolvedItem[] = [];
  const others: ResolvedItem[] = [];
  for (const it of merged) {
    if (it.kind === 'building') buildings.set(it.buildingId, { ...it });
    else if (it.kind === 'research') research.set(it.researchId, { ...it });
    else if (it.kind === 'troop') troops.push({ ...it });
    else others.push({ ...it });
  }

  const assumedCurrentIndex = (buildingId: string, requiredIndex: number): number => {
    const b = BUILDING_BY_ID.get(buildingId);
    if (!b) return -1;
    if (settings.assumedCurrent === 'furnace') {
      const furnace = buildings.get('furnace');
      if (furnace) {
        const clamped = Math.max(-1, Math.min(furnace.current, b.levels.length - 1));
        return Math.min(clamped, requiredIndex);
      }
    }
    return -1;
  };

  // Building prerequisites that are neither satisfied by the plan nor
  // auto-added (autoBuildings off) are surfaced as information-only external
  // requirements, keeping the maximum required level per building.
  const externalBuildingMax = new Map<string, number>();
  const noteExternalBuilding = (buildingId: string, levelIndex: number) => {
    const prev = externalBuildingMax.get(buildingId);
    if (prev == null || levelIndex > prev) externalBuildingMax.set(buildingId, levelIndex);
  };

  const runBuildingPass = (): boolean => {
    let changed = false;
    for (const item of [...buildings.values()]) {
      const b = BUILDING_BY_ID.get(item.buildingId);
      if (!b) { warn('unknown-ref', item.buildingId); continue; }
      const from = Math.max(0, item.current + 1);
      const to = Math.min(item.target, b.levels.length - 1);
      for (let i = from; i <= to; i++) {
        for (const p of b.levels[i].prereqs) {
          if (!p.buildingId || p.levelIndex == null) { warn('unresolved-prereq', `${item.buildingId}:${p.buildingName}`); continue; }
          if (p.buildingId === item.buildingId) continue; // sequential self-steps already in range
          const existing = buildings.get(p.buildingId);
          if (existing) {
            if (existing.target < p.levelIndex) {
              existing.target = p.levelIndex;
              existing.raisedByPrereq = true;
              changed = true;
            }
          } else if (settings.autoBuildings) {
            buildings.set(p.buildingId, {
              kind: 'building', buildingId: p.buildingId,
              current: assumedCurrentIndex(p.buildingId, p.levelIndex),
              target: p.levelIndex, autoAdded: true,
            });
            changed = true;
          } else {
            noteExternalBuilding(p.buildingId, p.levelIndex);
          }
        }
      }
    }
    return changed;
  };

  // --- research: raise targets / auto-add feeder research until stable ---
  const external: ExternalRequirement[] = [];
  const externalSeen = new Set<string>();
  const addExternal = (type: ExternalRequirement['type'], id: string, level: number | string) => {
    const k = `${type}:${id}:${level}`;
    if (!externalSeen.has(k)) { externalSeen.add(k); external.push({ type, id, level }); }
  };

  const runResearchPass = (): boolean => {
    let changed = false;
    for (const item of [...research.values()]) {
      const r = RESEARCH_BY_ID.get(item.researchId);
      if (!r) { warn('unknown-ref', item.researchId); continue; }
      const from = Math.max(1, item.current + 1);
      const to = Math.min(item.target, r.levels.length);
      for (let lv = from; lv <= to; lv++) {
        for (const p of r.levels[lv - 1].prereqs) {
          if (p.type === 'building') {
            const idx = buildingLevelIndex(p.id, String(p.level));
            if (idx < 0) { addExternal('building', p.id, p.level); continue; }
            const existingB = buildings.get(p.id);
            if (existingB) {
              if (existingB.target < idx) { existingB.target = idx; existingB.raisedByPrereq = true; changed = true; }
            } else if (settings.autoBuildings) {
              buildings.set(p.id, {
                kind: 'building', buildingId: p.id,
                current: assumedCurrentIndex(p.id, idx),
                target: idx, autoAdded: true,
              });
              changed = true;
            } else {
              noteExternalBuilding(p.id, idx);
            }
            continue;
          }
          if (p.type !== 'research') continue;
          const req = Number(p.level);
          if (!Number.isFinite(req)) continue;
          const existing = research.get(p.id);
          if (existing) {
            if (existing.target < req) { existing.target = req; existing.raisedByPrereq = true; changed = true; }
          } else if (settings.autoResearch) {
            research.set(p.id, { kind: 'research', researchId: p.id, current: 0, target: req, autoAdded: true });
            changed = true;
          } else {
            addExternal('research', p.id, req);
          }
        }
      }
    }
    return changed;
  };

  // Alternate building/research passes until stable: research can pull in
  // prerequisite buildings whose own prerequisites must then resolve too.
  for (let round = 0; round < 40; round++) {
    const changedB = runBuildingPass();
    const changedR = runResearchPass();
    if (!changedB && !changedR) break;
  }

  const externalBuildings: ExternalRequirement[] = [];
  for (const [buildingId, idx] of externalBuildingMax) {
    const planned = buildings.get(buildingId);
    if (planned && planned.target >= idx) continue; // satisfied inside the plan
    const label = BUILDING_BY_ID.get(buildingId)?.levels[idx]?.label ?? String(idx);
    externalBuildings.push({ type: 'building', id: buildingId, level: label });
  }

  for (const t of troops) if (t.kind === 'troop' && !TROOP_BY_ID.get(t.troopId)) warn('unknown-ref', t.troopId);
  for (const o of others) {
    if (o.kind === 'pet' && !PET_BY_ID.get(o.petId)) warn('unknown-ref', o.petId);
    else if (o.kind === 'expert' && !EXPERT_BY_ID.get(o.expertId)) warn('unknown-ref', o.expertId);
    else if (o.kind === 'heroStar' && !P2_HERO_BY_ID.get(o.heroId)) warn('unknown-ref', o.heroId);
    else if (o.kind === 'heroGear' && !HERO_GEAR_PIECE_BY_KEY.get(`${o.slotId}:${o.troopType}`)) warn('unknown-ref', `${o.slotId}:${o.troopType}`);
  }

  return { items: [...buildings.values(), ...research.values(), ...troops, ...others], warnings, externalRequirements: [...externalBuildings, ...external] };
}

/** Order items so prerequisites come before dependents (stable; falls back to input order). */
function topoOrder(keys: string[], edges: Map<string, Set<string>>): string[] {
  const indegree = new Map(keys.map((k) => [k, 0]));
  const outgoing = new Map<string, string[]>(keys.map((k) => [k, []]));
  for (const [from, tos] of edges) {
    if (!indegree.has(from)) continue;
    for (const to of tos) {
      if (!indegree.has(to) || from === to) continue;
      outgoing.get(from)!.push(to);
      indegree.set(to, (indegree.get(to) ?? 0) + 1);
    }
  }
  const queue = keys.filter((k) => (indegree.get(k) ?? 0) === 0);
  const out: string[] = [];
  while (queue.length) {
    const k = queue.shift()!;
    out.push(k);
    for (const nxt of outgoing.get(k) ?? []) {
      indegree.set(nxt, (indegree.get(nxt) ?? 0) - 1);
      if ((indegree.get(nxt) ?? 0) === 0) queue.push(nxt);
    }
  }
  if (out.length < keys.length) for (const k of keys) if (!out.includes(k)) out.push(k);
  return out;
}

export function computePlan(
  resolved: ResolveOutput,
  speeds: SpeedSettings,
  inventory: ResourceMap,
): PlanResult {
  const warnings = [...resolved.warnings];
  const seenWarn = new Set(warnings.map((w) => `${w.code}:${w.ref}`));
  const warn = (code: CalcWarningCode, ref: string) => {
    const k = `${code}:${ref}`;
    if (!seenWarn.has(k)) { seenWarn.add(k); warnings.push({ code, ref }); }
  };

  const steps: CalcStep[] = [];
  const resources: ResourceMap = {};
  const resourcesByKind: Record<string, ResourceMap> = {};
  let power = 0;
  const bonusGains: Record<string, { stat: string; delta: number }> = {};

  const addToKind = (kind: string, cost: ReadonlyArray<{ itemId: string; amount: number }>, multiplier = 1) => {
    let map = resourcesByKind[kind];
    if (!map) { map = {}; resourcesByKind[kind] = map; }
    for (const c of cost) {
      if (!c.itemId || !c.amount) continue;
      map[c.itemId] = (map[c.itemId] ?? 0) + c.amount * multiplier;
    }
  };

  const buildingItems = resolved.items.filter((i) => i.kind === 'building');
  const researchItems = resolved.items.filter((i) => i.kind === 'research');
  const troopItems = resolved.items.filter((i) => i.kind === 'troop');
  const p2Items = resolved.items.filter((i): i is P2Item =>
    i.kind === 'chiefGear' || i.kind === 'charm' || i.kind === 'heroGear'
    || i.kind === 'pet' || i.kind === 'expert' || i.kind === 'heroStar');

  // dependency edges among plan items
  const bEdges = new Map<string, Set<string>>();
  for (const item of buildingItems) {
    const b = BUILDING_BY_ID.get(item.buildingId);
    if (!b) continue;
    const from = Math.max(0, item.current + 1);
    const to = Math.min(item.target, b.levels.length - 1);
    for (let i = from; i <= to; i++) {
      for (const p of b.levels[i].prereqs) {
        if (p.buildingId && p.buildingId !== item.buildingId) {
          const k = `building:${p.buildingId}`;
          if (!bEdges.has(k)) bEdges.set(k, new Set());
          bEdges.get(k)!.add(`building:${item.buildingId}`);
        }
      }
    }
  }
  const rEdges = new Map<string, Set<string>>();
  for (const item of researchItems) {
    const r = RESEARCH_BY_ID.get(item.researchId);
    if (!r) continue;
    const from = Math.max(1, item.current + 1);
    const to = Math.min(item.target, r.levels.length);
    for (let lv = from; lv <= to; lv++) {
      for (const p of r.levels[lv - 1].prereqs) {
        if (p.type === 'research') {
          const k = `research:${p.id}`;
          if (!rEdges.has(k)) rEdges.set(k, new Set());
          rEdges.get(k)!.add(`research:${item.researchId}`);
        }
      }
    }
  }

  const orderedBuildings = topoOrder(buildingItems.map((i) => `building:${i.buildingId}`), bEdges)
    .map((k) => buildingItems.find((i) => `building:${i.buildingId}` === k)!).filter(Boolean);
  const orderedResearch = topoOrder(researchItems.map((i) => `research:${i.researchId}`), rEdges)
    .map((k) => researchItems.find((i) => `research:${i.researchId}` === k)!).filter(Boolean);

  for (const item of orderedBuildings) {
    const b = BUILDING_BY_ID.get(item.buildingId);
    if (!b) continue;
    if (item.target <= item.current) { warn('empty-range', item.buildingId); continue; }
    const from = Math.max(0, item.current + 1);
    const to = Math.min(item.target, b.levels.length - 1);
    const currentPower = item.current >= 0 ? (b.levels[Math.min(item.current, b.levels.length - 1)]?.power ?? 0) : 0;
    let prevPower = currentPower;
    for (let i = from; i <= to; i++) {
      const lv = b.levels[i];
      const gain = Math.max(0, lv.power - prevPower);
      prevPower = lv.power;
      const cost: ResourceMap = {};
      addCost(cost, lv.cost);
      addCost(resources, lv.cost);
      addToKind('building', lv.cost);
      power += gain;
      steps.push({
        kind: 'building', itemKey: itemKeyOf(item), refId: item.buildingId,
        label: lv.label, cost, baseSeconds: lv.timeSeconds, power: gain, category: 'building',
      });
    }
  }

  for (const item of orderedResearch) {
    const r = RESEARCH_BY_ID.get(item.researchId);
    if (!r) continue;
    if (item.target <= item.current) { warn('empty-range', item.researchId); continue; }
    const from = Math.max(1, item.current + 1);
    const to = Math.min(item.target, r.levels.length);
    for (let lv = from; lv <= to; lv++) {
      const entry = r.levels[lv - 1];
      const cost: ResourceMap = {};
      addCost(cost, entry.cost);
      addCost(resources, entry.cost);
      addToKind('research', entry.cost);
      power += entry.power;
      steps.push({
        kind: 'research', itemKey: itemKeyOf(item), refId: item.researchId,
        label: String(entry.level), cost, baseSeconds: entry.timeSeconds, power: entry.power, category: 'research',
      });
    }
    // stat gains: cumulative bonus at target minus cumulative bonus at current
    const statKeys = new Set<string>();
    for (const entry of r.levels) for (const b of entry.bonus) if (b.statKey) statKeys.add(b.statKey);
    const totalAt = (completed: number, key: string) => {
      if (completed <= 0) return 0;
      const entry = r.levels[Math.min(completed, r.levels.length) - 1];
      return entry?.bonus.find((b) => b.statKey === key)?.totalAmount ?? 0;
    };
    for (const key of statKeys) {
      const delta = totalAt(item.target, key) - totalAt(item.current, key);
      if (!delta) continue;
      const statName = r.levels[Math.min(Math.max(item.target, 1), r.levels.length) - 1]?.bonus.find((b) => b.statKey === key)?.stat ?? key;
      const prev = bonusGains[key];
      bonusGains[key] = { stat: statName, delta: (prev?.delta ?? 0) + delta };
    }
  }

  for (const item of troopItems) {
    const t = TROOP_BY_ID.get(item.troopId);
    if (!t) continue;
    const count = Math.max(0, Math.floor(item.count || 0));
    if (count <= 0) { warn('empty-range', itemKeyOf(item)); continue; }
    const tier = t.tiers.find((x) => x.tier === item.tier);
    if (!tier) { warn('unknown-ref', itemKeyOf(item)); continue; }
    const cost: ResourceMap = {};
    if (item.mode === 'train') {
      addCost(cost, tier.cost, count);
      addCost(resources, tier.cost, count);
      addToKind('troop', tier.cost, count);
      power += tier.power * count;
      steps.push({
        kind: 'troop', itemKey: itemKeyOf(item), refId: item.troopId,
        label: `T${tier.tier} ×${count}`, cost, baseSeconds: tier.timeSeconds * count,
        power: tier.power * count, category: 'training',
      });
    } else {
      const source = t.tiers.find((x) => x.tier === item.sourceTier) ?? tier;
      const gainPer = Math.max(0, tier.power - source.power);
      if (tier.promotionCost) { addCost(cost, tier.promotionCost, count); addCost(resources, tier.promotionCost, count); addToKind('troop', tier.promotionCost, count); }
      else warn('promotion-cost-missing', itemKeyOf(item));
      warn('promotion-time-missing', item.troopId); // dataset has no promotion time field
      power += gainPer * count;
      steps.push({
        kind: 'troop', itemKey: itemKeyOf(item), refId: item.troopId,
        label: `T${source.tier}→T${tier.tier} ×${count}`, cost, baseSeconds: null,
        power: gainPer * count, category: 'training',
      });
    }
  }

  // --- Phase 2 systems: ordered ladders with cumulative power, no time data ---
  const runLadder = (
    item: P2Item, refId: string,
    entries: ReadonlyArray<{ cost: ReadonlyArray<{ itemId: string; amount: number }>; powerTotal: number; label: string }>,
  ) => {
    const from = Math.max(1, item.current + 1);
    const to = Math.min(item.target, entries.length);
    if (to < from) { warn('empty-range', itemKeyOf(item)); return; }
    let prevPower = item.current > 0 ? (entries[Math.min(item.current, entries.length) - 1]?.powerTotal ?? 0) : 0;
    for (let i = from - 1; i <= to - 1; i++) {
      const e = entries[i];
      const cost: ResourceMap = {};
      addCost(cost, e.cost);
      addCost(resources, e.cost);
      addToKind(item.kind, e.cost);
      const gain = Math.max(0, e.powerTotal - prevPower);
      prevPower = e.powerTotal;
      power += gain;
      steps.push({ kind: item.kind, itemKey: itemKeyOf(item), refId, label: e.label, cost, baseSeconds: null, power: gain, category: 'other' });
    }
  };

  const addBonus = (key: string, stat: string, delta: number) => {
    if (!delta) return;
    const prev = bonusGains[key];
    bonusGains[key] = { stat, delta: (prev?.delta ?? 0) + delta };
  };

  for (const item of p2Items) {
    if (item.kind === 'chiefGear') {
      runLadder(item, item.slotId, CHIEF_LADDER);
    } else if (item.kind === 'charm') {
      runLadder(item, item.charmId, CHARM_LADDER);
    } else if (item.kind === 'heroGear') {
      if (item.track === 'mastery') {
        const from = Math.max(1, item.current + 1);
        const to = Math.min(item.target, P2_HG_MASTERY.length);
        if (to < from) { warn('empty-range', itemKeyOf(item)); continue; }
        let prevUp = item.current > 0 ? (P2_HG_MASTERY[Math.min(item.current, P2_HG_MASTERY.length) - 1]?.statsUp ?? 0) : 0;
        for (let i = from - 1; i <= to - 1; i++) {
          const e = P2_HG_MASTERY[i];
          const cost: ResourceMap = {};
          addCost(cost, e.cost);
          addCost(resources, e.cost);
          addToKind('heroGear', e.cost);
          steps.push({ kind: 'heroGear', itemKey: itemKeyOf(item), refId: item.heroId, label: `Lv ${e.level} · Stage ${e.stage}`, cost, baseSeconds: null, power: 0, category: 'other' });
          addBonus('hg-mastery', 'Hero Gear Mastery', Math.max(0, e.statsUp - prevUp));
          prevUp = e.statsUp;
        }
      } else {
        runLadder(item, item.heroId, HG_LADDERS[item.track]);
        if (item.track === 'enhancement' && item.target > item.current) {
          const piece = HERO_GEAR_PIECE_BY_KEY.get(`${item.slotId}:${item.troopType}`);
          if (piece) {
            const at = (lv: number) => (lv <= 0 ? { combat: 0, health: 0, percent: 0 } : (piece.levels[Math.min(lv, piece.levels.length) - 1] ?? { combat: 0, health: 0, percent: 0 }));
            const a = at(item.current); const b = at(item.target);
            const base = `hg:${piece.slot}:${piece.troopType}`;
            addBonus(`${base}:combat`, piece.combatStat, b.combat - a.combat);
            addBonus(`${base}:health`, 'Health', b.health - a.health);
            addBonus(`${base}:percent`, piece.percentStat, b.percent - a.percent);
          }
        }
      }
    } else if (item.kind === 'pet') {
      const pet = PET_BY_ID.get(item.petId);
      if (!pet) continue;
      const from = Math.max(1, item.current + 1);
      const to = Math.min(item.target, pet.levels.length);
      if (to < from) { warn('empty-range', itemKeyOf(item)); continue; }
      let prevPower = item.current > 0 ? (pet.levels[Math.min(item.current, pet.levels.length) - 1]?.power ?? 0) : 0;
      for (let i = from - 1; i <= to - 1; i++) {
        const e = pet.levels[i];
        const cost: ResourceMap = {};
        if (e.food > 0) { cost['pet-food'] = (cost['pet-food'] ?? 0) + e.food; resources['pet-food'] = (resources['pet-food'] ?? 0) + e.food; addToKind('pet', [{ itemId: 'pet-food', amount: e.food }]); }
        addCost(cost, e.cost);
        addCost(resources, e.cost);
        addToKind('pet', e.cost);
        const gain = Math.max(0, e.power - prevPower);
        prevPower = e.power;
        power += gain;
        steps.push({ kind: 'pet', itemKey: itemKeyOf(item), refId: item.petId, label: `Lv ${e.level}`, cost, baseSeconds: null, power: gain, category: 'other' });
      }
      const atLv = (lv: number) => (lv <= 0 ? { attack: 0, defense: 0 } : pet.levels[Math.min(lv, pet.levels.length) - 1]);
      const cur = atLv(item.current); const tgt = atLv(item.target);
      if (cur && tgt) {
        addBonus(`pet:${item.petId}:attack`, `${pet.name} Attack`, tgt.attack - cur.attack);
        addBonus(`pet:${item.petId}:defense`, `${pet.name} Defense`, tgt.defense - cur.defense);
      }
    } else if (item.kind === 'expert') {
      const ex = EXPERT_BY_ID.get(item.expertId);
      if (!ex) continue;
      const from = Math.max(1, item.current + 1);
      const to = Math.min(item.target, ex.affinity.length);
      if (to < from) { warn('empty-range', itemKeyOf(item)); continue; }
      let prevPower: number | null = item.current > 0 ? (ex.affinity[Math.min(item.current, ex.affinity.length) - 1]?.power ?? null) : 0;
      for (let i = from - 1; i <= to - 1; i++) {
        const e = ex.affinity[i];
        const cost: ResourceMap = {};
        const stepCost: Array<{ itemId: string; amount: number }> = [];
        if (e.required > 0) stepCost.push({ itemId: 'expert-affinity', amount: e.required });
        if (e.advancement != null && e.advancement > 0) stepCost.push({ itemId: 'expert-advancement', amount: e.advancement });
        addCost(cost, stepCost);
        addCost(resources, stepCost);
        addToKind('expert', stepCost);
        // power is null when upstream lacks levelPower (Justus) — contribute 0, never invent.
        const gain = e.power != null && prevPower != null ? Math.max(0, e.power - prevPower) : 0;
        prevPower = e.power;
        power += gain;
        steps.push({ kind: 'expert', itemKey: itemKeyOf(item), refId: item.expertId, label: `Lv ${e.level}`, cost, baseSeconds: null, power: gain, category: 'other' });
      }
      const curBonus = item.current > 0 ? (ex.affinity[Math.min(item.current, ex.affinity.length) - 1]?.statBonus ?? 0) : 0;
      const tgtBonus = ex.affinity[Math.min(item.target, ex.affinity.length) - 1]?.statBonus ?? 0;
      addBonus(`expert:${item.expertId}`, ex.bonusStat ?? ex.name, tgtBonus - curBonus);
    } else if (item.kind === 'heroStar') {
      const hero = P2_HERO_BY_ID.get(item.heroId);
      if (!hero) continue;
      const from = Math.max(1, item.current + 1);
      const to = Math.min(item.target, hero.steps.length);
      if (to < from) { warn('empty-range', itemKeyOf(item)); continue; }
      let prevPower: number | null = item.current > 0 ? (hero.steps[Math.min(item.current, hero.steps.length) - 1]?.power ?? null) : hero.powerAtZero;
      for (let i = from - 1; i <= to - 1; i++) {
        const e = hero.steps[i];
        const cost: ResourceMap = { [`hero-shard:${item.heroId}`]: e.shards };
        resources[`hero-shard:${item.heroId}`] = (resources[`hero-shard:${item.heroId}`] ?? 0) + e.shards;
        addToKind('heroStar', [{ itemId: `hero-shard:${item.heroId}`, amount: e.shards }]);
        // power is null when upstream lacks tierPower (36 heroes) — contribute 0, never invent.
        const gain = e.power != null && prevPower != null ? Math.max(0, e.power - prevPower) : 0;
        prevPower = e.power;
        power += gain;
        steps.push({ kind: 'heroStar', itemKey: itemKeyOf(item), refId: item.heroId, label: `Star ${e.star} · Tier ${e.tier}`, cost, baseSeconds: null, power: gain, category: 'other' });
      }
    }
  }

  const time = {} as Record<SpeedCategory, CategoryTime>;
  const categories: SpeedCategory[] = ['building', 'research', 'training'];
  for (const cat of categories) {
    const base = steps.filter((s) => s.category === cat).reduce((acc, s) => acc + (s.baseSeconds ?? 0), 0);
    const pct = Math.max(0, speeds.percent[cat] || 0);
    const boosted = base / (1 + pct / 100);
    const speedup = Math.max(0, speeds.speedupSeconds[cat] || 0);
    const used = Math.min(speedup, boosted);
    time[cat] = {
      baseSeconds: base,
      boostedSeconds: boosted,
      afterSpeedupSeconds: Math.max(0, boosted - speedup),
      speedupUsedSeconds: used,
      speedupExcessSeconds: Math.max(0, speedup - boosted),
    };
  }

  const resourceRows: ResourceRow[] = Object.keys(resources).sort().map((itemId) => {
    const need = resources[itemId] ?? 0;
    const have = Math.max(0, inventory[itemId] ?? 0);
    return {
      itemId, need, have,
      missing: Math.max(0, need - have),
      sufficient: have >= need,
      progress: need > 0 ? Math.min(have, need) / need : 1,
    };
  });

  return {
    items: resolved.items,
    steps,
    resources,
    resourceRows,
    resourcesByKind,
    power,
    time,
    totalBaseSeconds: categories.reduce((a, c) => a + time[c].baseSeconds, 0),
    totalBoostedSeconds: categories.reduce((a, c) => a + time[c].boostedSeconds, 0),
    totalAfterSpeedupSeconds: categories.reduce((a, c) => a + time[c].afterSpeedupSeconds, 0),
    bonusGains,
    externalRequirements: resolved.externalRequirements,
    warnings,
  };
}

export function calculatePlan(items: PlanItem[], settings: PlanSettings, speeds: SpeedSettings, inventory: ResourceMap): PlanResult {
  return computePlan(resolvePlan(items, settings), speeds, inventory);
}
