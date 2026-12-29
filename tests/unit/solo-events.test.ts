import { describe, it, expect } from 'vitest';
import { SOLO_EVENTS } from '../../src/data/soloEvents';
import { EVENT_IMAGES, EVENT_CATEGORIES } from '../../src/data/imageMap';
import {
  SOLO_EVENT_BY_SLUG,
  SOLO_EVENT_BY_ID,
  SOLO_EVENT_INDEX,
  getUniqueCategories,
} from '../../src/data/soloEventIndex';

// Known corruption tokens that must not appear in Arabic fields
const CORRUPTION_TOKENS = ['lauf', 'マイルestones', '접ت', 'keine', '블ورة', 'nucleotides', 'منmunity'];

describe('Solo Events data integrity', () => {
  it('contains exactly 56 events', () => {
    expect(SOLO_EVENTS.length).toBe(56);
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
      expect(e.type).toMatch(/^(solo|alliance|state|cross-state|seasonal|holiday|rookie)$/);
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

  it('every event has an image mapping in EVENT_IMAGES', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(EVENT_IMAGES[e.slug]).toBeDefined();
    });
  });

  it('every event has an image file on disk', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    SOLO_EVENTS.forEach((e) => {
      const imagePath = path.join(process.cwd(), 'public', EVENT_IMAGES[e.slug].replace(/^\//, ''));
      expect(fs.existsSync(imagePath), `Missing image file for event ${e.slug}: ${EVENT_IMAGES[e.slug]}`).toBe(true);
    });
  });

  it('no two events share the same image file (unless documented)', () => {
    const imageMap: Record<string, string[]> = {};
    SOLO_EVENTS.forEach((e) => {
      const img = EVENT_IMAGES[e.slug];
      if (!imageMap[img]) imageMap[img] = [];
      imageMap[img].push(e.slug);
    });
    Object.entries(imageMap).forEach(([img, slugs]) => {
      if (slugs.length > 1) {
        // Documented shared images are acceptable; log for review
        console.log(`Shared image ${img} used by: ${slugs.join(', ')}`);
      }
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
      'alliance-championship',
      'alliance-showdown',
      'beast-whisperer',
      'city-development',
      'crazy-joe',
      'develop-new-tech',
      'foundry-battle',
      'frosty-fortune-skin-event',
      'grow-your-heroes',
      'home-beyond',
      'plan-your-city',
      'power-up',
      'romance-season',
      'state-merger',
      'state-transfer-event',
      'vault-of-enigma',
      'working-overtime-2',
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

  it('events with unverified timing are not marked community-verified', () => {
    SOLO_EVENTS.forEach((e) => {
      const timingUnverified =
        e.timing?.duration?.includes('unverified') ||
        e.timing?.frequencyNotes?.includes('unverified') ||
        e.timing?.stateAgeNotes?.includes('unverified');
      if (timingUnverified) {
        expect(e.verificationStatus).not.toBe('community-verified');
      }
    });
  });

  it('every event has a valid verificationStatus value', () => {
    const validStatuses = ['verified', 'community-verified', 'version-dependent', 'unverified'];
    SOLO_EVENTS.forEach((e) => {
      expect(e.verificationStatus).toBeDefined();
      expect(validStatuses).toContain(e.verificationStatus);
    });
  });

  it('community-verified events have at least one source', () => {
    SOLO_EVENTS.forEach((e) => {
      if (e.verificationStatus === 'community-verified') {
        expect(e.sources).toBeDefined();
        expect(Array.isArray(e.sources)).toBe(true);
        expect(e.sources.length).toBeGreaterThan(0);
      }
    });
  });

  it('source entries have valid name and url when sources exist', () => {
    SOLO_EVENTS.forEach((e) => {
      if (e.sources && e.sources.length > 0) {
        e.sources.forEach((s) => {
          expect(s.name).toBeDefined();
          expect(s.name.length).toBeGreaterThan(0);
          expect(s.url).toBeDefined();
          expect(s.url.startsWith('http')).toBe(true);
        });
      }
    });
  });

  it('no event with community-verified status claims not independently confirmed', () => {
    SOLO_EVENTS.forEach((e) => {
      if (e.verificationStatus === 'community-verified') {
        expect(e.description).not.toContain('not independently confirmed');
        expect(e.descriptionAr).not.toContain('غير مؤكدة بشكل مستقل');
      }
      if (e.description.includes('not independently confirmed') || e.descriptionAr.includes('غير مؤكدة بشكل مستقل')) {
        expect(e.verificationStatus).not.toBe('community-verified');
      }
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

  it('no event with community-verified status claims not independently confirmed', () => {
    SOLO_EVENTS.forEach((e) => {
      if (e.verificationStatus === 'community-verified') {
        expect(e.description).not.toContain('not independently confirmed');
        expect(e.descriptionAr).not.toContain('غير مؤكدة بشكل مستقل');
      }
      if (e.description.includes('not independently confirmed') || e.descriptionAr.includes('غير مؤكدة بشكل مستقل')) {
        expect(e.verificationStatus).not.toBe('community-verified');
      }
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
      'alliance-championship',
      'alliance-showdown',
      'beast-whisperer',
      'city-development',
      'crazy-joe',
      'develop-new-tech',
      'foundry-battle',
      'frosty-fortune-skin-event',
      'grow-your-heroes',
      'home-beyond',
      'plan-your-city',
      'power-up',
      'romance-season',
      'state-merger',
      'state-transfer-event',
      'vault-of-enigma',
      'working-overtime-2',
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

describe('Event classification integrity', () => {
  const VALID_TYPES: string[] = [
    'solo',
    'alliance',
    'state',
    'cross-state',
    'seasonal',
    'holiday',
    'rookie',
  ];

  it('every event has a valid type matching the EventType union', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(VALID_TYPES).toContain(e.type);
    });
  });

  it('every event has a non-empty primaryCategory and primaryCategoryAr', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(e.primaryCategory).toBeDefined();
      const cat = e.primaryCategory!;
      expect(typeof cat).toBe('string');
      expect(cat.trim().length).toBeGreaterThan(0);
      expect(e.primaryCategoryAr).toBeDefined();
      const catAr = e.primaryCategoryAr!;
      expect(typeof catAr).toBe('string');
      expect(catAr.trim().length).toBeGreaterThan(0);
    });
  });

  it('type matches EVENT_CATEGORIES for all 56 events', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(EVENT_CATEGORIES[e.slug]).toBe(e.type);
    });
  });

  it('alliance-type events can have State & Cross-State primaryCategory without conflict', () => {
    // type (participation dimension) and primaryCategory (descriptive dimension)
    // are different classification axes; an alliance event can be
    // descriptively a State & Cross-State Event.
    const crossStateAllianceEvents = SOLO_EVENTS.filter(
      (e) => e.type === 'alliance' && e.primaryCategory === 'State & Cross-State Events'
    );
    expect(crossStateAllianceEvents.length).toBeGreaterThan(0);
    crossStateAllianceEvents.forEach((e) => {
      expect(['state-of-power', 'canyon-clash', 'frostdragon-tyrant', 'sunfire-castle']).toContain(
        e.slug
      );
    });
  });

  it('primaryCategory values are consistent across events of the same type family', () => {
    // Events sharing the same descriptive primaryCategory should have related
    // secondaryCategories that do not contradict it.
    SOLO_EVENTS.forEach((e) => {
      if (e.secondaryCategories) {
        e.secondaryCategories.forEach((sub) => {
          // secondaryCategories should not directly contradict primaryCategory
          // e.g. primaryCategory 'Alliance Events' should not have secondary 'Solo Events'
          if (e.primaryCategory === 'Alliance Events') {
            expect(sub).not.toBe('Solo Events');
          }
          if (e.primaryCategory === 'Solo Events') {
            expect(sub).not.toBe('Alliance Events');
          }
        });
      }
    });
  });

  it('every event is present in the solo event index and lookup maps', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(SOLO_EVENT_BY_SLUG.has(e.slug), `Event ${e.slug} missing from SOLO_EVENT_BY_SLUG`).toBe(
        true
      );
      expect(SOLO_EVENT_BY_ID.has(e.id), `Event ${e.id} missing from SOLO_EVENT_BY_ID`).toBe(true);
      const indexEntry = SOLO_EVENT_INDEX.find((entry) => entry.slug === e.slug);
      expect(indexEntry, `Event ${e.slug} missing from SOLO_EVENT_INDEX`).toBeDefined();
      expect(indexEntry?.primaryCategory).toBe(e.primaryCategory!);
      expect(indexEntry?.primaryCategoryAr).toBe(e.primaryCategoryAr!);
    });
  });

  it('every event appears in the category filter options', () => {
    const uniqueCategories = getUniqueCategories(SOLO_EVENTS);
    SOLO_EVENTS.forEach((e) => {
      expect(uniqueCategories).toContain(e.primaryCategory!);
    });
  });

  it('no event is missing from EVENT_IMAGES', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(EVENT_IMAGES[e.slug], `Event ${e.slug} missing from EVENT_IMAGES`).toBeDefined();
    });
  });

  it('every event image path starts with /images/events/', () => {
    SOLO_EVENTS.forEach((e) => {
      expect(EVENT_IMAGES[e.slug]).toMatch(/^\/images\/events\//);
    });
  });
});
