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

## Visual sweep · 22 December 2026

- [x] On 4746d02c the [Chromium matrix](visual-sweep/coverage.json) ran 224 weather comparisons at 0.25 and 1.75 seconds. All seven rendered skies ran with both motion settings and both particle densities across eight viewport profiles. Clear remained transparent. Sparse clouds and fog remained static. All 954 registered PixelFX frames were read back. Every clip changed over time. Strike and potion include transparent frames.
- [x] Captured 48 [built UI views](visual-sweep/screens.jpg) across eight profiles from 320 × 568 to 3840 × 2160. Each ran one sky and one motion setting in the app. Checked map, labels, [search](visual-sweep/landscape-search.jpg), Hospital and advisory in all eight. Also checked floor tools and mission control in the four wide profiles. The search result passed a center hit test after two opens. Keyboard and touch navigation passed at widths 390, 844 and 1440.
- [x] [49 venues](visual-sweep/venues.jpg) passed room checks with 9,872 valid canvas color strings. All 49 exterior regions changed over six samples at noon and again at 23:00. Nearby traffic can contribute to region changes.
- [x] Checked [20 effects](visual-sweep/effects.png), [15,808 gesture palette renders](visual-sweep/colors.png), [1,000 pose and 310 effect samples](visual-sweep/motion.png), [26 paired exchanges across 13,580 frames](visual-sweep/performances.png), [34 facades in three light levels](visual-sweep/facades.jpg), 25,344 vehicle samples, 2,424 door samples, both holiday switches and vehicle lights. The scene matrix passed 192 routes, 700 scenes and 320 poses.
- [x] The original overflight check timed out at its old fixed camera target. Following the approach revealed a helicopter over the jet [before](visual-sweep/before.png). Inspected the [corrected crossing](visual-sweep/after.png) on 91a0c56c. The updated overflight check, build, type check and 517 town tests passed after changing aircraft draw order. The larger matrix preceded this last change.
- [ ] Physical devices, non-Chromium engines, every procedural animation instant and every possible combination of overlays, live data, locales and weather remain unverified. Screens used local mock sessions. The static server lacked the city-team API. No art approval is implied.

Reproduce with a static server serving dist/client at 127.0.0.1 port 17923, CHROMIUM_PATH set to Chromium, CITY_URL set to the local origin and CITY_FRAMES set to a writable output directory. Run `node scripts/check-city-visual-coverage.cjs` for the matrix and `node scripts/check-city-overflight.cjs /tmp/flight.png` for the crossing. The companion check-city scripts are navigation, rooms, exterior-motion, motion, animation-frames, matrix, performances, facades, fleet-art, holidays, door-palettes and lights.

## East district street and overlay review · dca07e90

- [x] Inspected the [nine street views](street-surfaces/streets.jpg), including the [transfer aisle](street-surfaces/transfer.png), [studio and cinema setbacks](street-surfaces/studios.png), [airport approach](street-surfaces/apron.png) and [shuttle turn](street-surfaces/turn.png). Four facade bounds now have regression checks for 12 rear and 3 side units of clearance.
- [x] `check-city-street-surfaces.cjs` traced 42 paths and 20,920 unique positions. Of these, 131 fell inside tunnel or police island exclusions. All other samples contained asphalt within a 7 × 7 neighborhood. This detects surface interruptions, not lane-edge precision.
- [x] The same script tested 756 compositions at the east district. Three themes × three darkness levels × two motion settings × two particle settings × three timestamps × seven weather modes. Quiet mode holds time at zero. Checked alpha coverage and whether weather changed the base frame.
- [x] Sidewalks connected all 2,352 ordered destination pairs. Geography checked 27,442 walking cells and 66 footprints. Traffic, street closures (14 single closures), city audit, nine door hits, 224 pan frames and 11 asphalt comparisons passed. Fixed-time repeats at nine theme/light combinations each had zero holes and zero changed pixels over 22,637,472 pixels. Client build, TypeScript and 519 tests in 95 town suites passed.
- [x] On 2a8bc635, `check-city-overlay-stack.cjs` captured [32 simultaneous UI states](street-surfaces/overlays.jpg) at 1440 × 900 in rain. Each binary combination of labels, feed, reduced motion, fewer particles and search ran once. Hospital passed the pointer test with search open. The first run exposed a particle control wrapping inside a quarter-width column. The rebuilt app passed the half-width layout check.
- [x] [Device sweep](street-surfaces/devices.jpg) on the rebuilt client using the same static server command above. The first process ended after effects (224 weather comparisons), phone, landscape and tablet. Ran the remaining five profiles with arguments `laptop wide desktop small uhd`. All eight profile checks passed across 48 captures.
- [ ] These finite checks sample the renderer and UI separately. They do not prove every possible overlap, every sidewalk edge, physical device, weather and animation instant. The mock server has no live team service.

## Street clearance and motion review · 23 December · 290c9fd2, aae3750d, 98c81ede

- [x] Reviewed [16 ground captures](streets-dec23/streets.jpg). Airport and entertainment through traffic bends around planted mini islands. Directional arrows follow straight stretches. Airport baggage movement and the boarding platform were shifted clear. Planted canopies reserve space during ground generation.
- [x] Checked 24 projected street facades, including HQ and City Hall. The street checks hit nine doors, sampled 12 asphalt positions and one arrow, and panned through 224 frames without transparent seams.
- [x] Checked 42 paths with 20,920 unique positions. Excluded 146 tunnel or island positions. Every remaining sample contained asphalt in a 7 × 7 neighborhood. The east district passed 756 sampled weather, light, theme, particle, motion and time compositions.
- [x] Geography counted 27,557 walking cells, 49 sites and 66 footprints. Sidewalk checks counted 6,206 wide cells and connected all 2,352 ordered destination pairs. Six bus routes and seven road or rail paths cleared the traffic checks. The closure test kept 19,567 centerline cells connected through 14 single closures.
- [x] Nine fixed-time repeats each had zero holes and zero pixel differences over 22,637,472 pixels. TypeScript, client build and 523 town tests in 95 files passed. The later control patch also passed a fresh client build and the arcade checks at widths 390 and 1182.
- [x] Ran `node scripts/check-city-motion-weather.cjs` with production effects on a separate canvas. Checked [10,080 compositions](streets-dec23/motion.json) at 360 clock positions across seven skies, two particle settings and two motion settings. Quiet frames stayed stable and active sequences changed. [Sample frames](streets-dec23/motion.png) show the effects together. The 30 Hz clock is a sampling interval, not a measured frame rate.
- [x] Ran `scripts/check-city-weather-stack.cjs` per sky against the built mock app in Chromium at 1280 × 800. The leaves run twice exposed a negative canvas radius in the guard control. After 98c81ede all 224 states passed without page errors. Verified weather caption, labels, feed, reduced motion, fewer particles, search visibility, canvas dimensions and the hospital result hit target when open. [21 screenshots](streets-dec23/weather.jpg) show masks 0, 19 and 31 for clear, rain, snow, fireflies, clouds, leaves and fog.
- [ ] Remaining coverage includes arbitrary event timing, other overlays, physical devices, live sessions, every curb and plant edge, unscheduled vehicle diversions and individual artwork approval. The street samples do not certify every sidewalk width.

## Airport pedestrian routes · 29891c72

- [x] Inspected the [west shuttle crossings](streets-dec23/westGate.png) and [roundabout sidewalk](streets-dec23/southGate.png). The basin path connects both crossings. The south route clears the truck apron. Removed the zebra at 4012 where the pedestrian path stops short of the road.
- [x] The first paint pass failed the asphalt check. Increased stripe spacing and verified five distinct bands across each lane at both crossings. The rerun found no misses across 42 paths and 20,920 positions including 146 intentional exclusions. All 756 east district compositions passed.
- [x] Six sidewalk tests, geography, 2,352 destination pairs, typecheck and client build passed. On that build, 224 pan frames, 12 asphalt samples, one arrow and nine door hits passed.
- [ ] These additional checks cover airport approaches. Other districts still need equivalent crossing-by-crossing pixel and walking-route comparisons.

## Mainland crossings · e5ae290f

- [x] [All 51 mainland crossings](streets-dec23/crossings.png) labelled by map coordinates. Each walk spans the first grid cell beyond both curbs, including the ridge. Adjusted the bank, hospital, exchange, former garden and marina footprint bounds to leave room for pedestrians. Moved three zebras to line up with their approaches.
- [x] Inspected the rendered sheet. The initial paint check found clipped stripes at the northern boundary and collisions with rail and pier art. Adding street layers exposed three more covered samples at waterfront lamps and flags. Moved the fixtures down the piers and moved the fire station bench across the street. Final run passed all 1,989 samples (13 stripes × three points × 51 crossings) and 756 east district compositions. All 42 paths passed with 146 intentional exclusions among 20,920 positions.
- [x] 62 tests in nine suites, geography, 2,352 destination pairs, typecheck and client build passed. The built mock app passed 224 pan frames, 12 asphalt samples, one arrow and nine door hits. Traffic and 14 closure checks passed before the final bench move.
- [ ] The contact sheet uses time zero and daytime lighting with street layers. It excludes moving traffic. Independent resort markings and arbitrary animation, weather and UI timing still need separate coverage.

## Eastern crossing review · 7b026727

- [x] Connected all 15 eastern markings to the traffic controller. Verified waiting and release at 30 approaches with a simulated vehicle. The campus test also samples an actual express shuttle timetable over a full period for approaching buses at (3284, 368).
- [x] Inspected the [30 crossing views](streets-dec23/eastern.png). The bottom half includes lamp fixtures on the same daylight ground for obstruction checks. Verified 852 expected stripe runs across three scan lines per view and repeated 1,989 mainland paint samples. All 42 paths and 756 east district combinations passed.
- [x] Passed 102 tests in 11 focused suites, client build, typecheck, geography, 2,352 destination pairs, traffic, 14 single closures and the built street checks including 224 pan frames and nine door hits.
- [ ] These captures isolate fixtures. Full night compositing, unscheduled diversions, every vehicle phase, weather and UI timing are outside this check.

## Night visibility and diversion review · c40bace2

- [x] Inspected the [66 night views](streets-dec23/nightCrossings.png). The first run found 24 weak or obscured gaps at (2020,165), (2260,165), (2032,368), (1792,368), (2260,368) and (2148,344). Extended the pole and glare exclusion to both networks. The shared city lighting pass at fixed night, time zero, without moving actors passed 2,217 stripe-gap comparisons. The minimum weighted brightness difference was 62 on a 0–255 scale against a threshold of 40.
- [x] A north-road closure diverted a car across (1712,165) between x=1709.95 and x=1712.15. Verified braking and release on that route, sparse diagonal intersection detection, open-route resets and quarter-second scheduled approach prediction.
- [x] 121 tests in 12 suites, typecheck, traffic, 19,567 connected cells with 14 single closures, client build and built mock app passed. Inspected 224 pan frames by opacity check, 12 asphalt samples, one arrow and nine door targets. Street surface checks passed 42 paths and 756 eastern weather and effects combinations.
- [ ] Verify moving actors with overlapping UI and weather on more routes and devices. The stills do not establish visibility at all times or cover arbitrary simultaneous detours.

## Street and parcel continuity

- [x] Set the farm back from the street, restore meadow and connect the gate to the orchard approach.
- [x] Remove broken plot frames and inspect the new courtyard draw order in the [street gallery](streets-dec23/hq-streets.jpg).
- [x] Widen public paths and check routes between all 49 destinations.
- [x] Check dividers, direction arrows and designated cycle sections in the [mainland](streets-dec23/crossings.jpg), [east](streets-dec23/eastern.jpg) and [night](streets-dec23/nightCrossings.jpg) views.
- [ ] Check clear walking width beside each individual prop. Destination connectivity alone cannot establish that clearance.
- [x] Connect 24 marked sections on a two-way cycling tour with dismounted pavement transfers.
- [ ] Provide arbitrary origin and destination selection and protected riding links between districts.
- [x] Verify access to every address with the modeled bench, shelter and planter footprints blocked.

## Shared HQ rendering

- [x] Replace duplicated drawing helpers with HQ primitives. The isolated refactor preserved 30 reference renders byte for byte.
- [x] Use HQ threshold geometry for exterior doors. Inspect [animation frames](streets-dec23/thresholds.png) and [houses](streets-dec23/houses.png).
- [x] Share HQ floor, pendant and window details. Inspect [day](streets-dec23/buildings-day.jpg), [dusk](streets-dec23/buildings-dusk.jpg), [night](streets-dec23/buildings-night.jpg) and [street furniture](streets-dec23/props.jpg).
- [x] Recheck routes, artwork, motion and production navigation.
- [ ] Review remaining custom site layouts, plants, animal and structure art individually against HQ. Shared drawing code does not establish visual parity.
- [ ] Review simultaneous UI, weather and animation states on target devices.

### Evidence for 51f124d8

- TypeScript and Vite client build passed. Vitest passed 587 tests across 104 files in art/town, world/render and ui/town.
- check-city-sidewalks and check-city-geography passed 2,352 ordered destination routes and inventoried 38 paths, 28,084 walking cells, 49 sites and 66 footprints.
- check-city-street-surfaces sampled 42 paths and 20,920 points with 146 covered locations counted separately. No paint misses among 699 divider, 102 arrow and 585 cycle samples. The 756 combinations exercise the eastern camera, not every location.
- Chromium against the built client with demo data passed check-city-streets (224 pan frames, 12 asphalt samples, one arrow, nine door targets) and check-city-exterior-motion (49 regions each at noon and 23:00). Motion checks detect frame differences, not artistic approval or performance.
- Focused art checks during implementation covered eight themes, 34 facades, 15 houses, 27 animation rows and 24 door palette cases. These captures are local review evidence. No approval of the new art is recorded.

### Cycling and furniture clearance

- The [park](streets-dec23/parkLane.png), [garrison](streets-dec23/garrisonLane.png) and [bridge approach](streets-dec23/transfer.png) show the production renderer with demo traffic. The [rider sheet](streets-dec23/riders.png) samples 18 pedaling and walking poses. Six ambient cyclists share the route.
- The city and renderer Vitest run passed 590 tests across 105 files. The built demo passed 224 pans, 12 asphalt samples, one arrow, nine door targets and motion detection across 49 regions at 12 and 23 hours. Geography reported 28,221 walking cells and all 2,352 destination pairs connected.
- After the grip adjustment, 44 focused tests, TypeScript, Vite and the street capture script passed. Street paint checks found zero misses among 698 divider, 102 arrow and 573 cycle samples across the sampled network. The script covered 756 combinations at the eastern camera.
- An additional regression test blocks 419 furniture cells simultaneously. All 49 addresses remained reachable from HQ. Normal routing could reach 49 benches and 41 shelter anchors. All 11 sidewalk tests and type checking passed after adding this test. The clearance measurement excludes decorative props outside these registries.

### Eastern peninsula and HQ materials · 23 December

Source through 47c3e59f. See the [12 renderer crops](streets-dec23/courtyards.jpg) and [built demo after choosing the farm by bike](streets-dec23/farm-trip.jpg).

- [x] Move the farm beyond the eastern park. Its plot grew from 212 × 136 to 304 × 184 plan units. The former block contains a café and fountain court. Review images include the express at its new stop, sampled at the scheduled departure.
- [x] Connect the six beach thresholds to the walking grid. The route test checks all six from the airport. The picture pair tests one forced open pose against its closed pose. It does not show a live visit.
- [x] Blend the floor material around courts, gardens, promenade and entrances. The browser check samples alpha on four edges of ten materials. Check the school reading spots, zoo seating and pool café in the gallery.
- [x] Test bike and walking transfers. Chromium reported “Biking and walking to Airport” and “Biking and walking to Farm” in the demo. These are departure checks. The route tests cover paths through arrival.
- [x] Run the focused city, renderer and town art suites (593 tests in 105 files), type checks, eight-theme art check and translations (4,958 strings per language). The sidewalk check connected 2,352 ordered pairs. Geography checked 29,673 walking cells and 66 footprints. The street script found no misses in 21,483 ground samples on 43 paths, 698 dividers, 102 arrows and 573 cycle samples. Its 756 weather and theme combinations target one camera.
- [ ] Review and rebuild the remaining standalone facades, outdoor activities and parcels individually. The shared material pass does not establish parity for each of the 49 venues.
- [ ] Follow live visitors through every shop entrance and check all animation and overlay combinations.
- [x] Built demo passed 224 pan frames, 12 asphalt samples, one arrow, nine door targets and motion in all 49 exterior regions at noon and 23:00. Regional changes can include passing traffic.
- [x] [Local city view](streets-dec23/live-peninsula.png) on port 4747 served the same main-BdTTxFEE.js as the build. Chromium found the travel selector and no uncaught page errors in a seven-second observation. The farm appears on the far right.

## 24 December · HQ rooms at street level

- [x] Build cached door and window scenes from HQ walls, floors, furniture and pendants. The [36 room plans](streets-dec24/buildings-rooms.png) produced distinct display images. The width checks keep the middle door tile free.
- [x] Exercise 34 isolated facade renderers at [day](streets-dec24/day.jpg), [dusk](streets-dec24/dusk.jpg) and [night](streets-dec24/night.jpg). The isolated port is a single warehouse. The [actual harbor](streets-dec24/dock-and-hills.jpg) uses three sheds. The street test sampled each shutter at zero and seven seconds. The same gallery shows the fire ring after removing a canopy obstruction, the cave, ruin and farm.
- [x] Route visitors from the garden to each of four glasshouses. Keep their entrance paths separate from through streets. Compare [forced openings](streets-dec24/entrances.jpg) with the closed render for all four glasshouses and one beach shop.
- [x] Inspect [49 destination crops](streets-dec24/destinations.jpg) in alphabetical order at a fixed camera scale. Large sites extend beyond the crop. Verify the [demo](streets-dec24/demo.jpg) and live map loaded main-CWL97q3i.js on port 4747 without page errors during capture. Only the demo is included here.
- [x] Typecheck and production build passed. Vitest passed 594 tests across 105 files. The geography check covered 29,710 cells and 66 footprints. Sidewalk routing covered 2,352 ordered pairs. The street check reported no misses across 21,483 ground samples on 43 paths, 698 dividers, 102 arrows and 573 cycle samples. Its 756 combinations use one camera.
- [x] Built demo passed 224 pan frames, 12 asphalt samples, one arrow, nine landmark door hits and regional motion in all 49 areas at noon and 23:00. Regional motion includes traffic.
- [ ] Verify autonomous entries and exits at every address. The forced aperture tests do not establish this.
- [ ] Review individual shell and prop replacements at maximum zoom. The street rooms share HQ artwork and do not replace every structure or prove all combinations of lighting, animation and overlays.

## 24 December · Resident visits

- [x] Run `node scripts/check-city-addresses.cjs` with 49 seeded walkers choosing destinations on the street grid. Inspect [25 entry, stay and exit sequences](streets-dec24/addresses.png) covering eight ridge cottages, seven townhouses, six beach shops and four greenhouses. This harness uses the production rendering layers in isolation.
- [x] Run `node scripts/check-city-address-resume.cjs` in the built demo with residents restored one step from each door. All 25 arrived and departed. The [greenhouse views](streets-dec24/resumed-visits.jpg) show the same camera during and after the visit. Reload preserved (2960, 936) at zoom 17.
- [x] Vitest passed 595 tests in 106 files before the camera correction. Afterwards 26 focused tests, typecheck, client build and the nine landmark street targets passed. The live map loaded main-Byma-4fm.js with no uncaught errors during capture.
- [ ] Individual structure and prop reviews and exhaustive overlay, animation and weather coverage remain open.

## 24 December · Autonomous street visits

- [x] Run `node scripts/check-city-circuit.cjs` against the built demo with no injected trips. In 477.4165 simulated seconds, [74 recorded visits](streets-dec24/circuit.json) showed inbound travel, a stay at the expected gate, movement away after the pause and arrival at a different gate. Both positions matched the map for all 49 main sites and 25 secondary addresses. This uses accelerated background frames. It measures routes, not every rendered pose or a return to the original starting point.
- [x] Inspect the [visible greenhouse reload](streets-dec24/circuit-reload.jpg). The resume check recorded 25 arrivals and departures using saved approaches. Zoom 17 stayed centered at (2960, 936).
- [x] Client build, typecheck and all 539 town tests in 95 files passed.
- [ ] Review individual structural and prop artwork and verify visible animations across weather and overlay states.

## 24 December · Orchard glasshouses

- [x] Inspect [four structures](streets-dec24/houses-glass.png) with closed doors, open doors and evening glass. The isolated renderer checked 16 distinct states including a second daylight frame and sampled the middle 12 units of each approach beyond the contact shadow.
- [x] Check [the north pair in the built demo](streets-dec24/orchard.png). The saved approach test passed 25 arrivals and departures. Facade checks passed 40 distinct displays and 34 buildings at day, dusk and night. Typecheck, client build and 539 town tests passed.
- [ ] Continue with remaining shared street props. All-weather and overlay coverage remains open.

## 24 December · Quay market

- [x] Inspect the [day and night market](streets-dec24/quay-stalls.png) in the built demo at zoom 17. Six seafood counters face the arcade across from fruit, vegetable, flower and bread sellers. Both views show the paved aisle. Flying gulls partially obscure two counters in these frames.
- [x] Run `node scripts/check-city-street-art.cjs`. Twelve distinct stall images fit their allotted bounds at the sampled pose. The script checked 139 animated layers for motion and paused stability, including the beach shop awnings. All 42 stop silhouettes were distinct after changing the farm canopy.
- [x] Client build, typecheck and 539 town tests in 95 files passed. Vite warned about extensionless imports for its future native config loader.
- [ ] Continue individual prop reviews and check moving foreground occlusion across additional weather and overlay states.

## 24 December · Shoreline clearance and landscape props

- [x] Compare the previous market captures with the [updated demo at 13:00 and 23:00](streets-dec24/quay-clear.png). All 12 counters are visible. Both new captures used zoom 17 and produced no page errors.
- [x] Run `node scripts/check-city-street-art.cjs`. For both coastal flocks and their separate shadows, sample 600 frames per pass over 50 seconds. In the quay strip from x 720 to 1020, every pass painted offshore and left the market clear up to the pier edge. This checks sampled bird layers only.
- [x] Inspect [shoreline rocks and shrubs](streets-dec24/shore-props.png). The render check rejects identical and horizontally reflected outlines. All eight passed, along with 139 animated layers. Typecheck, client build and 596 tests in 106 files passed.
- [ ] Continue remaining individual exterior art and review occlusion elsewhere under additional weather and UI states.

### Loading sky and lot connections
- [x] Client build and typecheck passed. The boot script sampled five instants at four sizes plus a phone with reduced motion. Reviewed the [desktop](streets-dec24/1440-245.png), [portrait](streets-dec24/390-245.png) and [still](streets-dec24/390-still-0.png) sky. The map uses the same sky node via cloning.
- [x] The street surface script checked ten finishes for opacity, overflow and hard-surface continuity. The road scan reported 21,483 samples over 43 paths and no misses.
- [x] Town UI, town art and world render suites passed 597 tests in 106 files. Only the public crossing and gate stem are walkable inside the zoo footprint. Inspected zoom 10 demo views of the [fountain and school](streets-dec24/zoo13.png), [south promenade](streets-dec24/lower13.png) and [night lighting](streets-dec24/nightzoo23.png). The standalone night retry reported no page errors.
- [ ] Inspect remaining lot entrances individually. The shared material checks cannot establish whether each local path joins its intended destination.

### Estate entrances
- [x] Connected four garden crossings, three venue gates, the trellis crossing and the north reading terrace. HQ references were layout/corridor.ts for the unobstructed aisle, layout/roomStyle.ts for the stone finish and render/lighting.ts for the lamp anchor.
- [x] Inspected the [day](streets-dec24/estate13.png) and [night](streets-dec24/estate23.png) demo at zoom 9, center 5440 × 1100. Both captures had zero page errors. Both lamps light their bulbs and all four garden lanes pass in front of the benches.
- [x] Client build, typecheck, 600 tests in 106 town UI, town art and world render files, and check-city-street-surfaces.cjs passed. The surface scan sampled 21,483 points over 43 paths. The estate tests check all four crossings in both directions, seat access, gate neighbours and north/south paths.
- [ ] Continue individual entrance review at the school and sports courts. The estate captures do not establish citywide clearance.

### Campus and sports approaches
- [x] School and café seats sit off the through lanes following HQ corridor reservations. Both reading bays and both café benches use the HQ lamp sprite and bulb anchor. The pool paints its plants on the dry apron. Court floodlights follow the same projection as the poles.
- [x] Inspected the school and sports grounds [by day](streets-dec24/campuswest13.png) and [at night](streets-dec24/campuswest23.png), then the café and pool [by day](streets-dec24/campuseast13.png) and [at night](streets-dec24/campuseast23.png). Demo zoom 9, centres (7016,1080) and (7710,1030). Night views recaptured after the pole clearance change. No page errors.
- [x] Client build, typecheck, 603 tests in 106 town UI, town art and world render files, and check-city-street-surfaces.cjs passed. The surface scan sampled 21,483 points over 43 paths. The gate tests end at the public threshold, not inside the live sports animation.
- [ ] Review the park interior paths, waterfront shops and resort crossings individually.

## 2026-12-24 park and resort route review

- [x] Park, garden and farm bench aisles are generated from shared route data. The aisle, companion lanes and seat turn-offs use the same coordinates used by the live \`parkBenchPath\`.
- [x] Resort shop passages use one shared set of snapped axes for rendering and \`beachWalks\`. The central axis, both side loops and pier terminate on the public promenade without crossing the swim court or cabana furniture.
- [x] Paving was inspected in day and night captures [park13](streets-dec24/park13.png), [park23](streets-dec24/park23.png), [resort13](streets-dec24/resort13.png), [resort23](streets-dec24/resort23.png), [pier13](streets-dec24/pier13.png), [pier23](streets-dec24/pier23.png), [farm13](streets-dec24/farm13.png), [garden13](streets-dec24/garden13.png), [westshore13](streets-dec24/westshore13.png), and [eastshore13](streets-dec24/eastshore13.png). Playwright reported no page errors.
- [x] Verification passed after the change. TypeScript typecheck passed. Focused town and art tests passed 27 tests. Full town, art and world-render suite passed 605 tests. Street surface scan passed with 21,483 samples over 43 paths, 0 paint misses and 0 blocked samples.
- [ ] Individual structural and prop artwork and exhaustive all-weather overlay coverage remain open.

## 2026-12-24 route entry and terrain seam pass

- [x] Added \`routeBetween\` as the shared arbitrary-origin walking and protected-bike entry point. It snaps both endpoints to the existing eight-unit network and preserves the bike penalty.
- [x] Added meadow seam blending inside grass parcels. Firefly Woods now paints the shared HQ meadow material before its trail and has deterministic night fireflies with small, bounded glows.
- [x] Reduced carriageway boundary smoothing at acute joins to prevent sidewalk wedges and preserve continuous asphalt through junctions.
- [x] Added a night city capture [firefly-woods23](streets-dec24/firefly-woods23.png) with no browser page errors. The capture confirms the night lighting layer and surrounding city rendering load together.
- [x] Verification passed. Typecheck passed. The full town, art and world-render suite passed 607 tests across 107 files. Street surface scan passed with 21,483 samples over 43 paths, 0 paint misses and 0 blocked samples.
- [ ] Physical-device coverage, every weather and overlay combination, and individual prop approval remain open.

## 2026-12-24 road junction renderer correction

- [x] Replaced quadratic smoothing on carriageway boundaries with a direct raster-union boundary. Pedestrian paving retains the smoother curve pass. This prevents acute road joins from producing triangular sidewalk wedges.
- [x] Inspected the civic junction and hospital approach in [civic-road-joined27](streets-dec24/civic-road-joined27.png). The roundabout, lane arrows, crosswalks, bus lanes and emergency apron remain connected. Chromium reported no page errors.
- [x] Verification passed. Typecheck passed. Full town, art and world-render suite passed 607 tests. Street surface scan passed with 21,483 samples over 43 paths, 0 paint misses and 0 blocked samples.

## 2026-12-24 local approach turning heads

- [x] Added shared `roadDeadEndCaps` geometry for the three controlled local approaches that terminate at a building or gate. The caps are painted after the sidewalk layer so an approach ends in a rounded asphalt turning head with the same curb finish instead of a triangular gray wedge.
- [x] Typecheck passed. The focused street and sidewalk suites passed 33 tests. The full town, art and world-render suite passed 607 tests across 107 files. The street surface scan passed with 21,483 samples over 43 paths, 0 paint misses, 0 blocked samples and 756 tested combinations.
- [x] Inspected the fresh live-map capture [road-turnheads-map](streets-dec24/road-turnheads-map.png). The map loaded without page errors. A close crop of every turning head remains open because the live map camera starts at the overview scale.
- [ ] Full citywide close visual review of every lot entrance, weather state and overlay combination remains open.

## 2026-12-24 airport approach boundary

- [x] The airport and district approach now uses the same direct raster-union boundary as the civic carriageway. Tight shuttle, parking and service joins no longer pass through the quadratic boundary smoother.
- [x] Focused street and sidewalk tests passed 33 tests. The full town, art and world-render suite passed 607 tests. The street surface scan passed with 21,483 samples, 0 paint misses, 0 blocked samples and 756 combinations.
- [ ] A maximum-zoom capture of the airport approach is still required for visual sign-off.

- [x] Client production build passed after the airport boundary change. Vite still emits its existing extensionless-import future-config warning, with no build failure.

## 2026-12-24 Firefly Woods and sidewalk width pass

- [x] Firefly Woods now anchors its trail, fire ring, furniture, firelight and fireflies to the lot origin instead of drawing them at fixed world coordinates. This removes the displaced waterfall/river-side clearing and restores the lot's rounded grass parcel. Meadow props now include the same small flower clusters used outside the city.
- [x] Mainland walk bands now occupy two eight-unit grid rows. The previous single-row sidewalks collapsed at close zoom and left agents against the curb. Existing crossings and lot approaches remain on the same centre lines.
- [x] Focused sidewalk, street and walking-distance tests passed 34 tests. The full town, art and world-render suite passed 607 tests. The sidewalk audit reported 6,908 walk cells and 2,352 ordered pairs. The street surface scan passed with 21,483 samples, 0 paint misses and 0 blocked samples.
- [ ] Maximum-zoom visual approval of Firefly Woods, the river mouth and garage forecourts remains open.

- [x] Connected the highlands cascade to the spring basin with a shared animated water feeder, foam particles and matching edge materials. Focused littoral/wildlife tests passed, the full town/art/render suite passed 607 tests, and the street scan remained clean.

## 2026-12-24 service forecourt material pass

- [x] Replaced the depot and fire-service apron rectangles with the shared HQ pavement and asphalt patterns. Their world-aligned material phase now joins the surrounding sidewalk and carriageway instead of introducing a bespoke gray patch.
- [x] Typecheck passed. The full town, art and world-render suite passed 607 tests across 107 files. The sidewalk audit reported 6,908 walk cells and 2,352 ordered pairs. The street surface scan passed with 21,483 samples over 43 paths, 0 paint misses, 0 blocked samples and 756 combinations. Client production build passed with only the existing Vite extensionless-import warning.
- [ ] Maximum-zoom visual approval of both service forecourts remains open.

## 2026-12-24 pedestrian curb boundary pass

- [x] Walk-surface generation now uses the direct raster-union boundary at junctions. This keeps the widened sidewalk network aligned to surveyed curb edges and prevents the smoothed boundary from bowing into roads or forming triangular wedges at lot entrances.
- [x] Typecheck passed. Focused sidewalk/road tests passed 39 tests. The full town, art and world-render suite passed 607 tests across 107 files. The sidewalk audit reported 6,908 walk cells and 2,352 ordered pairs. The street surface scan passed with 21,483 samples over 43 paths, 0 paint misses, 0 blocked samples and 756 combinations.
- [ ] Maximum-zoom visual approval of all curb joins remains open.

## 2026-12-24 grass fallback sharpness pass

- [x] Disabled filtered upscaling for the non-WebGL terrain atlas fallback. Authored meadow clusters now stay crisp at close zoom and match the pixel treatment used by HQ interiors instead of becoming a soft green blur.
- [x] Typecheck passed. Terrain and sidewalk focused tests passed 15 tests. The production client build passed. Vite still emits its existing extensionless-import future-config warning.
- [ ] Visual approval on a browser without WebGL remains open.

## 2026-12-24 airport forecourt material pass

- [x] Replaced the airport terminal's isolated concrete forecourt with the shared world-aligned promenade material used by HQ and the mainland. Runway and service lanes retain their transit/asphalt finishes, while the public apron now joins the surrounding pedestrian paving.
- [x] Typecheck passed. The full town, art and world-render suite passed 607 tests across 107 files. The sidewalk audit reported 6,908 walk cells and 2,352 ordered pairs. The street surface scan passed with 21,483 samples over 43 paths, 0 paint misses, 0 blocked samples and 756 combinations. Client production build passed with only the existing Vite extensionless-import warning.
- [ ] Maximum-zoom visual approval of the airport-to-marina transition remains open.

## 2026-12-24 airport and marina cohesion pass

- [x] Rebuilt the airport terminal apron to use the HQ civic floor treatment instead of the isolated transit tile. Transit concrete remains on runway/service lanes. Added a continuous 20-unit promenade connector between the marina basins and airport apron so the waterfront route has a usable transfer band rather than squeezed pool slivers.
- [x] Typecheck passed. The full town, art and world-render suite passed 607 tests across 107 files. The sidewalk audit reported 6,908 walk cells and 2,352 ordered pairs. The street surface scan passed with 21,483 samples over 43 paths, 0 paint misses, 0 blocked samples and 756 combinations. Client production build passed with only the existing Vite extensionless-import warning.
- [ ] Maximum-zoom visual approval of the terminal facade scale and marina connector remains open.

## 2026-12-24 terminal threshold and marina spacing pass

- [x] Added three HQ-style planted threshold beds to the airport terminal facade and widened the airport-to-marina transfer promenade to 32 units. This gives the terminal a shared civic arrival language and a real circulation band between the pool basins and runway apron.
- [x] Typecheck passed. The full town, art and world-render suite passed 607 tests across 107 files. The sidewalk audit reported 6,908 walk cells and 2,352 ordered pairs. The street surface scan passed with 21,483 samples over 43 paths, 0 paint misses, 0 blocked samples and 756 combinations. Client production build passed with only the existing Vite extensionless-import warning.
- [ ] Maximum-zoom visual approval of the terminal threshold and widened marina promenade remains open.

## 2026-12-24 skyline, public paving and forest

- [x] 6d1d8583 rebuilt the HQ tower and airport, aligned the terminal door with the city scale, spaced berths and cleared the promenade. Shared masonry and roof detailing changed. Public paving now continues under plaza furniture.
- [x] 4a21b677 restored the river and camp coordinates. The street audit checks five water samples and renders the canopy. Inspected the forest, terminal, hangars, HQ, market and marina renders and the 49-venue contact sheet in ~/Projects/Qubit-City-Review/skyline-dec24 (overview.jpg, lots.jpg, streets/forest.png).
- [x] npm run typecheck and npm run build:client passed. Vitest town, art/town, world/render and world/city passed 693 tests in 118 files. check-city-sidewalks.cjs passed 6,908 cells and 2,352 pairs. check-city-street-surfaces.cjs passed 21,483 samples over 43 paths and 756 combinations without reported misses or blocks.
- [ ] Live app and owner approval remain open. Captures used the production canvas renderer in Chromium. HQ height remains compressed for street visibility. The four basins remain inland. Individual reconstruction of every custom facade remains open.

## 2026-12-24 civic exteriors and live demo

- [x] Hospital wings, precinct gallery and mast, depot and fire shutters. Moved the obscured police sign above the badge after inspecting the first render.
- [x] Typecheck and client build passed. Vitest passed 693 tests in 118 files across town, art/town, world/render and world/city. Vite still warns about native config import extensions.
- [x] Local Chromium demo on port 4747 loaded the rebuilt main-CAKm4ofD.js bundle. No page errors during initial load and zoom. Inspected live.png, zoom.png, civic.jpg, police.png and the two fire shutter positions in doors.jpg under ~/Projects/Qubit-City-Review/civic-dec24.
- [ ] Owner approval, the full custom building inventory and uncapped HQ projection remain open. The browser check used demo sessions.

## 2026-12-24 financial district

- [x] Rebuilt the bank, exchange and brokerage. Added projected sign and door clearance checks in projection.test.ts.
- [x] Reproduced Christmas garlands obscuring QX and FX on port 4747. Attached trim to individual ledges for finance, HQ, lab, police, hospital, fire station and depot. Inspected review.jpg, seasonal.jpg and live-comparison.jpg in ~/Projects/Qubit-City-Review/finance-dec24. The lower live frame shows both signs and the chart unobstructed.
- [x] Typecheck, client production build and 694 tests across 118 files passed. Chromium loaded main-DV8wTHHs.js in local demo mode and completed the zoom capture without page errors.
- [ ] Other custom facades, full-scale HQ projection and owner approval remain open. No claim of coverage across all combinations.

## 2026-12-24 entertainment and lab frontages

- [x] Reworked studio, cinema, cabaret, neon club, arcade and lab elevations. Anchored bulbs and studio meters to the sign position. Cleared the cycle lane behind the studio and cinema.
- [x] Inspected the local Chromium demo at port 4747 with bundle main-C4zalf8s.js. No page errors during zoom. Review files in ~/Projects/Qubit-City-Review/marquee-dec24 include before.jpg, close.png and review.jpg. Rows show ordinary daylight, Christmas and the lighting pass at full intensity. The lighting pass isolates fixtures without the full night color grade.
- [x] Typecheck and production client build passed. Vitest passed 695 tests in 118 files. The sidewalk check covered 6,908 cells and 2,352 route pairs. Street checks reported no misses or blocks over 21,483 samples across 43 paths.
- [ ] Other custom buildings, full-scale HQ and owner approval remain open.

### 2026-12-24 · Market, café, restaurant and hotel

- [x] Separate produce and coffee displays, split awnings, align cup steam, clear hotel arch, correct lantern proportions and mount lights on four sets of eaves.
- [x] The restaurant sign projected to 42. A taller roof hit the neighboring lot limit. Moved its upper windows and cornice up to end at 41. The focused projection suite passed all eight checks.
- [x] npm run typecheck and npm run build:client passed. Vitest passed 695 tests in 118 files across client/src/ui/town, client/src/art/town, client/src/world/render and client/src/world/city.
- [x] Inspected ~/Projects/Qubit-City-Review/retail-dec24/review.jpg (day, Christmas, lamps at full intensity without night grading) and close.png (built Chromium demo, market, main-B0tNCac7.js). Before views in before.jpg.
- [ ] Other custom buildings, full-height HQ, exhaustive seasonal combinations and owner review remain open.

### 2026-12-24 · HQ skyline

- [x] Rebuilt the office shaft and crown. Mouse dwell (350 ms) or keyboard focus reveals ten office floors above the lobby at the 300-unit elevation target. The regular view retains the rear street clearance. The inspection view temporarily covers part of the block behind HQ. The lot and doorway stay fixed.
- [x] Masked background street and facade lights behind the expanded shaft. Inspected review.jpg in ~/Projects/Qubit-City-Review/hq-dec24 (street, inspected, Christmas, isolated lighting). ImageMagick AE on the 38x34 doorway crop at +361+700 found 14 differing pixels per pair, zero at 2% tolerance.
- [x] Inspected close.png, hover.png, restored.png and keyboard.png in the Chromium demo of main-DkbL8H3W.js. No page errors recorded. npm run typecheck and npm run build:client passed. Vitest passed 695 tests in 118 files across the four town and world suites.
- [ ] Touch-only inspection, other custom buildings, exhaustive combinations and visual approval remain open.

### 2026-12-24 · Touch inspection of HQ

- [x] A 450 ms hold frames the tower and suppresses accidental entry and the context gesture. Drag, pinch and cancellation clear the pending hold. Tapping the entrance still opens the office.
- [x] Ran node scripts/check-city-hq-touch.cjs in mobile Chromium at 430 × 900. Hold, drag, pinch, cancellation and entry passed. Inspected flow.jpg and desktop.jpg in ~/Projects/Qubit-City-Review/hq-touch-dec24, including desktop hover and keyboard focus on main-DrUDp7di.js.
- [x] npm run build:client and npm run typecheck passed. Vitest passed 695 tests in 118 files across the town and world suites.
- [ ] Physical devices, remaining custom buildings, exhaustive combinations and visual approval remain open.

### 2026-12-24 · Civic façades

- [x] Rebuilt City Hall balconies, school classroom bays and theatre ticket windows. Moved flags onto pillars and theatre masks onto solid walls. Seasonal lights follow separate roof sections.
- [x] Added a projection test for clock, gallery and doorway clearance. Typecheck and production client build passed. Vitest passed 696 tests in 118 files across the town and world suites.
- [x] Inspected nine views in ~/Projects/Qubit-City-Review/civic-wings-dec24/review.jpg (day, winter trim, isolated lights), plus close.png from the Chromium demo of main-C4clb1Fu.js. No page errors recorded.
- Evidence correction. The first run reused civic-dec24/live.png, replacing the older overview. Its school frame showed the old lot. Use civic-wings-dec24 for this pass, with the school centered on the current lot.
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-24 · Station and service buildings

- [x] Rebuilt the station ticket booths and prison gatehouse. Matched depot and fire station masonry to the moving shutters and kept vegetation clear of the façades.
- [x] The new clearance check initially failed at the fire station. Widened the frontage from 114 to 124, moved the flag to the roof and aligned brick piers between windows. All 697 tests across 118 town and world files passed, including 10 projection checks. Typecheck and production client build passed.
- [x] Inspected 16 controlled views in ~/Projects/Qubit-City-Review/service-wings-dec24/review.jpg. Rows show daylight, open entrances (forced fire shutters and timed depot dispatch), Christmas trim and isolated lights without night grading.
- [x] Chromium loaded main-CMWA68p4.js without recorded page errors. The attempted live zoom in close.png captured an overview only.
- [x] Repeated the live zoom with a pan to clear the sidebar. Inspected depot-live.png with a vehicle in the right bay and the left shutter closed.
- [ ] Live station, prison and fire station close-ups, other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-24 · Entertainment and laboratory entrances

- [x] Replaced six shared ground-floor window designs with cinema counters, animated arcade cabinets, broadcast booths, vented lab glazing, timber sills and draped display windows. Added case width, symmetry and door clearance checks at projected lot dimensions.
- [x] Typecheck and production build passed. Vite reported extensionless locale imports. All 697 Vitest tests in 118 town and world files passed.
- [x] Inspected ~/Projects/Qubit-City-Review/venue-wings-dec24/review.jpg (six venues, closed, open, winter trim and isolated lights) and controls.jpg (two arcade frames).
- [x] Closed the previous live close-up gap for station, prison and fire station. Inspected station-live.png and live.jpg including cinema and arcade on main-DOwVuu2c.js in desktop Chromium demo mode. No recorded page errors. The arcade sign is partially obscured by flying birds in the live frame.
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-24 · Hospital, police station and low flight

- [x] Rebuilt hospital ward windows and intake glazing, police office bays and enquiry counters. Moved flags clear of glazing and used shorter flowers at the existing planter coordinates.
- [x] Queued low swallows by depth. The regression test samples the arcade crossing at 8.7 seconds and checks 21 swallows, 15 gulls and three eagles across the two passes.
- [x] Production build and typecheck passed. Vitest passed 698 tests in 119 files across town and world suites. Vite still warns about locale import extensions.
- [x] Inspected 12 controlled views in ~/Projects/Qubit-City-Review/response-wings-dec24/review.jpg and three live Chromium demo close-ups in live.jpg on main-6K6_sETB.js. No recorded page errors. The isolated lights row excludes the night grade.
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Residential entrances

- [x] Rebuilt the suburb and apartment fronts around shared entrance dimensions. Adjusted porch, bench and seasonal trim clearance. Refined 15 smaller homes and moved a signal off a cottage approach.
- [x] Production build and typecheck passed. Vitest passed 699 tests across 119 town and world files including residential clearance. Vite still warns about locale import extensions.
- [x] Inspected ~/Projects/Qubit-City-Review/homes-dec25/review.jpg (day, open, Christmas and isolated lights), houses.jpg (15 closed and forced open), autumn-homes.png and crossing.png (both lights visible). Live Chromium demo views in live.jpg used main-GOCpNP4j.js with no recorded page errors.
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Airport tower and passenger hall

- [x] Attached radar and beacon supports to the gallery, fitted the terminal canopy and sidelights to the HQ threshold, and separated the shuttle from the hangars. Moved arrivals displays below the windows after close-up review.
- [x] Client build and typecheck passed. All 701 tests across 119 town and world files passed including 361 shuttle samples and door clearance. Vite still warns about locale import extensions.
- [x] Inspected ~/Projects/Qubit-City-Review/airfield-dec25/review.jpg (16 controlled frames including open doors, winter and isolated lights), apron.png and the live Chromium terminal on main-CeH4255v.js in airport-live.png. No recorded page errors.
- [ ] Marina layout, remaining custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Airport marina

- [x] Opened a western inlet through the four basins, pulled the woodland shoreline back from the mouth, bridged three road links and the pedestrian approach, and registered eight pier loops. Moved the island seat off the gangway and attached the cupola after first capture.
- [x] Added a small animated launch and channel buoys. Checked 2,000 route samples, both directions across each span, the five pedestrian crossings and routes to both sides of each pier from the terminal and back. The launch is scenery, not passenger transport.
- [x] All 704 Vitest tests in 119 town and world files, client/server typecheck and client build passed. Inspected ~/Projects/Qubit-City-Review/marina-dec25/marina.jpg (day and isolated lights), passages.jpg (five frames per bridge) and airport-live.png (desktop Chromium demo on main-Blr8BUu4.js, no recorded page errors).
- [ ] Remaining custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Military base and trailer park

- [x] Rebuilt the gatehouse, bays and courtyard at native height. Replaced the duplicate entrance and aligned the gate, occupied trailer door and terminal with shared HQ dimensions. Trimmed the rotating display and moved the cadets clear.
- [x] Joined the camp walks, relocated string lights to the eaves and rebuilt the picnic and fire areas. Updated visits to use the painted walkway coordinates. Only the right caravan is a visit destination.
- [x] Client and server typecheck and production client build passed. 706 Vitest checks passed across 119 files, including 501 foot positions per yard and projected opening dimensions.
- [x] Inspected ~/Projects/Qubit-City-Review/yards-dec25/review.jpg and live.jpg. Controlled frames cover closed, forced open, Christmas setting and isolated lighting. Desktop Chromium demo used main-C0OWW_k7.js and recorded no page errors. The Christmas setting has no special roof treatment on these two lots.
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Military courtyard, airport workshops and eastern entrances

- [x] Replaced the rotating block display and miniature troops with a tracked display and HQ character sprites. Joined the front fence to the side returns and left the central walk open. Moved the barrel and supply crate clear after inspection.
- [x] Sized three airport and two military shutters to 3.6 m × 3.1 m in the HQ projection. Rebuilt the surrounding windows and fitted the two eastern blocks, waterfront market and mansion to shared pedestrian door dimensions.
- [x] After fixing the island coordinate and a missing drawing helper, 708 tests passed in 119 town and world files. Client/server typecheck, town catalog and production build passed. Vite still warns about extensionless locale imports.
- [x] Inspected ~/Projects/Qubit-City-Review/east-dec25/review.jpg (28 controlled views including entrance opening, Christmas setting and isolated illumination) and eight desktop Chromium demo views in live.jpg including both airport wings on main-BwqnMuoV.js. No page errors recorded.
- [ ] Garage shutters are static. Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Workshop shutters

- [x] Replaced static shutters at the airport and base. Two luggage trailers and the patrol cart drive three openings. The remaining two follow freight and drill schedules. Vehicles remain on their existing paths.
- [x] Inspected ~/Projects/Qubit-City-Review/shutters-dec25/cycles.png (five bays at four stages) and live.jpg (military courtyard and both terminal wings in Chromium on main-BluMEayw.js). No page errors on the completed capture run.
- [x] 710 tests in 119 files passed, including 32 seconds of sampled shutter cycles. Client/server typecheck, town catalog and production build passed.
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Six beach shops

- [x] Separated shop elevations from terrain at four samples per plan unit. Rebuilt display windows using HQ room views, shared door dimensions and steps. Aligned lighting, gate coordinates and walkways. Moved timber decks under the seating to meet the promenade.
- [x] 711 tests passed across 119 files including projected entrances and routes to the six doors. Client and server typecheck and production build passed.
- [x] Inspected 18 controlled captures in ~/Projects/Qubit-City-Review/shops-dec25/review.jpg (day, forced opening, isolated lighting) and both halves of the promenade in live.jpg (Chromium demo main-DhK9uW7A.js, no page errors).
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Farm barn and feeding round

- [x] Rebuilt barn with HQ room views, scaled sliding doors, synchronized lights and a farmhand feeding the hens. Separated shed and window, moved lamps and reduced harvest crate.
- [x] 713 tests in 119 files passed including 720 feeding samples. Client/server typecheck and production build passed.
- [x] Inspected ~/Projects/Qubit-City-Review/barn-dec25/review.jpg (nine views including isolated lights) and farm-live.png (Chromium main-BNOFjKRq.js, no page errors).
- [ ] Other custom buildings, physical devices, exhaustive combinations and visual approval remain open.

### 2026-12-25 · Bench activity labels

- [x] Traced the visitor below the orchard to the approach walk. Only show bench rest for seated and talking poses during the break.
- [x] Checked two visitors at 0.4, 3 and 5.6 seconds in five venues with ~/Projects/Qubit-City-Review/barn-dec25/bench.cjs. Inspected bench.jpg. All 30 state checks passed. The isolated actor views omit base terrain and UI.
- [x] 713 tests in 119 files, client/server typecheck and production build passed. Refreshed farm-live.png on main-CxuOnMse.js without page errors.

### 2026-12-25 · Depot and fire station

- [x] Separated HQ sliding lobby doors from truck shutters. Added furnished bay recesses, inspection lights and wheel guides. Maintenance doors ease to rest. The dispatch shutter follows the selected cargo route.
- [x] Removed two redundant stair drawings from the shared building and terrain renderers. Moved service benches and errand points clear of entry steps. Replaced maintenance asphalt stubs with threshold drains.
- [x] 715 tests in 119 files passed including service clearances and shutter motion. Client and server typechecks and client build passed. Vite still warns about extensionless imports.
- [x] Inspected eight controlled views at 0, 1, 3 and 5 seconds with the cargo detour selected in ~/Projects/Qubit-City-Review/motor-dec25/review.jpg and both live Chromium views in live.jpg (main-GEqE0aTa.js, no page errors).
- [ ] Other custom buildings and visual checks of all other entrances, weather, themes and physical devices remain open.

### 2026-12-25 · Port

- [x] Recessed HQ office, separate synchronized cargo shutters, new cranes, wider timber piers and relocated markers. Inspected seven controlled frames and the live demo on main-BEBB7eBI.js in ~/Projects/Qubit-City-Review/quay-dec25/review.jpg.
- [x] 716 tests in 119 files including both 14-second freight cycles, typecheck and client build passed.
