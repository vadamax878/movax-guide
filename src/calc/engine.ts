// MOVAX Upgrade Calculator — pure calculation engine (no React, no UI strings).
// Data lives in src/data/calculatorData.ts (generated from the MIT dataset);
// this layer only resolves plans and sums documented per-level values.

import {
  CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS,
  type CalcBuilding, type CalcResearch, type CalcTroop,
} from '../data/calculatorData';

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

export type PlanItem =
  | { kind: 'building'; buildingId: string; /** 0-based level index; -1 = not built */ current: number; target: number }
  | { kind: 'research'; researchId: string; /** completed levels 0..n */ current: number; target: number }
  | { kind: 'troop'; troopId: string; mode: 'train' | 'promote'; tier: number; sourceTier?: number; count: number };

export type ResolvedItem =
  | { kind: 'building'; buildingId: string; current: number; target: number; autoAdded?: boolean; raisedByPrereq?: boolean }
  | { kind: 'research'; researchId: string; current: number; target: number; autoAdded?: boolean; raisedByPrereq?: boolean }
  | { kind: 'troop'; troopId: string; mode: 'train' | 'promote'; tier: number; sourceTier?: number; count: number; autoAdded?: boolean; raisedByPrereq?: boolean };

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
  /** null when the dataset has no time for this step (promotion) */
  baseSeconds: number | null;
  power: number;
  category: SpeedCategory;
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
  return `troop:${it.troopId}:${it.mode}:${it.tier}:${it.sourceTier ?? ''}`;
};

/** Merge duplicate building/research entries (min current, max target) so nothing double-counts. */
export function mergePlan(items: PlanItem[]): PlanItem[] {
  const buildings = new Map<string, Extract<PlanItem, { kind: 'building' }>>();
  const research = new Map<string, Extract<PlanItem, { kind: 'research' }>>();
  const troops: PlanItem[] = [];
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
    } else troops.push({ ...it });
  }
  return [...buildings.values(), ...research.values(), ...troops];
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
  for (const it of merged) {
    if (it.kind === 'building') buildings.set(it.buildingId, { ...it });
    else if (it.kind === 'research') research.set(it.researchId, { ...it });
    else troops.push({ ...it });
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

  return { items: [...buildings.values(), ...research.values(), ...troops], warnings, externalRequirements: [...externalBuildings, ...external] };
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
  let power = 0;
  const bonusGains: Record<string, { stat: string; delta: number }> = {};

  const buildingItems = resolved.items.filter((i) => i.kind === 'building');
  const researchItems = resolved.items.filter((i) => i.kind === 'research');
  const troopItems = resolved.items.filter((i) => i.kind === 'troop');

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
      power += tier.power * count;
      steps.push({
        kind: 'troop', itemKey: itemKeyOf(item), refId: item.troopId,
        label: `T${tier.tier} ×${count}`, cost, baseSeconds: tier.timeSeconds * count,
        power: tier.power * count, category: 'training',
      });
    } else {
      const source = t.tiers.find((x) => x.tier === item.sourceTier) ?? tier;
      const gainPer = Math.max(0, tier.power - source.power);
      if (tier.promotionCost) { addCost(cost, tier.promotionCost, count); addCost(resources, tier.promotionCost, count); }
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
