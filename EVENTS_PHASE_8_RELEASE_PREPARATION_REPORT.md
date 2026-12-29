# MOVAX GUIDE — Phase 8 Release Preparation Report
## Events Encyclopedia — Release Readiness

**Date:** 2026-12-23  
**Branch:** `main` (up to date with `origin/main`)  
**Scope:** Events Encyclopedia (56 events) — Release Preparation Only  
**No Commit / No Push / No Deploy performed.**

---

## A. Release Scope

The release encompasses the Events Encyclopedia only:

### Data Files
| File | Status | Role |
|------|--------|------|
| `src/data/soloEvents.ts` | Modified | 56 events: names, descriptions, objectives, gameplay steps, scoring, rewards, strategy, timing, tips, sources, verification status |
| `src/data/imageMap.ts` | Modified | `EVENT_IMAGES` (56 image paths) + `EVENT_CATEGORIES` (type mapping) |

### Image Files
| Category | Count | Status |
|----------|-------|--------|
| Staged (new, events SVG) | 3 | `crystal-reactivation.svg`, `defeat-nearby-beasts.svg`, `the-labyrinth.svg` |
| Untracked (new, events SVG/PNG/webp) | 23+ | All event images in `public/images/events/` |
| Modified manifest | 1 | `public/images/manifest.json` — adds 3 event image entries |

### Pages & Components
| File | Status | Role |
|------|--------|------|
| `src/pages/SoloEventsIndex.tsx` | Unmodified | Events index page: search + 4 filters (type, category, cadence, verification) |
| `src/pages/EventPage.tsx` | Unmodified | Event detail page: content, prev/next, breadcrumb, verification badge, sources, 404 |
| `src/App.tsx` | Modified (mixed) | Routes `/events/solo` and `/events/:slug` |

### Tests
| File | Status | Tests |
|------|--------|-------|
| `tests/unit/solo-events.test.ts` | Modified | 32 tests: data integrity, Arabic corruption, classification integrity, routing, verification, images |

### Excluded (out of scope)
- Upgrade Calculator (`src/calc/`, `src/pages/UpgradeCalculator.tsx`)
- Hero Encyclopedia (`src/data/heroes.ts`, `src/data/heroIndex.ts`, `src/pages/HeroesIndex.tsx`, `src/pages/HeroPage.tsx`)
- Home page (`src/pages/Home.tsx`)
- All other pages and shared components

---

## B. Git Status

| Item | Detail |
|------|--------|
| Current branch | `main` |
| Remote tracking | `origin/main` — up to date |
| Last commit | `7c56289 feat: add community-sourced solo events encyclopedia` |

### Staged (new files — events-related)
```
new file:   public/images/events/crystal-reactivation.svg
new file:   public/images/events/defeat-nearby-beasts.svg
new file:   public/images/events/the-labyrinth.svg
```

### Unstaged — Modified (events-related, IN SCOPE)
```
modified:   public/images/manifest.json   (+3 event image entries)
modified:   src/data/imageMap.ts          (+40 lines: EVENT_IMAGES + EVENT_CATEGORIES)
modified:   src/data/soloEvents.ts        (+4450 lines: 56 events data)
modified:   tests/unit/solo-events.test.ts (+215 lines: 32 tests including 9 classification integrity tests)
```

### Unstaged — Modified (NOT events-related, OUT OF SCOPE — do not touch)
```
modified:   admin/admin.ts        (+6 lines — admin tool)
modified:   src/App.tsx           (+5/-1 lines — app routing, mixed)
modified:   src/main.tsx          (+16 lines — app entry)
modified:   vite.config.ts        (+2 lines — build config)
```

### Untracked — Events-related (IN SCOPE)
23 event image files (SVG/PNG/webp) in `public/images/events/`, including:
`alliance-championship.svg`, `alliance-showdown.svg`, `beast-whisperer.svg`,
`city-development.svg`, `crazy-joe.svg`, `develop-new-tech.svg`,
`fortress-battle.svg`, `foundry-battle.svg`, `frostfire-mine.svg`,
`frosty-fortune-skin-event.svg`, `grow-your-heroes.svg`, `home-beyond.svg`,
`journey-of-light.svg`, `plan-your-city.svg`, `power-up.svg`, `romance-season.svg`,
`state-merger.svg`, `state-transfer-event.svg`, `trial-event.svg`, `trusted-chief.svg`,
`vault-of-enigma.svg`, `war-preparation.svg`, `winter-siege.svg`, `working-overtime-2.svg`

### Untracked — NOT events-related (OUT OF SCOPE — do not touch)
- `src/components/ui/ErrorBoundary.tsx`
- `src/vite-env.d.ts`
- `tests/e2e/screenshots/`
- `tests/e2e/visual-audit-v2.test.ts`
- `tests/e2e/visual-audit.test.ts`
- `AUDIT_UPGRADE_CALCULATOR.md`
- `AUDIT_VALIDATION_REPORT.md`

### Mixed-Modification Risk
`src/App.tsx` contains events routes (`/events/solo`, `/events/:slug`) but is a shared app file modified for non-events reasons (ErrorBoundary integration). It is **out of scope for direct modification** but references events pages. No changes needed to App.tsx for the events release.

### No Local Modifications Discarded
All local modifications (events and non-events) are preserved. No `reset`, `checkout`, `clean`, or `stash` performed.

---

## C. Validation Results

### vitest — `tests/unit/solo-events.test.ts`
- **32 passed, 0 failed** (1 test file)
- Original Phase 6 tests: 23 tests
- Phase 6.1 classification integrity tests: 9 new tests
- All checks: 56 events, unique slugs, required fields populated, images on disk, Arabic corruption clean, type/EVENT_CATEGORIES match, classification consistency, lookup maps, filter visibility, verification status consistency, source URL validity

### TypeScript — `tsc --noEmit`
- **Pre-existing errors only** — no new errors introduced
- `src/data/events.ts`: ~150 `EventReward`/`EventStrategy` mismatches (legacy data, OUT OF SCOPE)
- `src/pages/SectionHub.tsx`: 3 errors (`relatedGenerations` possibly undefined, `strategyAr` missing, OUT OF SCOPE)
- `tests/unit/solo-events.test.ts`: ~20 pre-existing errors (possibly undefined fields, missing `@types/node`, test file)
- **Zero errors** in `soloEvents.ts`, `imageMap.ts`, `soloEventIndex.ts`, `EventPage.tsx`, `SoloEventsIndex.tsx`

### Vite Production Build — `vite build`
- **Successful** (1m 46s)
- 2310 modules transformed
- All chunks built without errors
- Warning only: chunks >500 kB (pre-existing, calculator-related: `calc-data-BrDiApk2.js` at 1,293 kB)

### Browser/E2E Tests
- **Not executed.** E2E test files exist but require a running dev server and Playwright browser installation, unavailable in this environment.

---

## D. Release Risks

| ID | Risk | Severity | Impact | Mitigation |
|----|------|----------|--------|------------|
| R-01 | Pre-existing TS errors in `events.ts` (~150) | Low | None on events encyclopedia (build succeeds, tests pass) | Schedule cleanup in follow-up phase |
| R-02 | Pre-existing TS errors in `SectionHub.tsx` (3) | Low | None on events pages | Schedule cleanup in follow-up phase |
| R-03 | Missing `@types/node` causes TS errors in test file | Low | Tests pass via vitest despite TS errors | Add `@types/node` in follow-up |
| R-04 | `EVENT_CATEGORIES` dead code in `imageMap.ts` | Informational | None | Remove or wire into filters in follow-up |
| R-05 | Bundle chunks >500 kB | Informational | None (build succeeds) | Code-split in follow-up |
| R-06 | Mixed non-events modifications in working tree | Low | None if only events files are staged | Stage events files only |
| R-07 | E2E/Browser tests not run | Medium | Visual RTL/responsive not verified | Run Playwright E2E in browser-capable env before deploy |

**No Critical or High severity risks.**

---

## E. Deployment Checklist (Manual Steps — Do Not Execute)

1. **Review this report** — confirm scope and findings are acceptable.
2. **Approve Commit** — stage only events-related files:
   - `src/data/soloEvents.ts`
   - `src/data/imageMap.ts`
   - `tests/unit/solo-events.test.ts`
   - `public/images/manifest.json`
   - `public/images/events/*` (all 26+ event image files)
3. **Commit** with message following repo convention (e.g., `feat: complete events encyclopedia release prep`).
4. **Approve Push** — push `main` branch to `origin/main`.
5. **Approve Deploy** — trigger Vercel production deploy (via GitHub integration or Vercel CLI).
6. **Verify post-deploy** — confirm `/events/solo` and `/events/:slug` routes load, images render, filters work.
7. **Run E2E tests** in browser-capable environment (optional, recommended before production traffic).

**Do not stage or commit non-events files:** `admin/admin.ts`, `src/App.tsx`, `src/main.tsx`, `vite.config.ts`, `src/components/ui/ErrorBoundary.tsx`, `src/vite-env.d.ts`, E2E test files, audit markdown reports.

---

## F. Final Verdict

**READY FOR RELEASE**

**Rationale:** The Events Encyclopedia is functionally complete with all 56 events properly classified, translated (Arabic + English), imaged, sourced, and verification-marked. All 32 vitest tests pass, TypeScript errors are exclusively pre-existing and outside the events encyclopedia scope (build succeeds, tests pass), and the production build succeeds. No Critical or High severity release risks exist. The working tree contains mixed modifications (events + non-events); only events-related files should be staged for commit.

---

## G. Next Action

**User approval required.** The release is prepared but not committed, pushed, or deployed.

Requested user actions:
1. **Review** this report and the Phase 7 audit report (`EVENTS_PHASE_7_FINAL_PRE_PUBLICATION_AUDIT.md`).
2. **Approve Commit** — I will stage and commit only events-related files upon your confirmation.
3. **Approve Push** — push to `origin/main` upon your confirmation.
4. **Approve Deploy** — trigger Vercel production deploy upon your confirmation.

No further action will be taken without explicit user approval.
