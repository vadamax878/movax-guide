import { describe, it, expect } from 'vitest';
import {
  calculatePlan, emptySpeeds, buildingLevelIndex,
  type PlanItem, type PlanSettings, type SpeedSettings,
} from '../../src/calc/engine';
import { CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS } from '../../src/data/calculatorData';
import { formatDuration, parseNonNegativeInt, parsePercent } from '../../src/calc/format';

const NO_AUTO: PlanSettings = { autoBuildings: false, autoResearch: false, assumedCurrent: 'first' };
const AUTO: PlanSettings = { autoBuildings: true, autoResearch: true, assumedCurrent: 'first' };
const NOINV: Record<string, number> = {};
const speeds = (patch?: Partial<SpeedSettings['percent']>, speedup?: Partial<SpeedSettings['speedupSeconds']>): SpeedSettings => ({
  percent: { building: 0, research: 0, training: 0, ...patch },
  speedupSeconds: { building: 0, research: 0, training: 0, ...speedup },
});
const furnace = CALC_BUILDINGS.find((b) => b.id === 'furnace')!;
const costOf = (entries: ReadonlyArray<{ itemId: string; amount: number }>) =>
  entries.reduce<Record<string, number>>((acc, c) => { acc[c.itemId] = (acc[c.itemId] ?? 0) + c.amount; return acc; }, {});

describe('calculator dataset integrity', () => {
  it('has 27 buildings, 290 research items, 3 troop types', () => {
    expect(CALC_BUILDINGS.length).toBe(27);
    expect(CALC_RESEARCH.length).toBe(290);
    expect(CALC_TROOPS.length).toBe(3);
  });

  it('every building level carries cost, time and cumulative power', () => {
    for (const b of CALC_BUILDINGS) {
      expect(b.levels.length).toBeGreaterThan(0);
      for (const l of b.levels) {
        expect(Array.isArray(l.cost)).toBe(true);
        expect(typeof l.timeSeconds).toBe('number');
        expect(typeof l.power).toBe('number');
      }
    }
  });

  it('furnace spans standard 30 plus FC sub-levels to FC 10 (80 entries)', () => {
    expect(furnace.levels.length).toBe(80);
    expect(furnace.levels[29].label).toBe('30');
    expect(furnace.levels[30].label).toBe('30-1');
    expect(furnace.levels[34].label).toBe('FC 1');
    expect(furnace.levels[79].label).toBe('FC 10');
  });
});

describe('building ranges', () => {
  it('29 -> 30 is a single step with the level-30 cost and power delta', () => {
    const current = buildingLevelIndex('furnace', '29');
    const target = buildingLevelIndex('furnace', '30');
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current, target }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.steps).toHaveLength(1);
    expect(r.steps[0].label).toBe('30');
    expect(r.resources).toEqual(costOf(furnace.levels[target].cost));
    expect(r.power).toBe(furnace.levels[target].power - furnace.levels[current].power);
    expect(r.time.building.baseSeconds).toBe(furnace.levels[target].timeSeconds);
  });

  it('not-built (-1) -> level 1 includes the first level entry', () => {
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current: -1, target: 0 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.steps).toHaveLength(1);
    expect(r.resources).toEqual(costOf(furnace.levels[0].cost));
    expect(r.power).toBe(furnace.levels[0].power);
  });

  it('30 -> FC 1 walks the four 30-x sub-levels then FC 1', () => {
    const current = buildingLevelIndex('furnace', '30');
    const target = buildingLevelIndex('furnace', 'FC 1');
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current, target }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.steps.map((s) => s.label)).toEqual(['30-1', '30-2', '30-3', '30-4', 'FC 1']);
    const expected: Record<string, number> = {};
    for (let i = current + 1; i <= target; i++) for (const c of furnace.levels[i].cost) expected[c.itemId] = (expected[c.itemId] ?? 0) + c.amount;
    expect(r.resources).toEqual(expected);
    expect(r.resources['fire-crystal'] ?? 0).toBeGreaterThan(0);
  });

  it('target <= current yields no steps and an empty-range warning', () => {
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current: 10, target: 10 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.steps).toHaveLength(0);
    expect(r.warnings.some((w) => w.code === 'empty-range')).toBe(true);
  });

  it('duplicate building entries merge without double-counting levels', () => {
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'embassy', current: buildingLevelIndex('embassy', '28'), target: buildingLevelIndex('embassy', '29') },
      { kind: 'building', buildingId: 'embassy', current: buildingLevelIndex('embassy', '29'), target: buildingLevelIndex('embassy', '30') },
    ];
    const r = calculatePlan(items, NO_AUTO, emptySpeeds(), NOINV);
    expect(r.steps.filter((s) => s.refId === 'embassy').map((s) => s.label)).toEqual(['29', '30']);
  });
});

describe('prerequisites', () => {
  it('autoBuildings does not double-count a prerequisite already planned to a higher level', () => {
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'furnace', current: buildingLevelIndex('furnace', '29'), target: buildingLevelIndex('furnace', '30') },
      { kind: 'building', buildingId: 'embassy', current: buildingLevelIndex('embassy', '28'), target: buildingLevelIndex('embassy', '30') },
    ];
    const off = calculatePlan(items, NO_AUTO, emptySpeeds(), NOINV);
    const on = calculatePlan(items, AUTO, emptySpeeds(), NOINV);
    // Embassy is already planned past the furnace requirement: auto mode must
    // never add a second copy of embassy levels 29/30.
    expect(on.steps.filter((s) => s.refId === 'embassy').map((s) => s.label)).toEqual(['29', '30']);
    expect(on.steps.filter((s) => s.refId === 'furnace').map((s) => s.label)).toEqual(['30']);
    expect(off.steps.filter((s) => s.refId === 'embassy').map((s) => s.label)).toEqual(['29', '30']);
  });

  it('autoBuildings adds missing prerequisite buildings when enabled, not when disabled', () => {
    // Research Center 30 requires Furnace 30 in the dataset.
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'research-center', current: buildingLevelIndex('research-center', '29'), target: buildingLevelIndex('research-center', '30') },
    ];
    const off = calculatePlan(items, NO_AUTO, emptySpeeds(), NOINV);
    const on = calculatePlan(items, AUTO, emptySpeeds(), NOINV);
    expect(off.items.filter((i) => i.kind === 'building')).toHaveLength(1);
    expect(on.items.filter((i) => i.kind === 'building').length).toBeGreaterThan(1);
    expect(on.items.some((i) => i.kind === 'building' && i.autoAdded)).toBe(true);
    expect(on.steps.length).toBeGreaterThan(off.steps.length);
  });

  it('autoResearch adds the feeder research required by the first level', () => {
    const items: PlanItem[] = [{ kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 }];
    const on = calculatePlan(items, AUTO, emptySpeeds(), NOINV);
    const feeder = on.items.find((i) => i.kind === 'research' && i.researchId === 'special-defensive-training-i');
    expect(feeder).toBeTruthy();
    if (feeder?.kind === 'research') expect(feeder.target).toBeGreaterThanOrEqual(1);
    const off = calculatePlan(items, NO_AUTO, emptySpeeds(), NOINV);
    expect(off.items.filter((i) => i.kind === 'research')).toHaveLength(1);
    expect(off.externalRequirements.some((e) => e.type === 'research' && e.id === 'special-defensive-training-i')).toBe(true);
  });

  it('prerequisite steps are ordered before dependent steps', () => {
    const items: PlanItem[] = [{ kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 }];
    const r = calculatePlan(items, AUTO, emptySpeeds(), NOINV);
    const feederIdx = r.steps.findIndex((s) => s.refId === 'special-defensive-training-i');
    const mainIdx = r.steps.findIndex((s) => s.refId === 'assaut-techniques-i');
    expect(feederIdx).toBeGreaterThanOrEqual(0);
    expect(feederIdx).toBeLessThan(mainIdx);
  });
});

describe('research', () => {
  it('sums per-level costs/time/power across the range', () => {
    const item = CALC_RESEARCH.find((r) => r.id === 'assaut-techniques-i')!;
    const r = calculatePlan([{ kind: 'research', researchId: item.id, current: 0, target: 3 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.steps).toHaveLength(3);
    expect(r.resources).toEqual(costOf(item.levels.flatMap((l) => l.cost)));
    expect(r.power).toBe(item.levels.reduce((a, l) => a + l.power, 0));
    expect(r.time.research.baseSeconds).toBe(item.levels.reduce((a, l) => a + l.timeSeconds, 0));
  });

  it('reports cumulative stat gains between current and target', () => {
    const full = calculatePlan([{ kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 3 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(full.bonusGains['troops-lethality']?.delta).toBeCloseTo(1.5);
    const partial = calculatePlan([{ kind: 'research', researchId: 'assaut-techniques-i', current: 1, target: 3 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(partial.bonusGains['troops-lethality']?.delta).toBeCloseTo(1.0);
  });
});

describe('speeds and speedups', () => {
  const items: PlanItem[] = [{ kind: 'building', buildingId: 'furnace', current: buildingLevelIndex('furnace', '29'), target: buildingLevelIndex('furnace', '30') }];

  it('applies percent as base / (1 + pct/100)', () => {
    const base = furnace.levels[buildingLevelIndex('furnace', '30')].timeSeconds;
    const r = calculatePlan(items, NO_AUTO, speeds({ building: 50 }), NOINV);
    expect(r.time.building.baseSeconds).toBe(base);
    expect(r.time.building.boostedSeconds).toBeCloseTo(base / 1.5);
  });

  it('subtracts speedup seconds after percent and floors at zero with excess reported', () => {
    const base = furnace.levels[buildingLevelIndex('furnace', '30')].timeSeconds;
    const r = calculatePlan(items, NO_AUTO, speeds({ building: 100 }, { building: base }), NOINV);
    expect(r.time.building.afterSpeedupSeconds).toBe(0);
    expect(r.time.building.speedupUsedSeconds).toBeCloseTo(base / 2);
    expect(r.time.building.speedupExcessSeconds).toBeCloseTo(base - base / 2);
  });

  it('keeps building/research/training speeds separate', () => {
    const mixed: PlanItem[] = [
      ...items,
      { kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 1 },
      { kind: 'troop', troopId: 'infantry', mode: 'train', tier: 1, count: 10 },
    ];
    const r = calculatePlan(mixed, NO_AUTO, speeds({ building: 100 }), NOINV);
    expect(r.time.building.boostedSeconds).toBeCloseTo(r.time.building.baseSeconds / 2);
    expect(r.time.research.boostedSeconds).toBe(r.time.research.baseSeconds);
    expect(r.time.training.boostedSeconds).toBe(r.time.training.baseSeconds);
  });
});

describe('inventory comparison', () => {
  it('marks sufficient/missing resources against inventory', () => {
    const items: PlanItem[] = [{ kind: 'building', buildingId: 'furnace', current: buildingLevelIndex('furnace', '29'), target: buildingLevelIndex('furnace', '30') }];
    const need = costOf(furnace.levels[buildingLevelIndex('furnace', '30')].cost);
    const inv = { ...need, wood: (need.wood ?? 0) - 1 };
    const r = calculatePlan(items, NO_AUTO, emptySpeeds(), inv);
    const wood = r.resourceRows.find((x) => x.itemId === 'wood')!;
    expect(wood.sufficient).toBe(false);
    expect(wood.missing).toBe(1);
    expect(wood.progress).toBeLessThan(1);
    expect(r.resourceRows.filter((x) => x.itemId !== 'wood').every((x) => x.sufficient)).toBe(true);
  });
});

describe('troops: training vs promotion', () => {
  it('training multiplies per-troop cost, time and power by count', () => {
    const r = calculatePlan([{ kind: 'troop', troopId: 'infantry', mode: 'train', tier: 1, count: 10 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.resources['meat']).toBe(36 * 10);
    expect(r.time.training.baseSeconds).toBe(12 * 10);
    expect(r.power).toBe(3 * 10);
  });

  it('promotion uses promotionCost (T12 only) and flags the missing dataset time', () => {
    const t12 = CALC_TROOPS.find((t) => t.id === 'infantry')!.tiers.find((x) => x.tier === 12)!;
    const r = calculatePlan([{ kind: 'troop', troopId: 'infantry', mode: 'promote', tier: 12, sourceTier: 11, count: 10 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.resources).toEqual(costOf((t12.promotionCost ?? []).map((c) => ({ itemId: c.itemId, amount: c.amount * 10 }))));
    expect(r.steps[0].baseSeconds).toBeNull();
    expect(r.warnings.some((w) => w.code === 'promotion-time-missing')).toBe(true);
    // promotion cost must not silently include full training cost of T12
    const trainCost = costOf(t12.cost);
    expect(r.resources['meat']).not.toBe((trainCost.meat ?? 0) * 10);
  });

  it('promotion to a tier without dataset promotionCost warns instead of inventing a cost', () => {
    const r = calculatePlan([{ kind: 'troop', troopId: 'infantry', mode: 'promote', tier: 5, sourceTier: 4, count: 100 }], NO_AUTO, emptySpeeds(), NOINV);
    expect(r.warnings.some((w) => w.code === 'promotion-cost-missing')).toBe(true);
    expect(Object.keys(r.resources)).toHaveLength(0);
  });
});

describe('combined plan', () => {
  it('totals a mixed building + research + troop plan exactly once per level', () => {
    const items: PlanItem[] = [
      { kind: 'building', buildingId: 'furnace', current: buildingLevelIndex('furnace', '29'), target: buildingLevelIndex('furnace', '30') },
      { kind: 'building', buildingId: 'embassy', current: buildingLevelIndex('embassy', '28'), target: buildingLevelIndex('embassy', '30') },
      { kind: 'research', researchId: 'assaut-techniques-i', current: 0, target: 2 },
      { kind: 'troop', troopId: 'lancer', mode: 'train', tier: 10, count: 100 },
    ];
    const r = calculatePlan(items, NO_AUTO, emptySpeeds(), NOINV);
    const embassy = CALC_BUILDINGS.find((b) => b.id === 'embassy')!;
    const embassySteps = r.steps.filter((s) => s.refId === 'embassy').map((s) => s.label);
    expect(embassySteps).toEqual(['29', '30']);
    expect(r.resources['meat']).toBeGreaterThan(0);
    expect(r.steps).toHaveLength(embassySteps.length + 1 + 2 + 1);
    expect(embassy.levels.length).toBeGreaterThan(0);
    // With auto-prerequisites the same plan can only grow (never fewer steps).
    const auto = calculatePlan(items, AUTO, emptySpeeds(), NOINV);
    expect(auto.steps.length).toBeGreaterThanOrEqual(r.steps.length);
    expect(auto.steps.filter((s) => s.refId === 'embassy').map((s) => s.label)).toEqual(['29', '30']);
  });
});

describe('formatting helpers', () => {
  it('formats durations compactly in both languages', () => {
    expect(formatDuration(90061, 'en')).toBe('1d 1h 1m 1s');
    expect(formatDuration(90061, 'ar')).toBe('1 يوم 1 س 1 د 1 ث');
    expect(formatDuration(0, 'en')).toBe('0s');
    expect(formatDuration(59, 'en')).toBe('59s');
  });

  it('parses non-negative integers and percents defensively', () => {
    expect(parseNonNegativeInt('1,234')).toBe(1234);
    expect(parseNonNegativeInt('-5')).toBe(5);
    expect(parseNonNegativeInt('abc')).toBe(0);
    expect(parsePercent('12.5')).toBe(12.5);
    expect(parsePercent('')).toBe(0);
  });
});
