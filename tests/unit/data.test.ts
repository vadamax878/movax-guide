import { describe, it, expect } from 'vitest';
import { HEROES } from '../../src/data/heroes';
import { GENERATIONS } from '../../src/data/generations';
import { HERO_BY_SLUG } from '../../src/data/heroes';

describe('Data integrity', () => {
  it('contains exactly 71 heroes', () => {
    expect(HEROES.length).toBe(71);
  });

  it('contains exactly 19 generations', () => {
    expect(GENERATIONS.length).toBe(19);
  });

  it('every hero has a unique slug', () => {
    const slugs = HEROES.map((h) => h.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every hero is lookup-able by slug', () => {
    HEROES.forEach((h) => {
      expect(HERO_BY_SLUG.get(h.slug)).toEqual(h);
    });
  });

  it('generations are numbered 1 to 19', () => {
    const nums = GENERATIONS.map((g) => g.number).sort((a, b) => a - b);
    expect(nums).toEqual(Array.from({ length: 19 }, (_, i) => i + 1));
  });

  it('every hero belongs to a known generation', () => {
    const genNums = new Set(GENERATIONS.map((g) => g.number));
    HEROES.forEach((h) => {
      expect(genNums.has(h.generation)).toBe(true);
    });
  });

  it('generation 1 has 17 heroes, later generations have 3', () => {
    const gen1 = HEROES.filter((h) => h.generation === 1).length;
    const others = HEROES.filter((h) => h.generation > 1);
    expect(gen1).toBe(17);
    others.forEach((h) => {
      const count = HEROES.filter((x) => x.generation === h.generation).length;
      expect(count).toBe(3);
    });
  });
});
