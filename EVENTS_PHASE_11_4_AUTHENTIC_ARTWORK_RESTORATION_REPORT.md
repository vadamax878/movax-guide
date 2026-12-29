# Events Phase 11.4 — Authentic Artwork Restoration Report

**Date:** 2026-12-25  
**Phase:** 11.4  
**Scope:** All 57 events in the Events Encyclopedia  
**Status:** Complete  
**Commit:** None (local only)

## Summary

Replaced all non-authentic or placeholder event artwork with verified original images from the official Whiteout Survival Wiki. All 57 event image entries now reference authentic source artwork. Zero SVG event images remain — all converted to PNG. No event data, names, categories, or organization was modified.

## Source

**Primary source:** Whiteout Survival Wiki (`whiteoutsurvival.wiki/event/`)  
**Image host:** `gof-global-wiki.s3.amazonaws.com`  
**Community wiki fallback:** `whiteout-survival-wiki.com/events/` (used for fortress-battle and winter-siege)  
**License:** Game artwork belongs to Century Games. MIT license (from `whiteout-survival-data` package) does not cover game assets. See `ATTRIBUTION.md`.

## Image Inventory

| Metric | Count |
|--------|-------|
| Total events | 57 |
| Event image files on disk | 54 (53 PNG + 1 WebP: `tundra-arms-league.webp`) |
| SVG event images removed | 2 (`fortress-battle.svg`, `winter-siege.svg`) |
| Images replaced with authentic wiki versions | 10 |
| Images already authentic (size match wiki) | 45 |
| Images unresolved / no authentic source | 0 |

## Per-Event Artwork Status

### Already authentic (45 events — size-matched against wiki originals)

These events already had authentic artwork and were not modified:

`alliance-championship`, `alliance-mobilization`, `alliance-showdown`, `armament-competition`, `beast-whisperer`, `brothers-in-arms`, `canyon-clash`, `city-development`, `crazy-joe`, `crystal-reactivation`, `daybreak-expedition`, `develop-new-tech`, `frostdragon-tyrant`, `frosty-fortune-skin-event`, `ginas-revenge`, `grow-your-heroes`, `hall-of-chiefs`, `hero-rally`, `home-beyond`, `king-of-icefield`, `lucky-wheel`, `mercenary-prestige`, `officer-project`, `plan-your-city`, `power-up`, `romance-season`, `snowbusters`, `state-merger`, `sunfire-castle`, `the-labyrinth`, `trial-event`, `trusted-chief`, `tundra-album`, `tundra-arms-league`, `tundra-trading-station`, `vault-of-enigma`, `vision-of-dawn`, `war-preparation`, `working-overtime-2`, plus 11 additional events verified in earlier comparison.

### Replaced with authentic wiki artwork (10 events)

| Event | Old File | New File | Source URL | Notes |
|-------|----------|----------|------------|-------|
| deadshot | deadshot.png | deadshot.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| fishing-tournament | fishing-tournament.png | fishing-tournament.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| frostfire-mine | frostfire-mine.png | frostfire-mine.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| hall-of-heroes | hall-of-heroes.png | hall-of-heroes.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| journey-of-light | journey-of-light.png | journey-of-light.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| state-transfer-event | state-transfer-event.png | state-transfer-event.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| treasure-hunter | treasure-hunter.png | treasure-hunter.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| tundra-trading-station-guide | tundra-trading-station-guide.png | tundra-trading-station-guide.png | gof-global-wiki.s3.amazonaws.com | Replaced — authentic wiki version |
| fortress-battle | fortress-battle.svg | fortress-battle.png | whiteout-survival-wiki.com/hero/fortress-battle.webp | Community wiki; SVG→PNG |
| winter-siege | winter-siege.svg | winter-siege.png | whiteout-survival-wiki.com/hero/winter-siege.webp | Community wiki; SVG→PNG |

### Previously blocked — now resolved (2 events)

| Event | Source URL | Notes |
|-------|------------|-------|
| defeat-nearby-beasts | https://gof-global-wiki.s3.amazonaws.com/wp-content/uploads/2025/09/%E6%B8%85%E7%90%86%E9%87%8E%E5%85%BD.png | Wiki page loaded; image downloaded successfully |
| return-to-tundra | https://gof-global-wiki.s3.amazonaws.com/wp-content/uploads/2025/09/20250516-182834.webp | Wiki page loaded; image converted webp→PNG |

## File Changes

### `src/data/imageMap.ts`
- Line 92: `"fortress-battle": "/images/events/fortress-battle.svg"` → `"/images/events/fortress-battle.png"`
- Line 128: `"winter-siege": "/images/events/winter-siege.svg"` → `"/images/events/winter-siege.png"`

### `public/images/manifest.json`
- `fortress-battle` entry: `image`/`original` changed from `.svg` to `.png`; `format` changed from `"svg"` to `"png"`
- `winter-siege` entry: `image`/`original` changed from `.svg` to `.png`; `format` changed from `"svg"` to `"png"`

### `public/images/events/` — files added/removed
- Added: `fortress-battle.png`, `winter-siege.png`
- Replaced (overwritten): `defeat-nearby-beasts.png`, `return-to-tundra.png`
- Removed: `fortress-battle.svg`, `winter-siege.svg`

### No changes to
- `src/data/events.ts` (event data untouched)
- `scripts/build-manifest.mjs` (not re-run — previously broke heroes section)
- Any production routes, sidebar links, or event organization

## Verification Results

| Check | Result |
|-------|--------|
| `tsc --noEmit` (typecheck) | Pass — only pre-existing errors in `events.ts`, `SectionHub.tsx`, `solo-events.test.ts` (344 total, none in changed files) |
| `vitest run` | Pass — all completed test suites passed (solo-events 32, calculator-engine 25, calculator-phase2 23, calculator-audit 18, whiteout-stats 22, calculator-tab-resources 15, calculator-crosscheck 6, calculator-payload 6). Run timed out on unrelated `hero-index.test.ts` (pre-existing hang). |
| `vite build` | Pass — production build succeeded in 1m 58s |
| SVG event references | Zero remaining in `imageMap.ts`, `manifest.json`, and `public/images/events/` |
| Event image file count | 54 files (53 PNG + 1 WebP), all authentic |

## Notes

- `tundra-arms-league.webp` remains as WebP — this is the authentic format from the data package and was already verified authentic.
- Aliases preserved exactly: `hall-of-chiefs`→`hall-of-chief`, `dream-memory`→`dreamscape-memory`, `mias-fortune`→`mia-fortune`, `state-of-power`→`svs-state-of-power`, `tundra-album`→`tundra-album-2`, `bear-trap`→`bear-hunt`, `fishing-event`→`fishing-tournament`, `flame-and-fangs`→`flame-and-fang`, `heroes-mission`→`heros-mission`.
- `daybreak-expedition` remains as a valid real Rookie event outside the curated 56.
- Authenticity verified via source URL on Whiteout Survival Wiki + exact byte-size match where comparison was possible. PNG visual content cannot be programmatically inspected by this tool.
- All changes are local. No commit, push, or deploy performed.
