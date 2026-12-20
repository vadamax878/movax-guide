import { describe, it, expect } from 'vitest';
import { HEROES } from '../../src/data/heroes';
import { HERO_INDEX, SITE_COUNTS } from '../../src/data/heroIndex';
import { P2_PETS, P2_EXPERTS } from '../../src/data/calculatorData2';
import { PETS_LIB, EXPERTS_LIB } from '../../src/data/sections';
import { EXPERTS } from '../../src/data/experts';
import { EVENTS } from '../../src/data/events';

describe('lightweight index parity', () => {
  it('HERO_INDEX matches HEROES exactly for all summary fields', () => {
    expect(HERO_INDEX.length).toBe(HEROES.length);
    for (let i = 0; i < HEROES.length; i += 1) {
      const h = HEROES[i]!;
      const idx = HERO_INDEX[i]!;
      expect(idx).toEqual({
        id: h.id,
        slug: h.slug,
        name: h.name,
        nameAr: h.nameAr,
        generation: h.generation,
        troopClass: h.troopClass,
        rarity: h.rarity,
        hasInvestment: Boolean(h.investment),
        hasStandout: Boolean(h.standsOut),
        hasFormations: Boolean(h.formations && h.formations.length > 0),
        hasNameVerification: Boolean(h.nameVerification),
      });
    }
  });

  it('P2_PETS and P2_EXPERTS names match PETS_LIB and EXPERTS_LIB', () => {
    for (const p of P2_PETS) {
      const lib = PETS_LIB.find((x) => x.id === p.id);
      expect(lib?.name).toBe(p.name);
      expect(lib?.arName).toBe(p.arName);
    }
    for (const e of P2_EXPERTS) {
      const lib = EXPERTS_LIB.find((x) => x.id === e.id);
      expect(lib?.name).toBe(e.name);
      expect(lib?.arName).toBe(e.arName);
    }
  });

  it('SITE_COUNTS matches exact dataset array lengths', () => {
    expect(SITE_COUNTS.pets).toBe(PETS_LIB.length);
    expect(SITE_COUNTS.experts).toBe(EXPERTS.length);
    expect(SITE_COUNTS.events).toBe(EVENTS.length);
  });
});
