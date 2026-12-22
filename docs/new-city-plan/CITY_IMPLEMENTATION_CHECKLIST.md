# Qubit City mandatory implementation checklist

Date: 2026-12-22. Status is evidence-based. `[x]` means implemented and verified. `[-]` means partially implemented and verified only for the stated scope. `[ ]` means not implemented. `[!]` means blocked.

## Phase 1 repository inspection

- [x] Inspect map architecture. Sources `harbor.ts`, `geography.ts`, `coast.ts`, `districtGround.ts`, `pavement.ts`. Test `check-city-geography.cjs`. Result 38 paths, 49 sites and 66 footprints.
- [x] Inspect building placement and coordinates. Sources `harbor.ts`, `eastLots.ts`. Test geography scan. Result no footprint violations.
- [x] Inspect terrain, vegetation and asset pipeline. Sources `biomes.ts`, terrain modules, `streetMaterials.ts`. Test typecheck and build. Result passed.
- [x] Inspect rendering and sorting. Sources `coast.ts`, `harbor.ts`, world renderer. Test street seam audit and frame budget. Result passed on the clean rerun.
- [x] Inspect collision, walking and interactions. Sources `pavement.ts`, `harbor.ts`, `diversions.ts`. Test sidewalk pairs and door checks. Result passed.
- [x] Inspect existing tests and verification scripts. Evidence `IMPLEMENTATION_BASELINE.md`. Result recorded.

## Phase 2 civic road network

- [x] East-west civic avenue. Sources `geography.ts`, `coast.ts`. Test masterplan geometry and street samples. Result passed.
- [x] Merged civic intersections. Sources `sidewalks.ts`, `coast.ts`. Test 224 pan frames and asphalt samples. Result passed.
- [x] City Hall pedestrian plaza. Source `coast.ts`. Screenshot `screenshots/civic.png`. Result visually inspected day and night.
- [x] Hospital emergency entrance and bay markings. Source `coast.ts`. Screenshot `screenshots/civic.png`. Result visually inspected.
- [x] Police roundabout. Sources `geography.ts`, `coast.ts`. Screenshot `screenshots/civic.png`. Result visually inspected.
- [x] Hotel parking and bus stop. Source `coast.ts`. Screenshot `screenshots/civic.png`. Result visually inspected.
- [x] Remove accidental floor dots. Source `coast.ts`. Screenshot `screenshots/market.png`. Result no obsolete diamond inlays.
- [x] Road and sidewalk widths use shared materials. Sources `streetMaterials.ts`, `sidewalks.ts`. Test 11 asphalt samples and 224 panning frames. Result passed.
- [x] Road dead-end and connection checks. Sources `pavement.ts`, `harbor.ts`. Test closure scan and sidewalk pairs. Result passed for verified network.

## Phase 3 six zones

- [x] Northwest amusement, zoo and recreation. Sources geography and district modules. Screenshot `screenshots/northwest.png`. Result visible in live capture.
- [x] West-central theatre, station, pool and cultural district. Screenshot `screenshots/west-central.png`. Result visible in live capture.
- [x] Center civic district. Screenshot `screenshots/civic.png`. Result visible in live capture.
- [x] North airport, mountains and cave. Screenshot `screenshots/north.png`. Result visible in live capture.
- [x] East residential, entertainment, military and industrial parcels. Screenshot `screenshots/east.png`. Result visible in live capture.
- [x] South harbor, marina, beach, prison and waterfront. Screenshot `screenshots/south.png`. Result visible in live capture.
- [x] Formal six-zone district ownership is defined in `districtZones.ts` and covered by `districtZones.test.ts`.

## Phase 4 terrain and natural transitions

- [x] Mixed snow-to-grass transition. Source `biomes.ts`. Screenshot `screenshots/snow-transition.png`. Result visually inspected.
- [x] Foothill, rocky and snowy pine transition. Sources biomes and ridge modules. Screenshot `screenshots/mountain.png`. Result visible.
- [x] Coastal promenade, sandy beach and piers. Sources coast and waterfront modules. Screenshot `screenshots/south.png`. Result visible.
- [x] Forest clearings, varied tree heights and trails. Sources ridge and vegetation modules. Screenshot `screenshots/forest.png`. Result visible.
- [x] Mountain lake and waterfall. Sources `highlands.ts`, `districtGround.ts`. Screenshot `screenshots/mountain.png`. Result visible.
- [-] Elevation now exposes deterministic height sorting and collision queries, and harbor layers use the sort key. Full walk-grid height-field collision integration remains open. Geography and street checks pass.

## Phase 5 landmarks

- [x] City Hall plaza and landscaping. Source `coast.ts`. Civic screenshot passed.
- [x] Hospital emergency driveway and ambulance bay. Source `coast.ts`. Civic screenshot passed.
- [x] School sports, playground and drop-off. Sources district modules. Northwest screenshot passed.
- [x] Hotel parking, garden and entrance. Civic screenshot passed.
- [x] Airport forecourt, parking and transit stop. North screenshot passed.
- [x] Farm fields, barns and agricultural roads. East and farm screenshots passed.
- [x] Military perimeter and controlled entrance. East screenshot and closure checks passed.
- [x] Trailer Park internal paths and community area. East screenshot passed.
- [x] Cinema plaza and restaurant-side connections. East screenshot passed.
- [x] Harbor warehouse, fish-market and customs frontage. South screenshot passed.
- [x] Prison perimeter and service entrance. South screenshot and closure checks passed.
- [x] Zoo visitor entrance and themed enclosures. Northwest screenshot passed.

## Phase 6 districts

- [x] Central railway station connects existing walking and bus transfers. Sources `journeys.ts`, `railSchedule.ts`. Test `transfers.test.ts` passed.
- [x] Residential streets and local parks. Sources residential modules. East screenshot passed.
- [x] Industrial and logistics frontage. Sources service and harbor modules. Closure scan passed.
- [x] University, research and laboratory frontage. Existing Lab/QX district screenshot passed.
- [x] Sports complex. Sources district modules. Northwest screenshot passed.
- [x] Waterfront restaurants, shops and walking paths. South screenshot passed.

## Phase 7 transport

- [x] Central roundabout and road hierarchy. Geography and street checks passed.
- [x] Existing tram and rail primitives render and transfer through existing lines. Transfer tests passed. `railSchedule.ts` now publishes a typed alternate-track graph and closure-aware routes.
- [-] A through-tram loop now connects central station, downtown, airport and beach in the journey model and has a visible exterior route/vehicle renderer. Focused transfer and destination tests pass. The live capture exists at `~/Projects/Qubit-City-Review/curbs/after/through-tram-live.png`, but route visibility still needs owner review.
- [x] Existing bridges, tunnels and pier approaches are included in geography. Closure scan passed.
- [x] Crosswalks, pedestrian links and walking paths. Street and sidewalk checks passed.
- [x] Bus stops and parking at existing major destinations. Street captures passed.
- [x] Cargo, scheduled traffic, ambient traffic and fire response use atomic closure planning. Closure suite passed 15 focused tests.
- [-] Air, sea and rail traffic now have atomic closure planners. Rail closures publish an active stop sequence and use the alternate-track graph; live closure capture remains open.

## Phase 8 waterfront and island

- [x] Lighthouse and western waterfront detail. South capture passed.
- [x] Harbor fishing and customs frontage. South capture passed.
- [x] Marina and yacht activity. South capture passed.
- [x] Beach and waterfront restaurant district. South capture passed.
- [x] Coastal walking path and pier entrances. South capture and street checks passed.
- [x] Small islands and palm scenery. South capture passed.
- [x] Billionaire Island has an existing ferry/pier connection. Landing and closure checks passed.
- [-] Ferry route is functional in the existing yacht journey system, but it is not part of street closure rerouting.

## Technical and visual gates

- [x] Duplicate and invalid footprint checks. Geography scan passed.
- [x] Broken road connection and closure checks. 19,581 centerline cells and 14 closure scenarios passed.
- [x] Unreachable destination checks. 2,352 sidewalk pairs and nine landmark doors passed.
- [x] Road seams and tile boundaries. 224 pan frames passed.
- [x] Maximum-zoom and day/night captures. Evidence gallery and screenshots directory generated.
- [x] Production build and strict typecheck passed.
- [x] Client suite passed 185 files and 1,903 tests.
- [-] Static interior and lounge background caching is implemented, and the frame probe now warms the selected venue for 2.5 seconds. The latest run still reached interior p95 83.4 ms against the 50.5 ms gate, so sustained performance remains open.
- [-] Exterior artwork now has explicit plant, animal and structural variant manifests, a coverage resolver for all 49 lot IDs, and forecourt variant selection. Individually authored bitmap replacement of every shared component remains incomplete.
- [ ] Owner visual approval is not recorded.

## Phase 9 ground, terrain and landscape quality redesign

- [x] Continuous deterministic meadow material replaces the old sparse repeated turf pattern. Source `terrainComposition.ts`, `horticulture.ts`. Test typecheck, build and day/night captures. Result inspected at maximum zoom.
- [x] Base terrain materials remain continuous for grass, forest, dirt, sand, stone, snow, rock, beach and water layers. Sources terrain and district modules. Geography and screenshots passed.
- [-] Organic material transitions use mixed snow bands, authored shore curves, deterministic multi-scale meadow variation, a shared edge-blend mask and pairwise transition entry points. Exhaustive shader/autotile coverage for every material-pair boundary remains open.
- [x] Grass has multiple compatible shades, grass blades, flowers, stones and contact shadows. Source `terrainComposition.ts`. Maximum-zoom farm capture inspected.
- [x] Parks and gardens retain curved paths, planters, varied trees, benches and fountains. Sources district and horticulture modules. Northwest and resort captures inspected.
- [x] Beach and waterfront include sand, wet-water edge, piers, rocks and promenades. Sources coast and waterfront modules. South capture inspected.
- [x] Forest and mountain ground include varied tree heights, clearings, trails, foothills and snow patches. Sources biomes, ridge and terrain modules. Mountain and snow captures inspected.
- [x] Roadside grass, curbs, paving and crosswalks are separated from the natural terrain layer. Sources coast, sidewalks and street materials. Street seam audit passed.
- [x] Terrain palette and deterministic seed are shared by exterior meadow surfaces. Source `terrainComposition.ts`. Typecheck and repeated captures passed.
- [x] Full-map and maximum-zoom captures were regenerated after the terrain implementation. Evidence `screenshots/terrain/` and `masterplan/index.html`.
- [-] Long-duration terrain performance and every possible material combination remain open. The frame-budget gate passed the clean run, while one loaded-host retry was flaky.
