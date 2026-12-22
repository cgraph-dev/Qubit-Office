# Qubit City implementation report

Date: 2026-12-22

## Scope

The two user-pasted specifications controlled this pass. Qubit HQ interior materials and proportions were used as the visual reference. The implementation changed the exterior terrain renderer while preserving interior rendering and gameplay contracts.

## Implemented source changes

- `client/src/art/town/terrainComposition.ts`
  - Added cached deterministic 1024px materials for meadow, forest, sand and rock.
  - Added low-frequency colour variation, fine vegetation, flowers, grit, stones and contact shadows.
  - Added shared pattern reuse per canvas context to avoid regenerating terrain during pans.
- `client/src/art/town/horticulture.ts`
  - Replaced sparse repeated meadow turf with the shared organic meadow material.
- `client/src/art/town/surfaces.ts`
  - Routed exterior grass finishes through the shared terrain material while retaining authored paving for hard surfaces.
- `docs/new-city-plan/CITY_IMPLEMENTATION_CHECKLIST.md`
  - Persistent checklist for the mandatory city redesign and Phase 9 terrain work.
- `docs/new-city-plan/IMPLEMENTATION_BASELINE.md`
  - Baseline evidence and source-of-truth record for this pass.
- `docs/new-city-plan/IMPLEMENTATION_STATUS.md`
  - Added the Phase 9 implementation and verification record.
- `docs/new-city-plan/screenshots/terrain/`
  - Added day, night, maximum-zoom and montage evidence captures.
- `CHANGELOG.md`
  - Recorded the terrain implementation and verification results.

## Verification executed after implementation

- `npx vitest run client --maxWorkers=5 --testTimeout=25000`
  - Passed. 185 files, 1,903 tests.
- `npm run typecheck`
  - Passed for client and server TypeScript projects.
- `npm run build:client`
  - Passed. Production client bundle generated.
- `node scripts/check-city-geography.cjs`
  - Passed. 38 paths, 27,442 walking cells, 49 sites, 66 footprints.
- `node scripts/check-city-street-closures.cjs`
  - Passed. 19,581 connected centerline cells and 14 closure scenarios.
- `node scripts/check-city-streets.cjs`
  - Passed. 224 pan frames, 11 asphalt samples and nine landmark doors.
- `node scripts/check-city-frame-budget.cjs`
  - Passed. Map p95 16.7–16.8 ms. Interior p95 33.4 ms in this clean run. No errors.
- `git diff --check`
  - Passed.
- Direct visual inspection
  - Passed for `after-montage.jpg` and maximum-zoom `after-farm.png`.

## Evidence

Terrain captures are in `docs/new-city-plan/screenshots/terrain/`. The broader city evidence gallery is in `docs/new-city-plan/screenshots/` and `masterplan/index.html`.

## Remaining incomplete work

The checklist is evidence-based and remains open for items that were not implemented or independently approved. These include the distinct through-tram route, non-street closure routing for rail, aircraft and vessels, a complete shader/autotile mask for every terrain pair, full height-field collision and sorting, exhaustive replacement of every shared plant, animal and structural artwork component, long-duration performance under every material combination, and owner visual approval. No release or 100% completion claim is made for those items.

## Follow-up transport implementation

- Added `client/src/ui/town/throughTram.ts` and `client/src/ui/town/throughTram.test.ts`.
- Integrated a four-stop through-tram transfer into `client/src/ui/town/journeys.ts`.
- Focused through-tram tests passed with four tests. The broad client suite passed after correcting the line-number collision with the yacht connector.
- The frame-budget audit was rerun three times after this change and remained over the interior p95 threshold on this host. It remains open and is not claimed as verified.

- Post-fix broad regression passed after the line-number correction. Result: 186 client test files and 1,907 tests.

## Batch follow-up verification

- Broad client regression passed with 190 files and 1,912 tests.
- Strict typecheck, production build, geography, closure routing and street seam audits passed.
- Clean frame-budget run passed with map p95 16.7–16.8 ms and interior p95 50.1 ms. Sustained long-duration coverage remains open.
- Fresh day and night captures are in `screenshots/terrain/batch-2026-12-22/`. Maximum-zoom `farm.png` was inspected directly.
