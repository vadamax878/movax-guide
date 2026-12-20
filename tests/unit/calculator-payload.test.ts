import { describe, it, expect } from 'vitest';
import { encodePayload, decodePayload, migratePayload, PAYLOAD_VERSION, type CalcPayload } from '../../src/calc/payload';

// Payload versioning: v1 payloads (no `version` field, phase-1 items only)
// must migrate losslessly; phase-2 items must round-trip through share links.

const defaults: CalcPayload = {
  version: PAYLOAD_VERSION,
  plan: [],
  settings: { autoBuildings: true, autoResearch: true, assumedCurrent: 'furnace' },
  inventory: {},
  speedMode: 'simple',
  simplePercents: { building: '', research: '', training: '' },
  detailed: { building: [], research: [], training: [] },
  speedups: {
    building: { d: '', h: '', m: '' }, research: { d: '', h: '', m: '' }, training: { d: '', h: '', m: '' },
  },
};

const v1Payload = {
  plan: [
    { kind: 'building', buildingId: 'furnace', current: 28, target: 29 },
    { kind: 'troop', troopId: 'infantry', mode: 'train', tier: 10, count: 250 },
  ],
  settings: { autoBuildings: false, autoResearch: true, assumedCurrent: 'first' },
  inventory: { buildings: { meat: '12345', 'hardened-alloy': '777' } },
  speedMode: 'detailed',
  simplePercents: { building: '10', research: '', training: '' },
  detailed: { building: [{ id: 1, name: 'VIP', pct: '5' }], research: [], training: [] },
  speedups: {
    building: { d: '1', h: '2', m: '30' }, research: { d: '', h: '', m: '' }, training: { d: '', h: '', m: '' },
  },
};

describe('payload migration v1 -> v2', () => {
  it('migrates a v1 payload: stamps version, preserves plan/settings/inventory/speed', () => {
    const migrated = migratePayload(v1Payload, defaults);
    expect(migrated).not.toBeNull();
    expect(migrated!.version).toBe(PAYLOAD_VERSION);
    expect(migrated!.plan).toEqual(v1Payload.plan);
    expect(migrated!.settings).toEqual(v1Payload.settings);
    expect(migrated!.inventory).toEqual(v1Payload.inventory);
    expect(migrated!.speedMode).toBe('detailed');
    expect(migrated!.detailed.building).toEqual(v1Payload.detailed.building);
    expect(migrated!.speedups.building).toEqual(v1Payload.speedups.building);
  });

  it('fills defaults for fields a v1 payload lacks', () => {
    const migrated = migratePayload({ plan: [] }, defaults);
    expect(migrated!.settings).toEqual(defaults.settings);
    expect(migrated!.speedups).toEqual(defaults.speedups);
  });

  it('rejects payloads without a plan array', () => {
    expect(migratePayload(null, defaults)).toBeNull();
    expect(migratePayload('x', defaults)).toBeNull();
    expect(migratePayload({ plan: 'nope' }, defaults)).toBeNull();
    expect(decodePayload('!!!not-base64!!!', defaults)).toBeNull();
  });
});

describe('payload share roundtrip with phase-2 items', () => {
  it('encode -> decode preserves every item kind and typed inventory keys', () => {
    const payload: CalcPayload = {
      ...defaults,
      plan: [
        { kind: 'building', buildingId: 'furnace', current: 28, target: 29 },
        { kind: 'chiefGear', slotId: 'cap', current: 3, target: 45 },
        { kind: 'charm', charmId: 'lancer', current: 0, target: 75 },
        { kind: 'heroGear', heroId: 'jeronimo', slotId: 'goggles', troopType: 'infantry', track: 'mastery', current: 10, target: 84 },
        { kind: 'pet', petId: 'mammoth', current: 40, target: 100 },
        { kind: 'expert', expertId: 'cyrille', current: 9, target: 10 },
        { kind: 'heroStar', heroId: 'smith', current: 24, target: 30 },
        { kind: 'troop', troopId: 'marksman', mode: 'promote', tier: 12, sourceTier: 11, count: 500 },
      ],
      inventory: { buildings: { 'hardened-alloy': '999' }, heroes: { 'hero-shard:smith': '600' }, experts: { 'expert-affinity': '123456' } },
    };
    const decoded = decodePayload(encodePayload(payload), defaults);
    expect(decoded).toEqual(payload);
  });

  it('a v1 share link still decodes through the same path', () => {
    const encoded = (() => {
      const json = JSON.stringify(v1Payload);
      return btoa(encodeURIComponent(json)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    })();
    const decoded = decodePayload(encoded, defaults);
    expect(decoded!.version).toBe(PAYLOAD_VERSION);
    expect(decoded!.plan).toHaveLength(2);
    expect(decoded!.inventory.buildings?.meat).toBe('12345');
  });
});
