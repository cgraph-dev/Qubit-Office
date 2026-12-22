# Post-batch evidence · rail, terrain and artwork

Date: 2026-12-22

## Source changes

- `client/src/ui/town/railSchedule.ts` now publishes a typed alternate-track graph and closure-aware deterministic topology routes.
- `client/src/ui/town/map.ts` includes the rail closure planner in atomic closure updates.
- `client/src/ui/town/harbor.ts` draws the through-tram route and vehicle and applies elevation-aware layer sorting.
- `client/src/ui/town/elevation.ts` exposes deterministic sort and collision queries.
- `client/src/art/town/terrainComposition.ts` exposes pairwise transition masks and patterns; `client/src/world/render/terrainRenderer.ts` and `districtGround.ts` route terrain fills through the pairwise blend entry point.
- `client/src/art/town/exteriorArtwork.ts` provides explicit plant, animal and structural exterior variants plus a coverage resolver. `exteriorArtwork.test.ts` checks every mainland, annex and harbor lot.
- `client/src/ui/town/roadMarkings.ts` now renders shadowed road dashes and a reserved cyan transit-guide layer on the civic avenue. `roadMarkings.test.ts` verifies guide spacing and junction exclusion.
- `client/src/ui/town/sidewalks.ts` applies a shared inset seam treatment to non-road paving.
- `client/src/ui/town/eastArt.ts` updates the airport entrance and terminal facade trim to the HQ interior palette and proportions.

## Checks

- Focused Vitest: rail and artwork tests, 5 tests passed.
- Full client Vitest: 360 files, 4,128 tests passed, 4 skipped, with `--testTimeout=20000` to avoid worker-startup false timeouts.
- `npm run typecheck`: passed.
- `npm run build:client`: passed.
- Infrastructure audit: 56 checks passed. City audit: 19,581 centerline cells connected under normal conditions and 14 single closures. Ultimate plan parser: 83 checklist IDs parsed.
- Road-focused Vitest: 4 files, 31 tests passed.
- Full client Vitest after the road pass: 360 files, 4,129 tests passed, 4 skipped.
- World capture script completed and generated `/tmp/qubit-road-review/world-cidade.png` plus the standard city screenshots without browser errors.
- Geography: 38 paths, 27,442 walking cells, 49 sites, 66 footprints.
- Closure scan: 19,581 centerline cells connected under normal conditions and 14 single closures.
- Street scan: 224 pan frames had opaque tile boundaries, 11 road samples matched asphalt, nine landmark doors reached their destination.
- Citation checker: passed from the parent Qubit repository.
- Live exterior capture: `~/Projects/Qubit-City-Review/curbs/after/through-tram-live.png`.

## Open gates

- Static interior and ordinary lounge backgrounds are now cached, and the frame probe warms the selected venue for 2.5 seconds. The latest probe reached interior p95 83.4 ms. The sustained performance gate remains open and is not waived.
- The runtime frame-budget probe remains open. With the installed Chromium binary, the map sample reached p95 66.6 ms on one run and the interior sample reached p95 116.7 ms on another, above the 50.5 ms gate. These are recorded failures, not waived.
- Rail alternate-track topology is implemented and unit-tested. A live visual capture of a closure switching to the alternate rail alignment remains open.
- The shared terrain renderer now accepts pairwise transitions and the district ground call site supplies one. A static exhaustive audit of every material-pair boundary remains open.
- Artwork coverage is exhaustive across the 49 mainland/annex/harbor lot IDs in the source registry, but this is a deterministic role-selection system. Individually authored bitmap replacement for every shared component and owner visual approval remain open.
- Owner visual approval is still absent.

## Street and airport review, December 22

- [x] Production build and type checks passed at b663f5b2. The largest JS file was 407,521 bytes, the largest town file 207.27 kB and app 258.81 kB. Vite's 500 kB threshold is unchanged. The separate native config extension advisory remains.
- [x] Vitest ran client/src/ui/town and client/src/art/town with 514 tests passing across 94 files at b663f5b2.
- [x] Geography checked 38 paths, 27,442 walking cells, 49 sites and 66 footprints. Sidewalks checked 6,142 wide cells and 2,352 pairs. Infrastructure passed 56 checks. The network audit covered 19,581 cells and 14 single closures. Street art and 34 facades passed at day, dusk and night for the facade suite.
- [x] Chromium on the mock production client centered [35 rainy junctions](streets/junctions.jpg) at 23:00 on 5fcf7567. The landmark sweep passed for 49 destinations on fd05d749. Traffic checked six bus routes, seven paths and three classic roundabouts. These checks do not prove every possible vehicle pairing clears at every instant.
- [x] Inspected the [avenue](streets/avenue.png), [hospital approach](streets/approach.png) and [terminal](streets/terminal.png) on fd05d749. Inspected [parking](streets/parking.png) and [causeway](streets/causeway.png) again after the final curb fix on b663f5b2. The static server returned 404 for the unrelated city-team API. Live team data was outside these mock captures.
- [ ] Owner approval of road and airport art was requested separately. Neither approval has been recorded.

## Through-tram and police junction · 3763de94

- [x] Four curved tram legs share distances and two-second stops with boarding and alighting. Dense blocks use tunnels. Inspect the [viaduct](tram-circle/viaduct.png) and [waterfront trestle](tram-circle/trestle.png). The [built client bridge](tram-circle/liveBridge.png) shows the span between passes.
- [x] Civic traffic and scheduled services follow curved approaches around the police island. A first pass found rear overhang outside the road. After widening the approaches all 1,332 sampled bus corners fit the asphalt. Inspect the [fixed frame](tram-circle/precinct.png) and [built client](tram-circle/liveCircle.png). Built captures used mock data. The static server lacked the city-team API.
- [x] Run `node scripts/check-city-pixels.cjs` with CHROMIUM_PATH pointing to Chromium and CITY_FRAMES set to a capture directory. At renderer time 14 the exterior canvas and ambient traffic covered 8,976 × 2,522 pixels for each combination of default, Christmas and Halloween with night factors 0, 0.5 and 1. Across 203,737,248 pixel comparisons, zero transparent holes and zero RGBA changes between repeated renders. Both exposed spans passed 1,308 frame checks in total at 60 samples per second for tram visibility and clipping.
- [x] Client build, type check and 517 town and town art tests across 95 files passed. Traffic, geography, animation frames, audit and infrastructure scripts passed before the final approach widening.
- [ ] Pixel repeatability cannot detect a consistently misplaced asset. Review across all animation times, weather, DOM overlays and devices remains open, as does sustained frame budget verification.
