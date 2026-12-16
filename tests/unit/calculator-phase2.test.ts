// @ts-nocheck -- uses node:fs/path/process under Vitest only; app tsconfig ships no @types/node.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calculatePlan, emptySpeeds, mergePlan, type PlanItem, type PlanSettings } from '../../src/calc/engine';
import {
  P2_CHIEF_GEAR_STEPS, P2_CHARM_STEPS, P2_PETS, P2_EXPERTS, P2_HEROES,
  P2_HG_ENHANCEMENT, P2_HG_EMPOWERMENT, P2_HG_MASTERY, P2_HERO_GEAR_PIECES,
} from '../../src/data/calculatorData2';
import { buildingLevelIndex } from '../../src/calc/engine';

// Phase-2 engine tests: per-system sums, merges, mixed comprehensive plan,
// inventory deficits across systems, plus a full cross-check of the
// generated phase-2 data against the pinned raw MIT dataset.

const NO_AUTO: PlanSettings = { autoBuildings: false, autoResearch: false, assumedCurrent: 'first' };
const calc = (items: PlanItem[], inventory: Record<string, number> = {}) => calculatePlan(items, NO_AUTO, emptySpeeds(), inventory);
const sumCost = (entries: ReadonlyArray<{ cost: ReadonlyArray<{ itemId: string; amount: number }> }>) =>
  entries.reduce<Record<string, number>>((acc, e) => { for (const c of e.cost) acc[c.itemId] = (acc[c.itemId] ?? 0) + c.amount; return acc; }, {});

describe('phase2: chief gear', () => {
  it('sums step materials over the completed-range and applies cumulative power delta', () => {
    const r = calc([{ kind: 'chiefGear', slotId: 'cap', current: 0, target: 2 }]);
    expect(r.resources).toEqual(sumCost(P2_CHIEF_GEAR_STEPS.slice(0, 2)));
    expect(r.power).toBe(P2_CHIEF_GEAR_STEPS[1].powerTotal);
    expect(r.steps.map((s) => s.label)).toEqual(P2_CHIEF_GEAR_STEPS.slice(0, 2).map((s) => s.name));
    expect(r.steps.every((s) => s.category === 'other' && s.baseSeconds === null)).toBe(true);
  });

  it('counts materials separately per piece (two slots double the need)', () => {
    const one = calc([{ kind: 'chiefGear', slotId: 'cap', current: 0, target: 2 }]);
    const two = calc([
      { kind: 'chiefGear', slotId: 'cap', current: 0, target: 2 },
      { kind: 'chiefGear', slotId: 'coat', current: 0, target: 2 },
    ]);
    for (const [k, v] of Object.entries(one.resources)) expect(two.resources[k]).toBe(v * 2);
  });

  it('merges duplicate slot entries into one range without double-counting', () => {
    const merged = mergePlan([
      { kind: 'chiefGear', slotId: 'cap', current: 0, target: 10 },
      { kind: 'chiefGear', slotId: 'cap', current: 5, target: 20 },
    ]);
    expect(merged).toHaveLength(1);
    const r = calc(merged);
    expect(r.steps).toHaveLength(20);
    expect(r.resources).toEqual(sumCost(P2_CHIEF_GEAR_STEPS.slice(0, 20)));
  });
});

describe('phase2: charms', () => {
  it('full 1..75 ladder cost equals the sum of every step', () => {
    const r = calc([{ kind: 'charm', charmId: 'infantry', current: 0, target: 75 }]);
    expect(r.steps).toHaveLength(75);
    expect(r.resources).toEqual(sumCost(P2_CHARM_STEPS));
    expect(r.power).toBe(P2_CHARM_STEPS[P2_CHARM_STEPS.length - 1].powerTotal);
  });

  it('current equal to target warns and counts nothing', () => {
    const r = calc([{ kind: 'charm', charmId: 'lancer', current: 10, target: 10 }]);
    expect(r.steps).toHaveLength(0);
    expect(r.warnings.some((w) => w.code === 'empty-range')).toBe(true);
  });
});

describe('phase2: hero gear tracks', () => {
  it('enhancement 0..100 sums XP and cumulative power', () => {
    const r = calc([{ kind: 'heroGear', heroId: 'jeronimo', slotId: 'goggles', troopType: 'infantry', track: 'enhancement', current: 0, target: 100 }]);
    expect(r.resources).toEqual(sumCost(P2_HG_ENHANCEMENT));
    expect(r.power).toBe(P2_HG_ENHANCEMENT[99].power);
  });

  it('empowerment partial range sums per-level costs', () => {
    const r = calc([{ kind: 'heroGear', heroId: 'molly', slotId: 'belt', troopType: 'lancer', track: 'empowerment', current: 40, target: 45 }]);
    expect(r.resources).toEqual(sumCost(P2_HG_EMPOWERMENT.slice(40, 45)));
    expect(r.power).toBe(P2_HG_EMPOWERMENT[44].power - P2_HG_EMPOWERMENT[39].power);
  });

  it('mastery contributes statsUp delta, not power', () => {
    const r = calc([{ kind: 'heroGear', heroId: 'molly', slotId: 'belt', troopType: 'lancer', track: 'mastery', current: 0, target: 10 }]);
    expect(r.power).toBe(0);
    expect(r.bonusGains['hg-mastery']?.delta).toBe(P2_HG_MASTERY[9].statsUp);
    expect(r.resources).toEqual(sumCost(P2_HG_MASTERY.slice(0, 10)));
  });

  it('enhancement adds piece stat deltas from the stats table', () => {
    const piece = P2_HERO_GEAR_PIECES.find((p) => p.slot === 'goggles' && p.troopType === 'infantry')!;
    const r = calc([{ kind: 'heroGear', heroId: 'jeronimo', slotId: 'goggles', troopType: 'infantry', track: 'enhancement', current: 10, target: 20 }]);
    const a = piece.levels[9]; const b = piece.levels[19];
    expect(r.bonusGains['hg:goggles:infantry:combat']?.delta).toBe(b.combat - a.combat);
    expect(r.bonusGains['hg:goggles:infantry:health']?.delta).toBe(b.health - a.health);
    expect(r.bonusGains['hg:goggles:infantry:percent']?.delta).toBeCloseTo(b.percent - a.percent);
  });
});

describe('phase2: pets', () => {
  it('sums pet food over the range plus advancement materials at their levels', () => {
    const pet = P2_PETS.find((p) => p.id === 'cave-hyena')!;
    const r = calc([{ kind: 'pet', petId: 'cave-hyena', current: 0, target: 10 }]);
    const food = pet.levels.slice(0, 10).reduce((acc, l) => acc + l.food, 0);
    expect(r.resources['pet-food']).toBe(food);
    expect(r.resources).toMatchObject(sumCost(pet.levels.slice(0, 10)));
    expect(r.power).toBe(pet.levels[9].power);
    expect(r.bonusGains['pet:cave-hyena:attack']?.delta).toBeCloseTo(pet.levels[9].attack);
  });

  it('respects per-pet max levels (mammoth late range)', () => {
    const mammoth = P2_PETS.find((p) => p.id === 'mammoth')!;
    const r = calc([{ kind: 'pet', petId: 'mammoth', current: 90, target: 100 }]);
    expect(r.steps).toHaveLength(10);
    expect(r.power).toBe(mammoth.levels[99].power - mammoth.levels[89].power);
  });

  it('unknown pet warns instead of costing', () => {
    const r = calc([{ kind: 'pet', petId: 'no-such-pet', current: 0, target: 5 }]);
    expect(r.steps).toHaveLength(0);
    expect(r.warnings.some((w) => w.code === 'unknown-ref')).toBe(true);
  });
});

describe('phase2: experts', () => {
  it('sums affinity points and the level-10 advancement cost separately', () => {
    const ex = P2_EXPERTS.find((e) => e.id === 'cyrille')!;
    const r = calc([{ kind: 'expert', expertId: 'cyrille', current: 0, target: 10 }]);
    const affinity = ex.affinity.slice(0, 10).reduce((acc, l) => acc + l.required, 0);
    expect(r.resources['expert-affinity']).toBe(affinity);
    expect(r.resources['expert-advancement']).toBe(5);
    expect(r.power).toBe(ex.affinity[9].power);
    expect(r.bonusGains['expert:cyrille']?.delta).toBeCloseTo(ex.affinity[9].statBonus);
  });

  it('justus has no upstream levelPower: costs/bonus count, power stays 0 (never invented)', () => {
    const justus = P2_EXPERTS.find((e) => e.id === 'justus')!;
    expect(justus.affinity.every((l) => l.power === null)).toBe(true);
    const r = calc([{ kind: 'expert', expertId: 'justus', current: 0, target: 10 }]);
    expect(r.resources['expert-affinity']).toBe(justus.affinity.slice(0, 10).reduce((acc, l) => acc + l.required, 0));
    expect(r.power).toBe(0);
    expect(r.bonusGains['expert:justus']?.delta).toBeCloseTo(justus.affinity[9].statBonus);
  });
});

describe('phase2: hero stars', () => {
  it('star 1 for a legendary costs the dataset tier shards and power delta', () => {
    const hero = P2_HEROES.find((h) => h.id === 'jeronimo')!;
    const r = calc([{ kind: 'heroStar', heroId: 'jeronimo', current: 0, target: 6 }]);
    const shards = hero.steps.slice(0, 6).reduce((acc, s) => acc + s.shards, 0);
    expect(shards).toBe(10);
    expect(r.resources['hero-shard:jeronimo']).toBe(10);
    expect(r.power).toBe(hero.steps[5].power - hero.powerAtZero);
  });

  it('late star segment for a rare hero uses its own shard table', () => {
    const smith = P2_HEROES.find((h) => h.id === 'smith')!;
    const r = calc([{ kind: 'heroStar', heroId: 'smith', current: 24, target: 30 }]);
    expect(r.resources['hero-shard:smith']).toBe(smith.steps.slice(24, 30).reduce((acc, s) => acc + s.shards, 0));
    expect(r.resources['hero-shard:smith']).toBe(600);
    expect(r.steps).toHaveLength(6);
  });

  it('wu-ming has no upstream tierPower: shards count, power stays 0 (never invented)', () => {
    const wu = P2_HEROES.find((h) => h.id === 'wu-ming')!;
    expect(wu.powerAtZero).toBeNull();
    expect(wu.steps.every((s) => s.power === null)).toBe(true);
    const r = calc([{ kind: 'heroStar', heroId: 'wu-ming', current: 0, target: 6 }]);
    expect(r.resources['hero-shard:wu-ming']).toBe(wu.steps.slice(0, 6).reduce((acc, s) => acc + s.shards, 0));
    expect(r.power).toBe(0);
  });
});

describe('phase2: comprehensive mixed plan + unified inventory', () => {
  const mixed: PlanItem[] = [
    { kind: 'building', buildingId: 'furnace', current: buildingLevelIndex('furnace', '29'), target: buildingLevelIndex('furnace', '30') },
    { kind: 'chiefGear', slotId: 'weapon', current: 0, target: 29 },
    { kind: 'charm', charmId: 'marksman', current: 0, target: 20 },
    { kind: 'heroGear', heroId: 'jeronimo', slotId: 'boots', troopType: 'marksman', track: 'enhancement', current: 0, target: 50 },
    { kind: 'pet', petId: 'cave-hyena', current: 0, target: 20 },
    { kind: 'expert', expertId: 'agnes', current: 0, target: 20 },
    { kind: 'heroStar', heroId: 'jeronimo', current: 0, target: 6 },
  ];

  it('aggregates all material families without merging distinct ones', () => {
    const r = calc(mixed);
    expect(r.resources.wood).toBeGreaterThan(0);
    expect(r.resources['hardened-alloy']).toBeGreaterThan(0);
    expect(r.resources['charm-guide']).toBeGreaterThan(0);
    expect(r.resources['enhancement-xp']).toBeGreaterThan(0);
    expect(r.resources['pet-food']).toBeGreaterThan(0);
    expect(r.resources['expert-affinity']).toBeGreaterThan(0);
    expect(r.resources['expert-advancement']).toBeGreaterThan(0);
    expect(r.resources['hero-shard:jeronimo']).toBe(10);
    // phase-2 steps carry no time: totals move only from the building
    const buildingOnly = calc([mixed[0]]);
    expect(r.totalBaseSeconds).toBe(buildingOnly.totalBaseSeconds);
    expect(r.steps.filter((s) => s.category === 'other').length).toBeGreaterThan(100);
  });

  it('inventory deficits work across systems in one stockpile', () => {
    const need = calc(mixed).resources;
    const r = calc(mixed, { 'hardened-alloy': need['hardened-alloy'] ?? 0, 'pet-food': 1 });
    const alloy = r.resourceRows.find((x) => x.itemId === 'hardened-alloy')!;
    expect(alloy.sufficient).toBe(true);
    expect(alloy.missing).toBe(0);
    const food = r.resourceRows.find((x) => x.itemId === 'pet-food')!;
    expect(food.sufficient).toBe(false);
    expect(food.have).toBe(1);
    expect(food.missing).toBe((need['pet-food'] ?? 0) - 1);
  });
});

// --- cross-check generated phase-2 data against the pinned raw dataset ---
const readRaw = (rel: string) =>
  JSON.parse(readFileSync(join(process.cwd(), 'node_modules/whiteout-survival-data/data', rel), 'utf8'));
const pairs = (entries) => entries.map((c) => `${c.itemId}:${c.amount}`).sort();
const rawPairs = (entries) => entries.map((c) => `${c.itemId}:${c.amount ?? c.count ?? 0}`).sort();

describe('phase2 cross-check vs pinned raw dataset', () => {
  it('chief gear + charm ladders match raw order/name/cost/power exactly', () => {
    const gear = readRaw('chief/gear-levels.json').slice().sort((a, b) => a.order - b.order);
    expect(P2_CHIEF_GEAR_STEPS.length).toBe(gear.length);
    gear.forEach((g, i) => {
      const c = P2_CHIEF_GEAR_STEPS[i];
      expect(c.id).toBe(g.id);
      expect(c.name).toBe(g.name);
      expect(pairs(c.cost)).toEqual(rawPairs(g.materials));
      expect(c.powerTotal).toBe(g.powerTotal);
      expect(c.statTotal).toBe(g.statTotalPercent);
    });
    const charms = readRaw('chief/charm-levels.json').slice().sort((a, b) => a.order - b.order);
    expect(P2_CHARM_STEPS.length).toBe(charms.length);
    charms.forEach((g, i) => {
      const c = P2_CHARM_STEPS[i];
      expect(c.id).toBe(g.id);
      expect(pairs(c.cost)).toEqual(rawPairs(g.materials));
      expect(c.powerTotal).toBe(g.powerTotal);
    });
  });

  it('hero gear tracks and piece stats match raw', () => {
    const enh = readRaw('chief/hero-gear-enhancement.json');
    expect(P2_HG_ENHANCEMENT.length).toBe(enh.length);
    enh.forEach((x, i) => {
      expect(P2_HG_ENHANCEMENT[i].level).toBe(x.level);
      expect(pairs(P2_HG_ENHANCEMENT[i].cost)).toEqual(rawPairs(x.cost));
      expect(P2_HG_ENHANCEMENT[i].power).toBe(x.power);
    });
    const emp = readRaw('chief/hero-gear-empowerment.json');
    expect(P2_HG_EMPOWERMENT.length).toBe(emp.length);
    emp.forEach((x, i) => {
      expect(pairs(P2_HG_EMPOWERMENT[i].cost)).toEqual(rawPairs(x.cost));
      expect(P2_HG_EMPOWERMENT[i].power).toBe(x.power);
    });
    const mas = readRaw('chief/hero-gear-mastery-forging.json');
    expect(P2_HG_MASTERY.length).toBe(mas.length);
    mas.forEach((x, i) => {
      expect(pairs(P2_HG_MASTERY[i].cost)).toEqual(rawPairs(x.cost));
      expect(P2_HG_MASTERY[i].statsUp).toBe(x.statsUpPercent);
    });
    const pieces = readRaw('chief/hero-gear-stats.json');
    expect(P2_HERO_GEAR_PIECES.length).toBe(pieces.length);
    for (const rp of pieces) {
      const cp = P2_HERO_GEAR_PIECES.find((p) => p.id === rp.id)!;
      expect(cp).toBeTruthy();
      expect(cp.levels.length).toBe(rp.levels.length);
      rp.levels.forEach((l, i) => {
        expect(cp.levels[i].combat).toBe(l.combatStat);
        expect(cp.levels[i].health).toBe(l.health);
        expect(cp.levels[i].percent).toBe(l.percentStat);
      });
    }
  });

  it('pets, experts, hero shard steps and weapon powers match raw', () => {
    const pets = readRaw('chief/pets.json');
    expect(P2_PETS.length).toBe(pets.length);
    for (const rp of pets) {
      const cp = P2_PETS.find((p) => p.id === rp.id)!;
      expect(cp.levels.length).toBe(rp.levels.length);
      rp.levels.forEach((l, i) => {
        expect(cp.levels[i].food).toBe(l.petFoodCost);
        expect(pairs(cp.levels[i].cost)).toEqual(rawPairs(l.advancementMaterials ?? []));
        expect(cp.levels[i].power).toBe(l.troopsPower.value);
        expect(cp.levels[i].attack).toBe(l.troopAttack.value);
        expect(cp.levels[i].defense).toBe(l.troopDefense.value);
      });
    }
    const experts = readRaw('chief/experts.json');
    expect(P2_EXPERTS.length).toBe(experts.length);
    for (const re of experts) {
      const ce = P2_EXPERTS.find((e) => e.id === re.id)!;
      expect(ce.affinity.length).toBe(re.affinityLevels.length);
      re.affinityLevels.forEach((l, i) => {
        expect(ce.affinity[i].required).toBe(l.affinityRequired);
        expect(ce.affinity[i].advancement).toBe(l.advancementCost ?? null);
        expect(ce.affinity[i].statBonus).toBe(l.statBonus);
        expect(ce.affinity[i].power).toBe(l.levelPower ?? null);
      });
    }
    const heroes = readRaw('chief/heroes.json');
    expect(P2_HEROES.length).toBe(heroes.length);
    let weaponCount = 0;
    for (const rh of heroes) {
      const ch = P2_HEROES.find((h) => h.id === rh.id)!;
      expect(ch).toBeTruthy();
      if (rh.exclusiveWeapon) weaponCount++;
      expect(ch.weapon == null).toBe(!rh.exclusiveWeapon);
      if (rh.exclusiveWeapon) {
        expect(ch.weapon.powers).toEqual(rh.exclusiveWeapon.levels.map((l) => l.power));
      }
      const flat = [];
      for (const sc of rh.shardCosts) sc.tierCosts.forEach((shards, ti) => flat.push({ star: sc.star, tier: ti + 1, shards, power: sc.tierPower?.[ti] ?? null }));
      expect(ch.steps).toEqual(flat);
      expect(ch.powerAtZero).toBe(rh.powerAtStarZero ?? null);
    }
    expect(weaponCount).toBe(52);
  });
});
