import { describe, it, expect } from 'vitest';
import {
  calculatePlan, emptySpeeds, buildingLevelIndex,
  type PlanItem, type PlanSettings, type SpeedSettings,
} from '../../src/calc/engine';
import { CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS } from '../../src/data/calculatorData';
import { formatDuration, parseNonNegativeInt } from '../../src/calc/format';

// Final-audit additions: shared prerequisites, external-requirement listing,
// multiple promotions, per-category decimal speeds, exact speedup exhaustion,
// zero/huge values. (Arabic/English saved-plan names are covered by the
// browser audit: save -> reload -> load -> delete through the real UI.)

const NO_AUTO: PlanSettings = { autoBuildings: false, autoResearch: false, assumedCurrent: 'first' };
const AUTO: PlanSettings = { autoBuildings: true, autoResearch: true, assumedCurrent: 'first' };
const speeds = (patch?: Partial<SpeedSettings['percent']>, speedup?: Partial<SpeedSettings['speedupSeconds']>): SpeedSettings => ({
  percent: { building: 0, research: 0, training: 0, ...patch },
  speedupSeconds: { building: 0, research: 0, training: 0, ...speedup },
});
const amounts = (entries: ReadonlyArray<{ itemId: string; amount: number }>, mult = 1) =>
  entries.reduce<Record<string, number>>((acc, c) => { acc[c.itemId] = (acc[c.itemId] ?? 0) + c.amount * mult; return acc; }, {});
const tierOf = (troopId: string, tier: number) => CALC_TROOPS.find((t) => t.id === troopId)!.tiers.find((x) => x.tier === tier)!;

describe('audit: external requirements listing', () => {
  it('building->building prerequisite is listed (info only) when auto-add is off', () => {
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'research-center', current: buildingLevelIndex('research-center', '29'), target: buildingLevelIndex('research-center', '30') },
    ];
    const off = calculatePlan(items, NO_AUTO, emptySpeeds(), {});
    expect(off.externalRequirements.some((e) => e.type === 'building' && e.id === 'furnace' && e.level === '30')).toBe(true);
    expect(off.items.some((i) => i.kind === 'building' && i.buildingId === 'furnace')).toBe(false);
  });

  it('same prerequisite is auto-added (not listed external) when auto-add is on', () => {
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'research-center', current: buildingLevelIndex('research-center', '29'), target: buildingLevelIndex('research-center', '30') },
    ];
    const on = calculatePlan(items, AUTO, emptySpeeds(), {});
    expect(on.items.some((i) => i.kind === 'building' && i.buildingId === 'furnace' && i.autoAdded)).toBe(true);
    expect(on.externalRequirements.some((e) => e.type === 'building' && e.id === 'furnace')).toBe(false);
  });

  it('research building prerequisite satisfied inside the plan is not listed external', () => {
    // assaut-techniques-i level 1 requires research-center 5.
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'research-center', current: buildingLevelIndex('research-center', '4'), target: buildingLevelIndex('research-center', '5') },
      { kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 },
    ];
    const r = calculatePlan(items, NO_AUTO, emptySpeeds(), {});
    expect(r.externalRequirements.some((e) => e.type === 'building' && e.id === 'research-center')).toBe(false);
  });

  it('research building prerequisite outside the plan is listed with its level when auto-add is off', () => {
    const r = calculatePlan([{ kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 }], NO_AUTO, emptySpeeds(), {});
    expect(r.externalRequirements.some((e) => e.type === 'building' && e.id === 'research-center' && e.level === '5')).toBe(true);
  });

  it('research building prerequisite is auto-added (with its own chain) when auto-add is on', () => {
    const settings: PlanSettings = { autoBuildings: true, autoResearch: false, assumedCurrent: 'first' };
    const r = calculatePlan([{ kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 }], settings, emptySpeeds(), {});
    const rc = r.items.find((i) => i.kind === 'building' && i.buildingId === 'research-center');
    expect(rc).toBeTruthy();
    if (rc?.kind === 'building') {
      expect(rc.autoAdded).toBe(true);
      expect(rc.target).toBe(buildingLevelIndex('research-center', '5'));
    }
    expect(r.externalRequirements.some((e) => e.type === 'building' && e.id === 'research-center')).toBe(false);
  });
});

describe('audit: shared prerequisites counted once', () => {
  it('two research items sharing a feeder count the feeder once', () => {
    // Discover a feeder required by at least two research items from the data itself.
    const dependents = new Map<string, Set<string>>();
    for (const r of CALC_RESEARCH) {
      for (const l of r.levels) {
        for (const p of l.prereqs) {
          if (p.type === 'research') {
            if (!dependents.has(p.id)) dependents.set(p.id, new Set());
            dependents.get(p.id)!.add(r.id);
          }
        }
      }
    }
    const feeder = CALC_RESEARCH.find((r) => (dependents.get(r.id)?.size ?? 0) >= 2)!;
    const [a, b] = [...dependents.get(feeder.id)!];
    const r = calculatePlan([
      { kind: 'research', researchId: a, current: 0, target: 1 },
      { kind: 'research', researchId: b, current: 0, target: 1 },
    ], AUTO, emptySpeeds(), {});
    const feederItems = r.items.filter((i) => i.kind === 'research' && i.researchId === feeder.id);
    expect(feederItems).toHaveLength(1);
    const feederSteps = r.steps.filter((s) => s.refId === feeder.id);
    const item = feederItems[0];
    if (item.kind === 'research') expect(feederSteps).toHaveLength(item.target);
    expect(new Set(feederSteps.map((s) => s.label)).size).toBe(feederSteps.length);
  });

  it('two buildings sharing a prerequisite building count it once', () => {
    const dependents = new Map<string, Set<string>>();
    for (const b of CALC_BUILDINGS) {
      const last = b.levels[b.levels.length - 1];
      for (const p of last.prereqs) {
        if (p.buildingId && p.buildingId !== b.id) {
          if (!dependents.has(p.buildingId)) dependents.set(p.buildingId, new Set());
          dependents.get(p.buildingId)!.add(b.id);
        }
      }
    }
    const feederId = [...dependents.entries()].find(([, s]) => s.size >= 2)![0];
    const [a, b] = [...dependents.get(feederId)!];
    const mk = (id: string): PlanItem => {
      const bb = CALC_BUILDINGS.find((x) => x.id === id)!;
      return { kind: 'building', buildingId: id, current: bb.levels.length - 2, target: bb.levels.length - 1 };
    };
    const r = calculatePlan([mk(a), mk(b)], AUTO, emptySpeeds(), {});
    const feederItems = r.items.filter((i) => i.kind === 'building' && i.buildingId === feederId);
    expect(feederItems).toHaveLength(1);
    const feederSteps = r.steps.filter((s) => s.refId === feederId).map((s) => s.label);
    expect(new Set(feederSteps).size).toBe(feederSteps.length);
  });
});

describe('audit: multiple troop operations in one plan', () => {
  it('sums two promotions (different types) plus a training batch exactly', () => {
    const inf12 = tierOf('infantry', 12);
    const lan12 = tierOf('lancer', 12);
    const mar10 = tierOf('marksman', 10);
    const r = calculatePlan([
      { kind: 'troop', troopId: 'infantry', mode: 'promote', tier: 12, sourceTier: 11, count: 10 },
      { kind: 'troop', troopId: 'lancer', mode: 'promote', tier: 12, sourceTier: 11, count: 5 },
      { kind: 'troop', troopId: 'marksman', mode: 'train', tier: 10, count: 7 },
    ], NO_AUTO, emptySpeeds(), {});
    const meat = (amounts(inf12.promotionCost ?? []).meat ?? 0) * 10
      + (amounts(lan12.promotionCost ?? []).meat ?? 0) * 5
      + (amounts(mar10.cost).meat ?? 0) * 7;
    expect(r.resources.meat).toBe(meat);
    const expectedPower = (inf12.power - tierOf('infantry', 11).power) * 10
      + (lan12.power - tierOf('lancer', 11).power) * 5
      + mar10.power * 7;
    expect(r.power).toBe(expectedPower);
    expect(r.time.training.baseSeconds).toBe(mar10.timeSeconds * 7); // promotions carry no time
  });

  it('training and promotion of the same type stay separate (no cost mixing)', () => {
    const t11 = tierOf('infantry', 11);
    const t12 = tierOf('infantry', 12);
    const r = calculatePlan([
      { kind: 'troop', troopId: 'infantry', mode: 'train', tier: 11, count: 3 },
      { kind: 'troop', troopId: 'infantry', mode: 'promote', tier: 12, sourceTier: 11, count: 2 },
    ], NO_AUTO, emptySpeeds(), {});
    expect(r.resources.meat).toBe((amounts(t11.cost).meat ?? 0) * 3 + (amounts(t12.promotionCost ?? []).meat ?? 0) * 2);
    expect(r.steps).toHaveLength(2);
  });
});

describe('audit: speeds, speedups, shortage, zero and huge values', () => {
  const mixed: PlanItem[] = [
    { kind: 'building', buildingId: 'furnace', current: buildingLevelIndex('furnace', '29'), target: buildingLevelIndex('furnace', '30') },
    { kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 },
    { kind: 'troop', troopId: 'infantry', mode: 'train', tier: 1, count: 10 },
  ];

  it('applies different decimal percents per category independently', () => {
    const r = calculatePlan(mixed, NO_AUTO, speeds({ building: 12.5, research: 25, training: 33.3 }), {});
    expect(r.time.building.boostedSeconds).toBeCloseTo(r.time.building.baseSeconds / 1.125);
    expect(r.time.research.boostedSeconds).toBeCloseTo(r.time.research.baseSeconds / 1.25);
    expect(r.time.training.boostedSeconds).toBeCloseTo(r.time.training.baseSeconds / 1.333);
  });

  it('speedup exactly equal to boosted time leaves zero time and zero excess', () => {
    const plain = calculatePlan(mixed, NO_AUTO, speeds({ building: 12.5 }), {});
    const exact = plain.time.building.boostedSeconds;
    const r = calculatePlan(mixed, NO_AUTO, speeds({ building: 12.5 }, { building: exact }), {});
    expect(r.time.building.afterSpeedupSeconds).toBe(0);
    expect(r.time.building.speedupExcessSeconds).toBe(0);
    expect(r.time.building.speedupUsedSeconds).toBeCloseTo(exact);
  });

  it('zero inventory marks every resource missing in full', () => {
    const r = calculatePlan(mixed, NO_AUTO, emptySpeeds(), {});
    expect(r.resourceRows.length).toBeGreaterThan(0);
    for (const row of r.resourceRows) {
      expect(row.have).toBe(0);
      expect(row.missing).toBe(row.need);
      expect(row.progress).toBe(0);
      expect(row.sufficient).toBe(false);
    }
  });

  it('huge inventory covers everything with progress clamped at 1', () => {
    const huge = Object.fromEntries(Object.keys(calculatePlan(mixed, NO_AUTO, emptySpeeds(), {}).resources).map((k) => [k, 999999999999]));
    const r = calculatePlan(mixed, NO_AUTO, emptySpeeds(), huge);
    for (const row of r.resourceRows) {
      expect(row.sufficient).toBe(true);
      expect(row.missing).toBe(0);
      expect(row.progress).toBe(1);
    }
  });

  it('zero troop count contributes nothing and warns empty-range', () => {
    const r = calculatePlan([{ kind: 'troop', troopId: 'infantry', mode: 'train', tier: 5, count: 0 }], NO_AUTO, emptySpeeds(), {});
    expect(r.steps).toHaveLength(0);
    expect(Object.keys(r.resources)).toHaveLength(0);
    expect(r.warnings.some((w) => w.code === 'empty-range')).toBe(true);
  });

  it('very large troop counts stay exact', () => {
    const t1 = tierOf('infantry', 1);
    const r = calculatePlan([{ kind: 'troop', troopId: 'infantry', mode: 'train', tier: 1, count: 1000000 }], NO_AUTO, emptySpeeds(), {});
    expect(r.resources.meat).toBe((amounts(t1.cost).meat ?? 0) * 1000000);
    expect(r.time.training.baseSeconds).toBe(t1.timeSeconds * 1000000);
    expect(r.power).toBe(t1.power * 1000000);
  });

  it('research with current equal to target adds no steps, cost or stat delta', () => {
    const r = calculatePlan([{ kind: 'research', researchId: 'assaut-techniques-i', current: 2, target: 2 }], NO_AUTO, emptySpeeds(), {});
    expect(r.steps).toHaveLength(0);
    expect(Object.keys(r.bonusGains)).toHaveLength(0);
    expect(r.warnings.some((w) => w.code === 'empty-range')).toBe(true);
  });

  it('formats very long durations and parses very large integers exactly', () => {
    expect(formatDuration(86400 * 365, 'en')).toBe('365d');
    expect(formatDuration(86400 * 365 + 3600, 'ar')).toBe('365 يوم 1 س');
    expect(parseNonNegativeInt('999999999999')).toBe(999999999999);
    expect(parseNonNegativeInt('0')).toBe(0);
  });
});
