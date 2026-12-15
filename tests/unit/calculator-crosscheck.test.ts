// @ts-nocheck -- uses node:fs/path/process under Vitest only; the app tsconfig intentionally ships no @types/node.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS } from '../../src/data/calculatorData';

// Final-audit cross-check: the generated calculator dataset must reproduce the
// pinned raw MIT dataset (whiteout-survival-data@0.12.0) exactly, entry by
// entry. This guards the generator, independently of engine summation tests.

// import.meta.url is unreliable under the jsdom test environment; the
// vitest working directory is the project root, so resolve from there.
const readRaw = (rel: string) =>
  JSON.parse(readFileSync(join(process.cwd(), 'node_modules/whiteout-survival-data/data', rel), 'utf8'));

const pairs = (entries: ReadonlyArray<{ itemId: string; amount: number }>) =>
  entries.map((c) => `${c.itemId}:${c.amount}`).sort();
const rawPairs = (entries: ReadonlyArray<{ itemId: string; count?: number; amount?: number }>) =>
  entries.map((c) => `${c.itemId}:${c.count ?? c.amount ?? 0}`).sort();

interface RawBuildingLevel {
  label: string; buildTimeSeconds: number; power: number;
  cost: Array<{ itemId: string; count: number }>;
  prerequisites?: unknown[];
}
interface RawBuilding { id: string; levels: RawBuildingLevel[] }
interface RawResearchLevel {
  cost: Array<{ itemId: string; amount: number }>; researchTimeSeconds: number; power: number;
  bonus: Array<{ statKey: string; totalAmount: number }>;
}
interface RawResearch { id: string; levels: RawResearchLevel[] }
interface RawTroopTier {
  tier: number; power: number; trainingTimeSeconds: number;
  cost: Array<{ itemId: string; amount: number }>;
  promotionCost?: Array<{ itemId: string; amount: number }>;
}
interface RawTroop { id: string; tiers: RawTroopTier[] }

describe('cross-check vs pinned raw dataset', () => {
  it('buildings: every level label/time/power/cost/prereq-count matches raw', () => {
    const raw = readRaw('chief/buildings.json') as RawBuilding[];
    expect(CALC_BUILDINGS.length).toBe(raw.length);
    const byId = new Map(CALC_BUILDINGS.map((b) => [b.id, b]));
    for (const rb of raw) {
      const cb = byId.get(rb.id);
      expect(cb, `missing building ${rb.id}`).toBeTruthy();
      expect(cb!.levels.length).toBe(rb.levels.length);
      rb.levels.forEach((rl, i) => {
        const cl = cb!.levels[i];
        expect(cl.label).toBe(rl.label);
        expect(cl.timeSeconds).toBe(rl.buildTimeSeconds);
        expect(cl.power).toBe(rl.power);
        expect(pairs(cl.cost)).toEqual(rawPairs(rl.cost));
        expect(cl.prereqs.length).toBe((rl.prerequisites ?? []).length);
      });
    }
  });

  it('research: every level cost/time/power/bonus matches raw', () => {
    const raw = readRaw('chief/research.json') as RawResearch[];
    expect(CALC_RESEARCH.length).toBe(raw.length);
    const byId = new Map(CALC_RESEARCH.map((r) => [r.id, r]));
    const heliosUnlocks: string[] = [];
    for (const rr of raw) {
      const cr = byId.get(rr.id);
      expect(cr, `missing research ${rr.id}`).toBeTruthy();
      for (const rl of rr.levels) {
        for (const b of rl.bonus) if (!b.statKey || b.totalAmount == null) heliosUnlocks.push(rr.id);
      }
      expect(cr!.levels.length).toBe(rr.levels.length);
      rr.levels.forEach((rl, i) => {
        const cl = cr!.levels[i];
        expect(pairs(cl.cost)).toEqual(rawPairs(rl.cost));
        expect(cl.timeSeconds).toBe(rl.researchTimeSeconds);
        expect(cl.power).toBe(rl.power);
        // Three raw bonus entries are unlock texts without statKey/totalAmount
        // (helios-* T11 unlocks); the generator coerces them to ''/0 and the
        // engine ignores empty statKeys, so compare only keyed numeric bonuses.
        const calcBonus = cl.bonus.filter((b) => b.statKey).map((b) => `${b.statKey}:${b.totalAmount}`).sort();
        const rawBonus = rl.bonus.filter((b) => b.statKey).map((b) => `${b.statKey}:${b.totalAmount}`).sort();
        expect(calcBonus).toEqual(rawBonus);
      });
    }
    // The keyless-bonus exception must stay exactly the three Helios unlocks.
    expect(heliosUnlocks.sort()).toEqual(['helios-infantry', 'helios-lancer', 'helios-marksman']);
  });

  it('troops: tiers/power/time/cost match raw; promotionCost exists only on T12', () => {
    const raw = readRaw('chief/troops.json') as RawTroop[];
    expect(CALC_TROOPS.length).toBe(raw.length);
    const byId = new Map(CALC_TROOPS.map((t) => [t.id, t]));
    for (const rt of raw) {
      const ct = byId.get(rt.id);
      expect(ct, `missing troop ${rt.id}`).toBeTruthy();
      expect(ct!.tiers.length).toBe(rt.tiers.length);
      rt.tiers.forEach((rtier, i) => {
        const ctier = ct!.tiers[i];
        expect(ctier.tier).toBe(rtier.tier);
        expect(ctier.power).toBe(rtier.power);
        expect(ctier.timeSeconds).toBe(rtier.trainingTimeSeconds);
        expect(pairs(ctier.cost)).toEqual(rawPairs(rtier.cost));
        if (rtier.promotionCost) {
          expect(ctier.promotionCost).toBeTruthy();
          expect(pairs(ctier.promotionCost ?? [])).toEqual(rawPairs(rtier.promotionCost));
        } else {
          expect(ctier.promotionCost ?? null).toBeFalsy();
        }
      });
      expect(rt.tiers.filter((t) => t.promotionCost).map((t) => t.tier)).toEqual([12]);
    }
  });

  it('furnace levels 1-6 match the community wiki reference values', () => {
    // Tier-2 reference (whiteoutsurvival.wiki/building/furnace): cumulative power.
    const expected = [
      { label: '1', cost: { wood: 2000 }, time: 0, power: 2000 },
      { label: '2', cost: { wood: 180 }, time: 6, power: 3800 },
      { label: '3', cost: { wood: 805 }, time: 60, power: 6500 },
      { label: '4', cost: { wood: 1800, coal: 360 }, time: 180, power: 10100 },
      { label: '5', cost: { wood: 7600, coal: 1500 }, time: 600, power: 15500 },
      { label: '6', cost: { wood: 19000, coal: 3800, iron: 960 }, time: 1800, power: 23600 },
    ];
    const furnace = CALC_BUILDINGS.find((b) => b.id === 'furnace')!;
    expected.forEach((e, i) => {
      expect(furnace.levels[i].label).toBe(e.label);
      expect(furnace.levels[i].timeSeconds).toBe(e.time);
      expect(furnace.levels[i].power).toBe(e.power);
      const got = Object.fromEntries(furnace.levels[i].cost.map((c) => [c.itemId, c.amount]));
      expect(got).toEqual(e.cost);
    });
  });

  it('only Hero Hall remains unresolved among building prerequisites', () => {
    const unresolved = new Set<string>();
    for (const b of CALC_BUILDINGS) {
      for (const l of b.levels) {
        for (const p of l.prereqs) {
          if (!p.buildingId || p.levelIndex == null) unresolved.add(p.buildingName);
        }
      }
    }
    // Shelter 1/Shelter 3/Hunters' Hut variants normalize to real buildings;
    // Hero Hall has no levels in the pinned dataset, so it stays display-only.
    expect([...unresolved]).toEqual(['Hero Hall']);
  });
});
