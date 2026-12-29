# Events Phase 11.6 Deep Artwork Recovery Report

## Summary

Phase 11.6 recovered authentic full-size artwork for 21 of the remaining 40 events with small icons, using the Whiteout Survival Community Wiki poster gallery at `whiteoutsurvivalwiki.com/posters/`. Each poster page contains an "HD Original" link to a full-size image hosted on AWS via the wiki proxy. Thumbnail webp images were downloaded from `/wp-content/themes/whiteout-wiki-local/assets/images/source-static/`, dimensions verified (all >= 1600x900), then converted to PNG with sharp and placed in `public/images/events/`.

No changes were needed to `src/data/imageMap.ts` or `public/images/manifest.json` since all replacements were PNG→PNG with unchanged filenames.

## Events Upgraded to Full-Size Artwork

| Event | File | Source Poster Slug | Dimensions | Source URL |
|-------|------|-------------------|------------|------------|
| dream-memory | dreamscape-memory.png | dream-memory | 1600x900 | whiteoutsurvivalwiki.com/posters/dream-memory/ |
| treasure-hunter | treasure-hunter.png | treasure-hunter | 2560x1440 | whiteoutsurvivalwiki.com/posters/treasure-hunter/ |
| ginas-revenge | ginas-revenge.png | ginas-counterattack | 2560x1440 | whiteoutsurvivalwiki.com/posters/ginas-counterattack/ |
| crazy-joe | crazy-joe.png | crazy-joey | 2560x1440 | whiteoutsurvivalwiki.com/posters/crazy-joey/ |
| vision-of-dawn | vision-of-dawn.png | vision-of-dawn | 2560x1440 | whiteoutsurvivalwiki.com/posters/vision-of-dawn/ |
| heros-mission | heros-mission.png | heros-mission | 2560x1440 | whiteoutsurvivalwiki.com/posters/heros-mission/ |
| mia-fortune | mia-fortune.png | fortune-telling | 2560x1440 | whiteoutsurvivalwiki.com/posters/fortune-telling/ |
| frostdragon-tyrant | frostdragon-tyrant.png | frost-dragon-awakening | 2560x1440 | whiteoutsurvivalwiki.com/posters/frost-dragon-awakening/ |
| state-merger | state-merger.png | kingdom-merge | 2560x1440 | whiteoutsurvivalwiki.com/posters/kingdom-merge/ |
| armament-competition | armament-competition.png | all-out-assault | 2560x1440 | whiteoutsurvivalwiki.com/posters/all-out-assault/ |
| alliance-showdown | alliance-showdown.png | showdown | 2560x1440 | whiteoutsurvivalwiki.com/posters/showdown/ |
| tundra-album | tundra-album-2.png | snow-country-album | 3840x2160 | whiteoutsurvivalwiki.com/posters/snow-country-album/ |
| tundra-arms-league | tundra-arms-league.png | snow-weapon-league | 2517x1416 | whiteoutsurvivalwiki.com/posters/snow-weapon-league/ |
| deadshot | deadshot.png | bullseye | 2560x1440 | whiteoutsurvivalwiki.com/posters/bullseye/ |
| home-beyond | home-beyond.png | homeland-and-beyond | 3840x2160 | whiteoutsurvivalwiki.com/posters/homeland-and-beyond/ |
| state-transfer-event | state-transfer-event.png | migration-path | 2560x1440 | whiteoutsurvivalwiki.com/posters/migration-path/ |
| tundra-trading-station | tundra-trading-station-guide.png | snowfield-trade-route | 2560x1440 | whiteoutsurvivalwiki.com/posters/snowfield-trade-route/ |
| fishing-event | fishing-tournament.png | ice-cave-fishing | 2560x1440 | whiteoutsurvivalwiki.com/posters/ice-cave-fishing/ |
| journey-of-light | journey-of-light.png | journeys-start | 2560x1440 | whiteoutsurvivalwiki.com/posters/journeys-start/ |
| sunfire-castle | sunfire-castle.png | capital-siege | 2560x1440 | whiteoutsurvivalwiki.com/posters/capital-siege/ |
| vault-of-enigma | vault-of-enigma.png | secret-chamber-treasure | 2560x1440 | whiteoutsurvivalwiki.com/posters/secret-chamber-treasure/ |

## Method

1. Fetched poster gallery at `whiteoutsurvivalwiki.com/posters/` to enumerate available posters
2. Visited individual poster pages at `whiteoutsurvivalwiki.com/posters/<slug>/` to find "HD Original" image URLs
3. Downloaded thumbnail webp images from `/wp-content/themes/whiteout-wiki-local/assets/images/source-static/<hash>/<name>-<hash>.webp`
4. Verified dimensions using sharp (all >= 1600x900, confirming full-size artwork)
5. Converted webp to PNG using sharp, replacing existing 128x128 PNG files
6. Deleted intermediate webp files after successful PNG conversion

Note: The direct "HD Original" URLs (`west-2.amazonaws.com/wp-content/uploads/...`) returned 404 via the wiki proxy. Thumbnail webp URLs from `source-static/` worked reliably.

## Events Still Missing Full-Size Artwork (19 events)

These events still use 128x128 icons. No matching poster pages were found in the wiki gallery:

1. beast-whisperer.png (128x128)
2. city-development.png (128x128)
3. crystal-reactivation.png (128x128)
4. daybreak-expedition.png (128x128)
5. defeat-nearby-beasts.png (128x128)
6. develop-new-tech.png (128x128)
7. flame-and-fang.png (128x128)
8. frosty-fortune-skin-event.png (128x128)
9. grow-your-heroes.png (128x128)
10. hero-rally.png (128x128)
11. officer-project.png (128x128)
12. plan-your-city.png (128x128)
13. power-up.png (128x128)
14. return-to-tundra.png (128x128)
15. snowbusters.png (128x128)
16. trial-event.png (128x128)
17. trusted-chief.png (128x128)
18. war-preparation.png (128x128)
19. working-overtime-2.png (128x128)

## Verification

- TypeScript typecheck: No new errors (344 pre-existing errors in events.ts, SectionHub.tsx, solo-events.test.ts unchanged)
- Vitest: 177 passed across 11 suites
- Vite build: Succeeded (chunk size warnings are pre-existing)

## Files Changed

Replaced 21 PNG files in `public/images/events/` with full-size authentic artwork. No source code or manifest changes required.
