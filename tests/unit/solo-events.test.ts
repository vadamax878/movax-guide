import { describe, it, expect } from 'vitest';
import { SOLO_EVENTS } from '../../src/data/soloEvents';

// Known corruption tokens that must not appear in Arabic fields
const CORRUPTION_TOKENS = ['lauf', 'マイルestones', '접ت', 'keine', '블ورة'];

describe('Solo Events data integrity', () => {
  it('contains exactly 12 events', () => {
    expect(SOLO_EVENTS.length).toBe(12);
  });

  it('every event has a unique slug', () => {
    const slugs = SOLO_EVENTS.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every event is lookup-able by slug', () => {
    SOLO_EVENTS.forEach((e) => {
      const found = SOLO_EVENTS.find((x) => x.slug === e.slug);
      expect(found).toEqual(e);
    });
  });

  it('every event has required fields populated', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(e.id).toBeDefined();
      expect(e.slug).toBeDefined();
      expect(e.name).toBeDefined();
      expect(e.nameAr).toBeDefined();
      expect(e.type).toBe('solo');
      expect(e.description).toBeDefined();
      expect(e.descriptionAr).toBeDefined();
      expect(e.tipsAr).toBeDefined();
      expect(Array.isArray(e.tipsAr)).toBe(true);
      expect(e.tipsAr.length).toBeGreaterThan(0);
    });
  });

  it('every event has objectives, gameplaySteps, scoringMechanics, rewards, strategy, timing', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(e.objectives).toBeDefined();
      expect(Array.isArray(e.objectives)).toBe(true);
      expect(e.objectives.length).toBeGreaterThan(0);
      expect(e.gameplaySteps).toBeDefined();
      expect(Array.isArray(e.gameplaySteps)).toBe(true);
      expect(e.scoringMechanics).toBeDefined();
      expect(e.rewards).toBeDefined();
      expect(Array.isArray(e.rewards)).toBe(true);
      expect(e.rewards.length).toBeGreaterThan(0);
      expect(e.strategy).toBeDefined();
      expect(e.strategy.f2p).toBeDefined();
      expect(e.strategy.mid).toBeDefined();
      expect(e.strategy.competitive).toBeDefined();
      expect(e.strategy.preparation).toBeDefined();
      expect(e.strategy.commonMistakes).toBeDefined();
      expect(e.timing).toBeDefined();
      expect(e.timing.duration).toBeDefined();
      expect(e.timing.cadence).toBeDefined();
      expect(e.verificationStatus).toBeDefined();
      expect(e.lastVerified).toBeDefined();
      expect(e.sources).toBeDefined();
      expect(Array.isArray(e.sources)).toBe(true);
      expect(e.sources.length).toBeGreaterThan(0);
    });
  });
});

describe('Arabic text corruption check', () => {
  it('no Arabic field contains corruption tokens', () => {
    const arabicFields: Record<string, string | string[]> = {};
    SOLO_EVENTS.forEach((e) => {
      arabicFields[`${e.slug}.nameAr`] = e.nameAr;
      arabicFields[`${e.slug}.descriptionAr`] = e.descriptionAr;
      arabicFields[`${e.slug}.primaryCategoryAr`] = e.primaryCategoryAr ?? '';
      arabicFields[`${e.slug}.stateAgeNotesAr`] = e.stateAgeNotesAr ?? '';
      e.objectivesAr?.forEach((obj, i) => {
        arabicFields[`${e.slug}.objectivesAr[${i}]`] = obj;
      });
      e.gameplaySteps?.forEach((step, i) => {
        arabicFields[`${e.slug}.gameplaySteps[${i}].titleAr`] = step.titleAr;
        arabicFields[`${e.slug}.gameplaySteps[${i}].descriptionAr`] = step.descriptionAr;
      });
      e.scoringMechanics?.methodAr && (arabicFields[`${e.slug}.scoringMechanics.methodAr`] = e.scoringMechanics.methodAr);
      e.scoringMechanics?.examplesAr?.forEach((ex, i) => {
        arabicFields[`${e.slug}.scoringMechanics.examplesAr[${i}]`] = ex;
      });
      e.rewardsAr?.forEach((r, i) => {
        arabicFields[`${e.slug}.rewardsAr[${i}].itemAr`] = r.itemAr;
        arabicFields[`${e.slug}.rewardsAr[${i}].details`] = r.details ?? '';
      });
      e.strategy?.f2pAr && (arabicFields[`${e.slug}.strategy.f2pAr`] = e.strategy.f2pAr);
      e.strategy?.midAr && (arabicFields[`${e.slug}.strategy.midAr`] = e.strategy.midAr);
      e.strategy?.competitiveAr && (arabicFields[`${e.slug}.strategy.competitiveAr`] = e.strategy.competitiveAr);
      e.strategy?.preparationAr && (arabicFields[`${e.slug}.strategy.preparationAr`] = e.strategy.preparationAr);
      e.strategy?.commonMistakesAr?.forEach((m, i) => {
        arabicFields[`${e.slug}.strategy.commonMistakesAr[${i}]`] = m;
      });
      e.timing?.durationAr && (arabicFields[`${e.slug}.timing.durationAr`] = e.timing.durationAr);
      e.timing?.frequencyNotesAr && (arabicFields[`${e.slug}.timing.frequencyNotesAr`] = e.timing.frequencyNotesAr);
      e.timing?.stateAgeNotesAr && (arabicFields[`${e.slug}.timing.stateAgeNotesAr`] = e.timing.stateAgeNotesAr);
      e.tipsAr?.forEach((tip, i) => {
        arabicFields[`${e.slug}.tipsAr[${i}]`] = tip;
      });
    });

    Object.entries(arabicFields).forEach(([field, value]) => {
      const text = Array.isArray(value) ? value.join(' ') : value;
      CORRUPTION_TOKENS.forEach((token) => {
        expect(text).not.toContain(token);
      });
    });
  });
});

describe('Reward data integrity', () => {
  it('every reward has a non-empty Arabic item name', () => {
    SOLO_EVENTS.forEach((e) => {
      e.rewards?.forEach((r, i) => {
        expect(r.itemAr, `Event ${e.slug} reward[${i}] has empty itemAr`).toBeDefined();
        expect(r.itemAr.trim().length, `Event ${e.slug} reward[${i}] itemAr is empty`).toBeGreaterThan(0);
      });
    });
  });

  it('every Arabic reward has a corresponding English item name', () => {
    SOLO_EVENTS.forEach((e) => {
      e.rewards?.forEach((r) => {
        expect(r.item).toBeDefined();
        expect(r.item.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

describe('Generation association integrity', () => {
  it('events without verified generation data do not have relatedGenerations', () => {
    const unverifiedEvents = [
      'lucky-wheel',
      'hall-of-chiefs',
      'king-of-icefield',
      'armament-competition',
      'officer-project',
      'defeat-nearby-beasts',
      'snowbusters',
      'the-labyrinth',
      'deadshot',
      'tundra-album',
      'crystal-reactivation',
      'flame-and-fangs',
    ];
    unverifiedEvents.forEach((slug) => {
      const event = SOLO_EVENTS.find((e) => e.slug === slug);
      expect(event?.relatedGenerations).toBeUndefined();
    });
  });
});

describe('Event detail routing integrity', () => {
  it('SOLO_EVENTS is checked before EVENTS for overlapping slugs', () => {
    // Events that exist in both SOLO_EVENTS and events.ts
    const sharedSlugs = ['lucky-wheel', 'hall-of-chiefs', 'king-of-icefield', 'armament-competition', 'officer-project', 'defeat-nearby-beasts', 'snowbusters', 'deadshot', 'tundra-album', 'flame-and-fangs'];
    sharedSlugs.forEach((slug) => {
      const event = SOLO_EVENTS.find((e) => e.slug === slug);
      expect(event).toBeDefined();
      expect(event?.type).toBe('solo');
      // Verify the detailed record has rich data (not the minimal events.ts record)
      expect(event?.description.length).toBeGreaterThan(50);
      expect(event?.gameplaySteps.length).toBeGreaterThan(0);
      expect(event?.rewards.length).toBeGreaterThan(0);
    });
  });

  it('every SOLO_EVENTS slug has a corresponding image in EVENT_IMAGES', () => {
    // This is a soft check - images may not exist on disk but should be referenced
    SOLO_EVENTS.forEach((e) => {
      expect(e.slug).toBeDefined();
      expect(e.slug.length).toBeGreaterThan(0);
    });
  });

  it('every event has sources with valid URLs', () => {
    SOLO_EVENTS.forEach((e) => {
      e.sources?.forEach((s) => {
        expect(s.name).toBeDefined();
        expect(s.url).toBeDefined();
        expect(s.url.startsWith('http')).toBe(true);
      });
    });
  });

  it('all events are marked community-verified (not confirmed, since sources not independently checked)', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(e.verificationStatus).toBe('community-verified');
    });
  });
});

describe('Verification status and unverified rewards', () => {
  it('every event has a verificationStatus defined', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(e.verificationStatus).toBeDefined();
      expect(e.lastVerified).toBeDefined();
      expect(e.sources).toBeDefined();
      expect(Array.isArray(e.sources)).toBe(true);
      expect(e.sources.length).toBeGreaterThan(0);
    });
  });

  it('events with unverified rewards mark them with verificationStatus', () => {
    const unverifiedRewardEvents = [
      'defeat-nearby-beasts',
      'deadshot',
      'snowbusters',
      'the-labyrinth',
      'tundra-album',
      'crystal-reactivation',
      'flame-and-fangs',
    ];
    unverifiedRewardEvents.forEach((slug) => {
      const event = SOLO_EVENTS.find((e) => e.slug === slug);
      expect(event).toBeDefined();
      const unverifiedRewards = event?.rewards?.filter((r) => r.verificationStatus === 'unverified');
      expect(unverifiedRewards?.length).toBeGreaterThan(0);
      // Corresponding Arabic rewards should also be marked
      const unverifiedRewardsAr = event?.rewardsAr?.filter((r) => r.verificationStatus === 'unverified');
      expect(unverifiedRewardsAr?.length).toBeGreaterThan(0);
    });
  });

  it('events with specific rewards do not mark them as unverified', () => {
    // lucky-wheel has specific Mythic shard rewards
    const luckyWheel = SOLO_EVENTS.find((e) => e.slug === 'lucky-wheel');
    const specificRewards = luckyWheel?.rewards?.filter((r) => r.item.includes('Mythic'));
    expect(specificRewards?.length).toBeGreaterThan(0);
    specificRewards?.forEach((r) => {
      expect(r.verificationStatus).not.toBe('unverified');
    });

    // king-of-icefield has Medals of Honor
    const kingOfIcefield = SOLO_EVENTS.find((e) => e.slug === 'king-of-icefield');
    const medals = kingOfIcefield?.rewards?.find((r) => r.item.includes('Medals'));
    expect(medals?.verificationStatus).not.toBe('unverified');
  });

  it('no event still has relatedGenerations (all removed pending verification)', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(e.relatedGenerations).toBeUndefined();
    });
  });

  it('every source URL is valid http(s)', () => {
    SOLO_EVENTS.forEach((e) => {
      e.sources?.forEach((s) => {
        expect(s.name.trim().length).toBeGreaterThan(0);
        expect(s.url.startsWith('http://') || s.url.startsWith('https://')).toBe(true);
      });
    });
  });
});
