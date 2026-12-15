# MOVAX Upgrade Calculator — Data Audit (pre-implementation)

Date: 2026-12-15 · Scope: Phase 1 (buildings, furnace crystal, research, troop training/promotion, inventory, speeds, combined plans)

## Sources checked

| Source | License / terms | Use in this project |
|---|---|---|
| `whiteout-survival-data@0.12.0` (npm/GitHub, `chiefpansancolt`) | **MIT** (verified in package `LICENSE`; dataset compilation + code). Game artwork is **not** owned by the licensor — reference-only (see `ATTRIBUTION.md`). | **Primary data source** for calculator tables (numbers, times, prerequisites). Attribution kept; images reused only through the existing fan-reference `imageMap`. |
| WoSTools building/research calculators | No license to reuse code/data/design (site states DMCA-sensitive, bulk scraping blocked). | UX ideas only (multi-item plans, auto-prerequisites, simple/detailed speeds, inventory vs need, step table, CSV). No numbers copied. |
| WoS Atlas calculators | Reference only. | UX ideas only (unified plan queue, shareable plan link). No numbers copied. |
| WOS Kingdom calculators | Reference only. | UX ideas only (add-row plans, base values labelled, before/after-speed times). No Player-ID feature (explicitly out of scope). |
| Frostline buildings tool | Uses same MIT dataset; documents methodology. | Methodology cross-check only (sum levels after current..target incl. FC sub-levels; building power = target − current; time = base ÷ (1+speed%)). Independently implemented. |

Verification grade of calculator data: **single-source (needs-review)** under the project registry rules — the MIT dataset is the only numeric source imported; no second numeric source is merged, so values are never presented as `confirmed`.

## Data available in the pinned MIT dataset (verified by inspection)

- **Buildings — 27 buildings, 842 level entries**, every entry has `cost[]`, `buildTimeSeconds`, `power` (monotonic cumulative). Standard levels (1–30, or fewer) plus Fire Crystal sub-levels (`30-1…30-4`, `FC 1`, `FC 1-1…FC 10`) where applicable — 80 entries for furnace-class buildings. Prerequisites per level (~840 entries) referencing building names + level labels.
- **Research — 290 items, 2,646 levels**, every level has `cost[]`, `researchTimeSeconds`, per-level `power`, cumulative `bonus[]` (statKey/amount/totalAmount), and prerequisites (building/research). Queues: `main` 191 (Growth 45, Economy 44, Battle 102), `warAcademy` 99 (T11/T12 categories).
- **Troops — 3 types × 12 tiers**, every tier has training `cost[]`, `trainingTimeSeconds`, `power`, unlock requirements. `promotionCost[]` exists **only for T12** (all 3 types); no promotion-time field exists in the dataset.
- **Cost itemIds actually used**: `meat, wood, coal, iron, steel, fire-crystal, refined-fire-crystal, fire-crystal-shard` (core), plus furniture items for the 9 one-level Entertainment buildings.
- **Arabic names** in the project names bank: buildings 18/27, research 101/290, troops 3/3. Unverified names stay English in the UI (existing convention).
- **Images already wired**: `BUILDING_IMAGES` (18 buildings), `ITEM_IMAGES` (resources incl. steel/crystals). Entertainment buildings have no library image → no image shown.

## Gaps / decisions (no invented numbers)

1. **Promotion time**: not in dataset → promotion steps show cost + power only, with an explicit “time not in dataset” warning. Training and promotion are never mixed.
2. **Promotion coverage**: only T11→T12 promotion costs exist; other target tiers in promote mode produce a data-missing warning instead of a fabricated cost.
3. **Building prerequisite names**: a few upstream anomalies (`Shelter 1`, `Shelter 3`, `Hero Hall`, `Hunters' Hut` apostrophe variant). Generator normalizes and maps where unambiguous; unresolvable prerequisites are kept as display-only requirements, never auto-costed.
4. **Speed bonuses**: dataset does not define how a player's VIP/alliance/hero/pet bonuses stack for this tool → calculator accepts user-entered percentages only (simple total, or detailed named entries summed as percentage points, shown transparently). No preset bonus values are shipped as facts.
5. **Entertainment buildings** cost furniture items → included with real costs; inventory tracks the 8 core resources, furniture appears as needed-with-zero-tracked (labelled), never silently dropped.
6. **Phase 2** (chief gear/charms, hero gear, pets, experts, hero upgrades): datasets exist upstream but are **out of scope** here; UI marks them “coming soon”, not functional.

## Implemented semantics

- Building step cost = cost of the level entry reached; range = levels after current up to target inclusive (current may be “not built”).
- Building power gained = power(target) − power(current). Research power = sum of per-level power in range. Troop training power = tier power × count; promotion = (target − source tier power) × count.
- Research stat effect = bonus totalAmount(target) − totalAmount(current) per statKey.
- Time: `boosted = base ÷ (1 + speed%/100)` per category; speedup inventory (seconds) subtracted afterwards per category, floored at 0, excess reported.
- Auto-prerequisites resolve against the merged plan (raising targets / adding missing items) with a visible assumed-current rule; duplicates are merged, never double-counted. Prerequisites that are neither satisfied inside the plan nor auto-added (toggle off) are listed as information-only external requirements at their maximum required level; building prerequisites coming from research follow the same rule (auto-added only when the buildings toggle is on, raised when already planned).
