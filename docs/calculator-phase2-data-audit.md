# Calculator Phase 2 — Data Audit (pre-implementation)

Date: 2026-12-15. Scope: chief gear, charms, hero gear, pets, experts, heroes
(stars + exclusive weapons). Rule: build only on the pinned MIT dataset
(`whiteout-survival-data@0.12.0`, already vendored + attributed); when the
dataset lacks a cost, the UI shows an explicit warning instead of inventing
numbers. All phase-2 data is single-source community data (registry grade:
**needs-review**) — the same disclaimer used in phase 1 stays visible.

## Source files in the pinned dataset

| System | Raw files | Records |
|---|---|---|
| Chief gear | `chief/gear-slots.json`, `chief/gear-levels.json`, `chief/gear-set-bonuses.json` | 6 slots, 150 ordered steps |
| Charms | `chief/charm-slots.json`, `chief/charm-levels.json` | 3 slots, 75 ordered steps |
| Hero gear | `chief/hero-gear-slots.json`, `hero-gear-enhancement.json`, `hero-gear-empowerment.json`, `hero-gear-mastery-forging.json`, `hero-gear-stats.json` | 4 slots × 3 troop types; 100 + 100 + 84 track steps |
| Pets | `chief/pets.json` | 14 pets, 50–100 levels each |
| Experts | `chief/experts.json` | 11 experts, 100 affinity levels each |
| Heroes | `chief/heroes.json` (`shardCosts`, `exclusiveWeapon`, `levels`) | 65 heroes with calc data (encyclopedia lists 71; the 6 without dataset rows are excluded from the star form) |
| Names | `chief/items.json` + `data/registry/names.ar.json` (verified ar names only) | material display names |

Converters (`converters/chief-gear.json`, `converters/chief-charm.json`)
describe optional material exchanges (e.g. 10 Design Plans → 1 Lunar Amber).
They are **not** applied automatically; costs stay in the listed materials
and the UI notes the converter exists in the dataset.

## Semantics (verified against the raw files)

- **Chief gear**: one global ordered ladder (Common → Legendary T6, 150 steps
  of tier/star/stage). Each entry's `materials` is the cost to *reach* that
  step from the previous one; `powerTotal`/`statTotalPercent` are cumulative
  at that step. Plan item = slot × completed-step range; power gain is the
  `powerTotal` delta. The 6 slots (Cap, Watch, Coat, Pants, Ring, Weapon)
  share the ladder; costs are per piece.
- **Charms**: same ladder pattern, 75 steps (levels 1–18 × stages), 3 slots
  (Infantry/Lancer/Marksman). Materials: Charm Guide / Design / Secrets.
- **Hero gear** (independent of chief gear — no shared costs, separate tracks):
  - *Enhancement*: levels 1–100, cost = Enhancement XP per level, `power` cumulative.
  - *Empowerment*: levels 1–100, costs vary (Custom Mythic Hero Gear Chest,
    Enhancement XP, Mithril at milestones), `power` cumulative.
  - *Mastery forging*: 84 entries (levels 1–20 × stages), cost Essence Stones
    (+ chest at later stages), `statsUpPercent` cumulative.
  - Piece base stats per level (combat/health/percent) come from
    `hero-gear-stats.json` (slot × troop type) and apply to the enhancement track.
- **Pets**: level cost = that level's `petFoodCost` (item `pet-food`) plus
  `advancementMaterials` when present (every-10-level advancement steps).
  `troopsPower.value`, `troopAttack.value`, `troopDefense.value` are cumulative
  at the level; `refinedValue` (refinement) is **excluded** and noted.
  Skill tiers exist (`values[5]`) but **no skill-upgrade costs anywhere in the
  dataset** → skill costs are unavailable (UI warning, no invented numbers).
- **Experts**: affinity levels 1–100. `affinityRequired` is the per-step
  affinity-point cost; `advancementCost` appears every 10 levels as a scalar
  whose consumable item is **not named** in the dataset → counted under a
  clearly-labelled unnamed pseudo-item, never silently merged into a named
  material. `statBonus` and `levelPower` are cumulative — **except Justus**:
  all 100 of his affinity levels lack `levelPower` upstream. His power is
  carried as `null` (unknown) and contributes 0 in the engine; costs and
  stat bonus still count. Never coerced to a fake 0-series.
- **Hero stars**: `shardCosts` gives, per star (1–5) and sub-tier (6 per star),
  the shard count (`tierCosts`), cumulative `tierPower`, and star totals.
  The dataset does **not** split specific vs universal shards →
  counted as that hero's specific shards, with a UI note that universal
  shards can substitute in-game. `powerAtStarZero` anchors step 0 — but
  `tierPower` and `powerAtStarZero` are **absent for 36 of 65 heroes**
  (wu-ming, renee, wayne, edith, gordon, bradley, gatot, sonya, hendrik,
  magnus, fred, xura, gregory, freya, blanchette, eleonora, lloyd, rufus,
  hervor, karol, ligeia, gisela, flora, vulcanus, elif, dominic, cara,
  hank, estrella, viveca, seigel, ursar, aisling, aiden, bertha, eleanor).
  For those heroes step power is `null` (unknown) and contributes 0; shard
  costs still count exactly.
- **Exclusive weapons**: 52 of 65 heroes have weapon metadata (name, per-level
  cumulative power 1–10, stats, skill unlock levels) but **zero cost fields
  anywhere in the dataset** → weapon costs are unavailable. The UI shows the
  weapon progression/power as information with an explicit no-cost-data
  warning; nothing is costed or invented. 13 heroes have no exclusive weapon.
- **Hero account levels** (`levels[].xpRequired`, item `hero-xp` exists) are
  present in the dataset but outside the requested star/weapon scope; noted
  as future work, not silently half-implemented.

## Implementation decisions

- One engine, extended `PlanItem` union (no parallel engine, no separate
  save system). New kinds merge duplicates like buildings; troops remain the
  train/promote exception.
- New systems have **no time fields** in the dataset → their steps carry
  `category: 'other'`, contribute no time, and are never added into building/
  research/training totals. This is stated in the UI.
- Unified inventory: the existing `inventory` record already accepts any
  itemId; the UI will show core resources plus every non-core material the
  current plan needs (including phase-1 furniture), so deficits/surpluses are
  computed once across all sections. Similar-but-distinct materials
  (e.g. Enhancement XP vs hero shard vs universal substitutes) are never merged.
- Payload versioning: `CalcPayload.version` added (current = 2). Decoding a
  v1 payload (no `version`) migrates by filling defaults; old saved/shared
  plans keep working. Keys stay `movax-calc-current-v1` / `movax-calc-saved-v1`.
- Encyclopedia data is reused, not duplicated: heroes meta (generation /
  rarity / class / Arabic name) from `src/data/heroes.ts`; pets/experts/slot
  names from `src/data/sections.ts` libs. Generated data carries only
  calculator numbers keyed by the same ids.
- Arabic names only where the registry bank already verifies them; otherwise
  English display (same rule as phase 1).
