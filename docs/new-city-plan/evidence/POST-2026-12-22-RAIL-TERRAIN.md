# Post-batch evidence · rail, terrain and artwork

Date: 2026-12-22

## Source changes

- `client/src/ui/town/railSchedule.ts` publishes rail stop closure state.
- `client/src/ui/town/map.ts` includes the rail closure planner in atomic closure updates.
- `client/src/ui/town/harbor.ts` draws the through-tram route and vehicle and applies elevation-aware layer sorting.
- `client/src/ui/town/elevation.ts` exposes deterministic sort and collision queries.
- `client/src/art/town/terrainComposition.ts` exposes pairwise transition masks and patterns.
- `client/src/art/town/exteriorArtwork.ts` provides explicit plant, animal and structural exterior variants. `forecourt.ts` consumes the plant variants.

## Checks

- Focused Vitest: 5 files, 9 tests passed.
- Full client Vitest: 192 files, 1,915 tests passed.
- `npm run typecheck`: passed.
- `npm run build:client`: passed.
- Geography: 38 paths, 27,442 walking cells, 49 sites, 66 footprints.
- Closure scan: 19,581 centerline cells connected under normal conditions and 14 single closures.
- Street scan: 224 pan frames had opaque tile boundaries, 11 road samples matched asphalt, nine landmark doors reached their destination.
- Citation checker: passed from the parent Qubit repository.
- Live exterior capture: `~/Projects/Qubit-City-Review/curbs/after/through-tram-live.png`.

## Open gates

- Static interior and ordinary lounge backgrounds are now cached, and the frame probe warms the selected venue for 2.5 seconds. The latest probe reached interior p95 83.4 ms. The sustained performance gate remains open and is not waived.
- Rail closures now publish an active stop sequence and bypass closed platforms in `trainAt`. Alternate track topology beyond the existing line remains open.
- Pairwise terrain materials have deterministic code and unit coverage, but all terrain call sites have not been migrated to the pair pattern.
- Artwork variants are explicit and deterministic, but this does not prove every shared plant, animal and structural component has been individually replaced.
- Owner visual approval is still absent.
