# EVENTS Phase 11.1 — Visual Polish Final Report

**Verdict:** Phase 11.1 (events visual polish & Arabic naming) is **complete and verified**. Work is **local-only** — no commit, push, or deploy was executed by the agent. Phase 11 changes remain uncommitted in the working tree for user review.

## Scope
- Arabic event-name corrections in `src/data/soloEvents.ts`.
- 56 regenerated event artworks (1024×1024) in `public/images/events/`.
- UX/visual enhancements in `src/pages/EventsIndex.tsx`, `src/pages/EventsSection.tsx`, `src/pages/EventPage.tsx`, `src/App.tsx`, `src/components/layout/Sidebar.tsx`.
- `public/images/manifest.json` regeneration/sync.
- E2E coverage via `tests/e2e/events-encyclopedia.spec.ts`.
- Temp-script cleanup.

## Verification Results (final tree)
| Check | Result |
|---|---|
| `vitest run` | **11 files / 177 tests passed** |
| `tsc --noEmit` | Only **pre-existing** errors: `src/data/events.ts` (323), `src/pages/SectionHub.tsx` (3), `tests/unit/solo-events.test.ts` (18) — all in unmodified files. **0 new** errors in any Phase 11 file or the e2e spec. |
| `vite build` | **exit 0** (pre-existing chunk-size >500 kB warning only) |
| E2E events spec (real `playwright.config.ts`, chromium) | **16/16 passed** |
| `manifest.json` vs `EVENT_IMAGES` | **IN SYNC** — 57 = 57 keys, 0 key diffs, 0 image-path diffs |

## manifest.json Sync
- `events.bySlug`: **33 → 57** (33 preserved in original order + 24 newly added + `daybreak-expedition` name corrected to "Daybreak Expedition").
- `counts.events`: **30 → 57**.
- `events.missing`: **25 → 0**.
- Only the `counts` and `events` sections were changed; `heroes`/`buildings`/`facilities`/`pets`/`items`/`gearFiles` untouched.
- Regenerated from: 56 `id`/`name` pairs in `src/data/soloEvents.ts`, the `daybreak-expedition` name from `src/data/events.ts`, and the authoritative 57 image paths from `src/data/imageMap.ts` (`EVENT_IMAGES`). Existing entries preserved (schema, `libraryId`, `renamed`, order).
- Validation: 0 missing image files, 0 format/slug mismatches. Backup (`manifest.json.bak-phase111`) created and removed after validation. `manifest.json` is a tracked modification (`git status: M`).

## E2E Test Robustness Fixes (test-infra only — no app behavior change)
The spec was made reliable under the canonical chromium config without weakening app-asset detection:
1. **Type fixes** — cast img nodes to `HTMLImageElement` (resolved 5 TS errors in `tests/e2e/events-encyclopedia.spec.ts`).
2. **Same-origin-only failure filtering** — `expectClean` now fails only on same-origin app-asset `requestfailed`; external Google-Fonts CDN (`fonts.gstatic.com`, Cairo) failures are ignored (environmental in sandboxed chromium; the app has font fallbacks).
3. **Benign abort filter** — `ERR_ABORTED` (lazy-load cancellations under parallel execution) are ignored; `waitEventImages` and the dedicated "all 56 images" test still guarantee every event image actually loads (complete + naturalWidth > 0), so genuinely broken images still fail.
4. **Aggregation timeout** — `test.setTimeout(180_000)` on the heavy 4-section "all 56 images" test (the 30s default was too low for 4 sections × scroll+wait).

These resolved a real 11-failure → 1-failure → **0-failure** progression under the canonical config. App image integrity is still enforced independently (per-section image counts, per-image load checks, and the 56-unique-image assertion).

## Pre-existing Issues (out of scope, untouched)
- `src/data/events.ts`: ~323 `EventReward`/`EventStrategy` literal mismatches (not modified in Phase 11).
- `src/pages/SectionHub.tsx`: 3 errors (`relatedGenerations` possibly undefined, `strategyAr` missing) (not modified).
- `tests/unit/solo-events.test.ts`: 18 errors (optional chaining / node types) (not modified).
- `tundra-arms-league.png` exists on disk but is unreferenced; the mapped asset is `tundra-arms-league.webp` (original png retained) — intentional.
- `daybreak-expedition` is a real event in `src/data/events.ts` (not one of the 56 `soloEvents`) and is now correctly included in both `manifest.events.bySlug` and `EVENT_IMAGES` (57 total).

## Temp Cleanup Performed
Removed: `_gen-images.mjs`, `_verify-images.mjs`, `_names.mjs`, `_analyze.mjs`, `tmp-pw.config.ts`, `tmp-image-audit.json`, `tmp-image-meta.json`, `tmp-image-verify.json`, `manifest.json.bak-phase111`, and `tmp-*.txt`/`tmp-e2e.txt` logs. Root working tree is clean of `_`/`tmp-` artifacts. Kept: `tests/e2e/events-encyclopedia.spec.ts`, `tests/e2e/screenshots/`, reports, source, `manifest.json`, `imageMap.ts`, and canonical `scripts/` tooling.

Note: `tests/e2e/` also contains pre-existing scratch `visual-audit.test.ts` / `visual-audit-v2.test.ts` (untracked, not modified here); the events spec above passes under the canonical config.

## Git / Delivery State
- Phase 11 changes are **uncommitted** (working tree). No commit, push, or deploy was performed (local-only constraint).
- `manifest.json` is a tracked modification; the 56 artworks, page/route/sidebar changes, e2e spec, and screenshots are working-tree changes.
- Phase 10 production deploy was **not executed** (Vercel CLI/auth unavailable) — requires user action.

## Recommended Next Steps (user)
1. Review the uncommitted working tree (including regenerated `manifest.json` and new e2e spec/screenshots).
2. Decide whether to commit/push Phase 11 (agent will not commit/push/deploy).
3. Execute the Phase 10 production deploy via the Vercel dashboard or CLI+auth, then live-verify `/events` routes.
4. Optionally address the pre-existing `tsc` errors listed above in a dedicated cleanup pass.
