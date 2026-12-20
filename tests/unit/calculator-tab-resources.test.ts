import { describe, it, expect } from 'vitest';
import {
  calculatePlan, buildingLevelIndex,
  type PlanSettings, type SpeedSettings,
} from '../../src/calc/engine';
import { CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS } from '../../src/data/calculatorData';
import {
  P2_CHIEF_GEAR_STEPS, P2_CHARM_STEPS, P2_PETS, P2_EXPERTS, P2_HEROES,
} from '../../src/data/calculatorData2';
import { HERO_GEAR_PIECE_BY_KEY } from '../../src/calc/engine';
import { HERO_INDEX_BY_ID } from '../../src/data/heroIndex';

const NO_AUTO: PlanSettings = { autoBuildings: false, autoResearch: false, assumedCurrent: 'first' };
const NOINV: Record<string, number> = {};
const speeds = (): SpeedSettings => ({ percent: { building: 0, research: 0, training: 0 }, speedupSeconds: { building: 0, research: 0, training: 0 } });

// Sum a step-cost list into a plain map, mirroring the test helper in engine tests.
const costOf = (entries: ReadonlyArray<{ itemId: string; amount: number }>) =>
  entries.reduce<Record<string, number>>((acc, c) => { acc[c.itemId] = (acc[c.itemId] ?? 0) + c.amount; return acc; }, {});

const furnace = CALC_BUILDINGS.find((b) => b.id === 'furnace')!;
const infantry = CALC_TROOPS.find((t) => t.id === 'infantry')!;
const assaut = CALC_RESEARCH.find((r) => r.id === 'assaut-techniques-i')!;

describe('resourcesByKind keys match each plan item kind (the "no resources for this section" root cause)', () => {
  it('building plan populates resourcesByKind.building', () => {
    const cur = buildingLevelIndex('furnace', '29'); const tgt = buildingLevelIndex('furnace', '30');
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current: cur, target: tgt }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['building']).toBeTruthy();
    expect(Object.keys(r.resourcesByKind['building']!).length).toBeGreaterThan(0);
    expect(r.resourcesByKind['building']['wood']).toBeGreaterThan(0);
  });

  it('research plan populates resourcesByKind.research', () => {
    const r = calculatePlan([{ kind: 'research', researchId: assaut.id, current: 0, target: 3 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['research']).toBeTruthy();
    expect(Object.keys(r.resourcesByKind['research']!).length).toBeGreaterThan(0);
    expect(r.resourcesByKind['research']['meat']).toBeGreaterThan(0);
  });

  it('troop plan populates resourcesByKind.troop', () => {
    const tier = infantry.tiers.find((x) => x.tier === 10)!;
    const r = calculatePlan([{ kind: 'troop', troopId: 'infantry', mode: 'train', tier: 10, count: 100 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['troop']).toBeTruthy();
    expect(Object.keys(r.resourcesByKind['troop']!).length).toBeGreaterThan(0);
    expect(r.resourcesByKind['troop']['meat']).toBe(tier.cost.find((c) => c.itemId === 'meat')!.amount * 100);
  });

  it('crystal (furnace FC) plan populates resourcesByKind.building with fire crystals', () => {
    const cur = buildingLevelIndex('furnace', '30'); const tgt = buildingLevelIndex('furnace', 'FC 1');
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current: cur, target: tgt }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['building']).toBeTruthy();
    expect((r.resourcesByKind['building']!['fire-crystal'] ?? 0) + (r.resourcesByKind['building']!['refined-fire-crystal'] ?? 0)).toBeGreaterThan(0);
  });

  it('chiefGear plan populates resourcesByKind.chiefGear', () => {
    const r = calculatePlan([{ kind: 'chiefGear', slotId: 'cap', current: 0, target: 1 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['chiefGear']).toBeTruthy();
    expect(Object.keys(r.resourcesByKind['chiefGear']!).length).toBeGreaterThan(0);
    const step = P2_CHIEF_GEAR_STEPS.find((s) => s.id === 'common-star-0')!;
    expect(r.resourcesByKind['chiefGear']['hardened-alloy']).toBe(step.cost.find((c) => c.itemId === 'hardened-alloy')!.amount);
    expect(r.resourcesByKind['chiefGear']['polishing-solution']).toBe(step.cost.find((c) => c.itemId === 'polishing-solution')!.amount);
  });

  it('charm plan populates resourcesByKind.charm', () => {
    const r = calculatePlan([{ kind: 'charm', charmId: 'infantry', current: 0, target: 1 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['charm']).toBeTruthy();
    const step = P2_CHARM_STEPS.find((s) => s.id === 'level-1')!;
    expect(r.resourcesByKind['charm']['charm-guide']).toBe(step.cost.find((c) => c.itemId === 'charm-guide')!.amount);
    expect(r.resourcesByKind['charm']['charm-design']).toBe(step.cost.find((c) => c.itemId === 'charm-design')!.amount);
  });

  it('heroGear plan populates resourcesByKind.heroGear', () => {
    const r = calculatePlan([{ kind: 'heroGear', heroId: 'smith', slotId: 'goggles', troopType: 'infantry', track: 'enhancement', current: 0, target: 1 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['heroGear']).toBeTruthy();
    expect((r.resourcesByKind['heroGear']!['enhancement-xp'] ?? 0)).toBeGreaterThan(0);
    const piece = HERO_GEAR_PIECE_BY_KEY.get('goggles:infantry')!;
    expect(piece.levels[1].combat).toBeGreaterThan(piece.levels[0].combat);
  });

  it('pet plan populates resourcesByKind.pet', () => {
    const pet = P2_PETS.find((p) => p.id === 'cave-hyena')!;
    const r = calculatePlan([{ kind: 'pet', petId: 'cave-hyena', current: 0, target: 2 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['pet']).toBeTruthy();
    // completing levels 1 and 2 (indices 0 and 1): food 0 + 150 = 150
    expect((r.resourcesByKind['pet']!['pet-food'] ?? 0)).toBe(pet.levels[0].food + pet.levels[1].food);
  });

  it('expert plan populates resourcesByKind.expert', () => {
    const ex = P2_EXPERTS.find((e) => e.id === 'cyrille')!;
    const r = calculatePlan([{ kind: 'expert', expertId: 'cyrille', current: 0, target: 1 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['expert']).toBeTruthy();
    expect((r.resourcesByKind['expert']!['expert-affinity'] ?? 0)).toBe(ex.affinity[0].required);
  });

  it('heroStar plan populates resourcesByKind.heroStar', () => {
    const hero = P2_HEROES.find((h) => h.id === 'smith')!;
    const r = calculatePlan([{ kind: 'heroStar', heroId: 'smith', current: 0, target: 1 }], NO_AUTO, speeds(), NOINV);
    expect(r.resourcesByKind['heroStar']).toBeTruthy();
    expect((r.resourcesByKind['heroStar']!['hero-shard:smith'] ?? 0)).toBe(hero.steps[0].shards);
  });
});

describe('resourceRows reflect real inventory (have / missing / sufficient)', () => {
  it('building plan: inventory covers need => sufficient, missing 0', () => {
    const cur = buildingLevelIndex('furnace', '29'); const tgt = buildingLevelIndex('furnace', '30');
    const need = costOf(furnace.levels[tgt].cost);
    const inv: Record<string, number> = {};
    for (const [k, v] of Object.entries(need)) inv[k] = v; // exactly enough
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current: cur, target: tgt }], NO_AUTO, speeds(), inv);
    for (const row of r.resourceRows) {
      expect(row.have).toBe(need[row.itemId] ?? 0);
      expect(row.missing).toBe(0);
      expect(row.sufficient).toBe(true);
      expect(row.progress).toBe(1);
    }
  });

  it('building plan: partial inventory => missing > 0, not sufficient', () => {
    const cur = buildingLevelIndex('furnace', '29'); const tgt = buildingLevelIndex('furnace', '30');
    const need = costOf(furnace.levels[tgt].cost);
    const wood = need['wood'] ?? 0;
    const inv = { wood: Math.floor(wood / 2) };
    const r = calculatePlan([{ kind: 'building', buildingId: 'furnace', current: cur, target: tgt }], NO_AUTO, speeds(), inv);
    const row = r.resourceRows.find((x) => x.itemId === 'wood')!;
    expect(row.have).toBe(Math.floor(wood / 2));
    expect(row.missing).toBe(Math.ceil(wood / 2));
    expect(row.sufficient).toBe(false);
  });

  it('empty plan => no resource rows (the only legitimate "no resources" state)', () => {
    const r = calculatePlan([], NO_AUTO, speeds(), NOINV);
    expect(r.resourceRows).toEqual([]);
    expect(Object.keys(r.resources).length).toBe(0);
  });
});

describe('HERO_INDEX cross-reference used by heroGear/heroes tabs resolves', () => {
  it('smith hero exists in heroIndex for the heroes tab', () => {
    expect(HERO_INDEX_BY_ID.has('smith')).toBe(true);
  });
});
