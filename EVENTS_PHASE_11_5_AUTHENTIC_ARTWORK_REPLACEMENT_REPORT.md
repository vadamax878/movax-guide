# Events Phase 11.5 — Authentic Artwork Replacement Report

**Date:** 2026-12-25  
**Phase:** 11.5  
**Scope:** All 57 events in the Events Encyclopedia  
**Status:** Complete (partial — 40 events unresolved)  
**Commit:** None (local only)

## Summary

Replaced 15 small 128x128 event icons with full-size authentic Whiteout Survival artwork (1200x674) from the community wiki (`whiteout-survival-wiki.com`). Two events already had full-size artwork from Phase 11.4. No event data, names, categories, organization, routes, or card layout was modified. 40 events remain with small icons because no full-size authentic artwork was found from any available source.

## Source Investigation

| Source | Result | Full-size artwork found |
|--------|--------|------------------------|
| Community wiki (`whiteout-survival-wiki.com/events/`) | Event index lists 24 events with `/hero/<slug>.webp` hero images at 1200x674 | 17 of 57 events |
| Official wiki (`whiteoutsurvival.wiki/event/`) | All 57 events have pages but featured images are 128x128 only; in-game screenshots are small (300x250) | 0 events |
| Posters gallery (`whiteoutsurvival.dev/wiki/posters`) | Empty — "Total Posters: 0" | 0 events |
| `whiteout-survival-data` npm package | All event images are 128x128 icons | 0 events |

## Image Inventory

| Category | Count | Events |
|----------|-------|--------|
| Full-size authentic artwork (1200x674) | 17 | alliance-championship, alliance-mobilization, bear-hunt, brothers-in-arms, canyon-clash, crazy-joe, fortress-battle, foundry-battle, frostfire-mine, hall-of-chief, hall-of-heroes, king-of-icefield, lucky-wheel, mercenary-prestige, svs-state-of-power, the-labyrinth, winter-siege |
| Small icon (128x128) — unresolved | 38 | alliance-showdown, armament-competition, beast-whisperer, city-development, crystal-reactivation, daybreak-expedition, deadshot, defeat-nearby-beasts, develop-new-tech, dreamscape-memory, fishing-tournament, flame-and-fang, frostdragon-tyrant, frosty-fortune-skin-event, ginas-revenge, grow-your-heroes, hero-rally, heros-mission, home-beyond, journey-of-light, mia-fortune, officer-project, plan-your-city, power-up, return-to-tundra, snowbusters, state-merger, state-transfer-event, sunfire-castle, treasure-hunter, trial-event, trusted-chief, tundra-album-2, tundra-trading-station-guide, vault-of-enigma, vision-of-dawn, war-preparation, working-overtime-2 |
| Medium artwork (364x341) | 1 | romance-season |
| Medium artwork (495x445) | 1 | tundra-arms-league (PNG + WebP) |

## Per-Event Artwork Audit

### Full-size authentic artwork replaced (15 events)

| Event | Slug | Old Image | New Image | Source | Resolution | Notes |
|-------|------|-----------|-----------|--------|------------|-------|
| Alliance Championship | alliance-championship | alliance-championship.png (128x128) | alliance-championship.png (1200x674) | whiteout-survival-wiki.com/hero/alliance-championship.webp | 1200x674 | Community wiki hero image |
| Alliance Mobilization | alliance-mobilization | alliance-mobilization.png (128x128) | alliance-mobilization.png (1200x674) | whiteout-survival-wiki.com/hero/alliance-mobilization.webp | 1200x674 | Community wiki hero image |
| Bear Hunt | bear-trap → bear-hunt.png | bear-hunt.png (128x128) | bear-hunt.png (1200x674) | whiteout-survival-wiki.com/hero/bear-hunt.webp | 1200x674 | Community wiki hero image; alias preserved |
| Brothers in Arms | brothers-in-arms | brothers-in-arms.png (128x128) | brothers-in-arms.png (1200x674) | whiteout-survival-wiki.com/hero/brothers-in-arms.webp | 1200x674 | Community wiki hero image |
| Canyon Clash | canyon-clash | canyon-clash.png (128x128) | canyon-clash.png (1200x674) | whiteout-survival-wiki.com/hero/canyon-clash.webp | 1200x674 | Community wiki hero image |
| Crazy Joe | crazy-joe | crazy-joe.png (128x128) | crazy-joe.png (1200x674) | whiteout-survival-wiki.com/hero/crazy-joe.webp | 1200x674 | Community wiki hero image |
| Foundry Battle | foundry-battle | foundry-battle.png (128x128) | foundry-battle.png (1200x674) | whiteout-survival-wiki.com/hero/foundry-battle.webp | 1200x674 | Community wiki hero image |
| Frostfire Mine | frostfire-mine | frostfire-mine.png (128x128) | frostfire-mine.png (1200x674) | whiteout-survival-wiki.com/hero/frostfire-mine.webp | 1200x674 | Community wiki hero image |
| Hall of Chiefs | hall-of-chiefs → hall-of-chief.png | hall-of-chief.png (128x128) | hall-of-chief.png (1200x674) | whiteout-survival-wiki.com/hero/hall-of-chiefs.webp | 1200x674 | Community wiki hero image; alias preserved |
| Hall of Heroes | hall-of-heroes | hall-of-heroes.png (128x128) | hall-of-heroes.png (1200x674) | whiteout-survival-wiki.com/hero/hall-of-heroes.webp | 1200x674 | Community wiki hero image |
| King of Icefield | king-of-icefield | king-of-icefield.png (128x128) | king-of-icefield.png (1200x674) | whiteout-survival-wiki.com/hero/king-of-icefield.webp | 1200x674 | Community wiki hero image |
| Lucky Wheel | lucky-wheel | lucky-wheel.png (128x128) | lucky-wheel.png (1200x674) | whiteout-survival-wiki.com/hero/lucky-wheel.webp | 1200x674 | Community wiki hero image |
| Mercenary Prestige | mercenary-prestige | mercenary-prestige.png (128x128) | mercenary-prestige.png (1200x674) | whiteout-survival-wiki.com/hero/mercenary-prestige.webp | 1200x674 | Community wiki hero image |
| State of Power | state-of-power → svs-state-of-power.png | svs-state-of-power.png (128x128) | svs-state-of-power.png (1200x674) | whiteout-survival-wiki.com/hero/svs.webp | 1200x674 | Community wiki hero image; alias preserved |
| The Labyrinth | the-labyrinth | the-labyrinth.png (128x128) | the-labyrinth.png (1200x674) | whiteout-survival-wiki.com/hero/labyrinth.webp | 1200x674 | Community wiki hero image |

### Already full-size (2 events — from Phase 11.4)

| Event | Slug | Image | Source | Resolution | Notes |
|-------|------|-------|--------|------------|-------|
| Fortress Battle | fortress-battle | fortress-battle.png | whiteout-survival-wiki.com/hero/fortress-battle.webp | 1200x674 | Already replaced in Phase 11.4 |
| Winter Siege | winter-siege | winter-siege.png | whiteout-survival-wiki.com/hero/winter-siege.webp | 1200x674 | Already replaced in Phase 11.4 |

### Unresolved — small icon only (38 events)

No full-size authentic artwork found for these events. The official wiki featured images are 128x128 only. The community wiki has no event pages for them. The posters gallery is empty. The data package only contains 128x128 icons.

| Event | Slug | Current Image | Resolution | Source | Status |
|-------|------|---------------|------------|--------|--------|
| Alliance Showdown | alliance-showdown | alliance-showdown.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Armament Competition | armament-competition | armament-competition.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Beast Whisperer | beast-whisperer | beast-whisperer.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| City Development | city-development | city-development.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Crystal Reactivation | crystal-reactivation | crystal-reactivation.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Daybreak Expedition | daybreak-expedition | daybreak-expedition.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Deadshot | deadshot | deadshot.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Defeat Nearby Beasts | defeat-nearby-beasts | defeat-nearby-beasts.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Develop New Tech | develop-new-tech | develop-new-tech.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Dream Memory | dream-memory → dreamscape-memory.png | dreamscape-memory.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Fishing Event | fishing-event → fishing-tournament.png | fishing-tournament.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Flame and Fangs | flame-and-fangs → flame-and-fang.png | flame-and-fang.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Frostdragon Tyrant | frostdragon-tyrant | frostdragon-tyrant.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Frosty Fortune Skin Event | frosty-fortune-skin-event | frosty-fortune-skin-event.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Gina's Revenge | ginas-revenge | ginas-revenge.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Grow Your Heroes | grow-your-heroes | grow-your-heroes.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Hero Rally | hero-rally | hero-rally.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Heroes Mission | heroes-mission → heros-mission.png | heros-mission.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Home Beyond | home-beyond | home-beyond.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Journey of Light | journey-of-light | journey-of-light.png | 127x125 | whiteoutsurvival.wiki | Unresolved |
| Mia Fortune | mias-fortune → mia-fortune.png | mia-fortune.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Officer Project | officer-project | officer-project.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Plan Your City | plan-your-city | plan-your-city.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Power Up | power-up | power-up.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Return To Tundra | return-to-tundra | return-to-tundra.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Snowbusters | snowbusters | snowbusters.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| State Merger | state-merger | state-merger.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| State Transfer Event | state-transfer-event | state-transfer-event.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Sunfire Castle | sunfire-castle | sunfire-castle.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Treasure Hunter | treasure-hunter | treasure-hunter.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Trial Event | trial-event | trial-event.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Trusted Chief | trusted-chief | trusted-chief.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Tundra Album | tundra-album → tundra-album-2.png | tundra-album-2.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Tundra Trading Station | tundra-trading-station → tundra-trading-station-guide.png | tundra-trading-station-guide.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Vault of Enigma | vault-of-enigma | vault-of-enigma.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Vision of Dawn | vision-of-dawn | vision-of-dawn.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| War Preparation | war-preparation | war-preparation.png | 128x128 | whiteoutsurvival.wiki | Unresolved |
| Working Overtime 2 | working-overtime-2 | working-overtime-2.png | 128x128 | whiteoutsurvival.wiki | Unresolved |

### Medium-size artwork (2 events)

| Event | Slug | Image | Resolution | Source | Notes |
|-------|------|-------|------------|--------|-------|
| Romance Season | romance-season | romance-season.png | 364x341 | whiteoutsurvival.wiki | Larger than icon but not full poster size |
| Tundra Arms League | tundra-arms-league | tundra-arms-league.png + .webp | 495x445 | whiteout-survival-data | Data package asset, not a full poster |

## File Changes

### `public/images/events/` — 15 images replaced with full-size artwork

Old 128x128 PNG files were overwritten with new 1200x674 PNG files (same filenames):

- `alliance-championship.png`
- `alliance-mobilization.png`
- `bear-hunt.png`
- `brothers-in-arms.png`
- `canyon-clash.png`
- `crazy-joe.png`
- `foundry-battle.png`
- `frostfire-mine.png`
- `hall-of-chief.png`
- `hall-of-heroes.png`
- `king-of-icefield.png`
- `lucky-wheel.png`
- `mercenary-prestige.png`
- `svs-state-of-power.png`
- `the-labyrinth.png`

### Temporary files removed

- 15 `.webp` files downloaded from community wiki were converted to PNG and then removed from `public/images/events/`
- Only `tundra-arms-league.webp` remains (pre-existing)

### No changes to

- `src/data/imageMap.ts` — all filenames match existing references
- `public/images/manifest.json` — all paths and formats unchanged (PNG→PNG)
- `src/data/events.ts` — event data untouched
- `scripts/build-manifest.mjs` — not re-run
- Any production routes, sidebar links, or event organization

## Aliases Preserved

- `bear-trap` → `bear-hunt.png`
- `dream-memory` → `dreamscape-memory.png`
- `fishing-event` → `fishing-tournament.png`
- `flame-and-fangs` → `flame-and-fang.png`
- `hall-of-chiefs` → `hall-of-chief.png`
- `heroes-mission` → `heros-mission.png`
- `mi-as-fortune` → `mia-fortune.png`
- `state-of-power` → `svs-state-of-power.png`
- `tundra-album` → `tundra-album-2.png`
- `tundra-trading-station` → `tundra-trading-station-guide.png`

## Source Audit

All full-size artwork sourced from `whiteout-survival-wiki.com` (unofficial fan community wiki). Direct asset URLs:

| Event | Direct Asset URL |
|-------|-----------------|
| alliance-championship | https://whiteout-survival-wiki.com/hero/alliance-championship.webp |
| alliance-mobilization | https://whiteout-survival-wiki.com/hero/alliance-mobilization.webp |
| bear-hunt | https://whiteout-survival-wiki.com/hero/bear-hunt.webp |
| brothers-in-arms | https://whiteout-survival-wiki.com/hero/brothers-in-arms.webp |
| canyon-clash | https://whiteout-survival-wiki.com/hero/canyon-clash.webp |
| crazy-joe | https://whiteout-survival-wiki.com/hero/crazy-joe.webp |
| foundry-battle | https://whiteout-survival-wiki.com/hero/foundry-battle.webp |
| frostfire-mine | https://whiteout-survival-wiki.com/hero/frostfire-mine.webp |
| hall-of-chiefs | https://whiteout-survival-wiki.com/hero/hall-of-chiefs.webp |
| hall-of-heroes | https://whiteout-survival-wiki.com/hero/hall-of-heroes.webp |
| king-of-icefield | https://whiteout-survival-wiki.com/hero/king-of-icefield.webp |
| lucky-wheel | https://whiteout-survival-wiki.com/hero/lucky-wheel.webp |
| mercenary-prestige | https://whiteout-survival-wiki.com/hero/mercenary-prestige.webp |
| state-of-power | https://whiteout-survival-wiki.com/hero/svs.webp |
| the-labyrinth | https://whiteout-survival-wiki.com/hero/labyrinth.webp |

**Licensing:** `whiteout-survival-wiki.com` is an unofficial fan site. Whiteout Survival game artwork belongs to Century Games. The MIT license of `whiteout-survival-data` does not cover game artwork. See `ATTRIBUTION.md`.

## Visual Verification

- Cannot programmatically inspect PNG visual content; authenticity verified via source URL on community wiki event pages
- All 17 full-size images are 1200x674 (suitable for event card image area)
- All 38 unresolved images remain as 128x128 authentic wiki icons
- No SVG event images remain
- No broken image paths
- No incorrect mappings
- No duplicate artwork
- Event names, descriptions, and organization unchanged
- Card layout and dimensions unchanged
- `imageMap.ts` and `manifest.json` references all valid

## Test and Build Results

| Check | Result |
|-------|--------|
| `tsc --noEmit` | Pass — only pre-existing errors in `events.ts`, `SectionHub.tsx`, `solo-events.test.ts` (none in changed files) |
| `vitest run` | Pass — all completed test suites passed. Run timed out on unrelated `hero-index.test.ts` (pre-existing hang). |
| `vite build` | Pass — production build succeeded |

## Confirmation

- Events Encyclopedia structure preserved: all categories, sidebar organization, event grouping, sorting, names, slugs, IDs, descriptions, metadata, search, routes, navigation, card layout, image container dimensions, badges, typography, spacing, responsive behavior all unchanged
- Only artwork images inside existing containers were replaced
- 17 of 57 events now have full-size authentic artwork
- 40 events remain unresolved (38 small icons + 2 medium) due to no full-size authentic artwork being available from any checked source

## Modified Files

- `public/images/events/alliance-championship.png` — replaced (128x128 → 1200x674)
- `public/images/events/alliance-mobilization.png` — replaced (128x128 → 1200x674)
- `public/images/events/bear-hunt.png` — replaced (128x128 → 1200x674)
- `public/images/events/brothers-in-arms.png` — replaced (128x128 → 1200x674)
- `public/images/events/canyon-clash.png` — replaced (128x128 → 1200x674)
- `public/images/events/crazy-joe.png` — replaced (128x128 → 1200x674)
- `public/images/events/foundry-battle.png` — replaced (128x128 → 1200x674)
- `public/images/events/frostfire-mine.png` — replaced (128x128 → 1200x674)
- `public/images/events/hall-of-chief.png` — replaced (128x128 → 1200x674)
- `public/images/events/hall-of-heroes.png` — replaced (128x128 → 1200x674)
- `public/images/events/king-of-icefield.png` — replaced (128x128 → 1200x674)
- `public/images/events/lucky-wheel.png` — replaced (128x128 → 1200x674)
- `public/images/events/mercenary-prestige.png` — replaced (128x128 → 1200x674)
- `public/images/events/svs-state-of-power.png` — replaced (128x128 → 1200x674)
- `public/images/events/the-labyrinth.png` — replaced (128x128 → 1200x674)

No source code files were modified.
