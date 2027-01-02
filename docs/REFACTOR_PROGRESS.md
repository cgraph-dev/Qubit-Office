# World refactor

Baseline c2bf20bf. Open boxes require further evidence.

- [ ] All world areas follow a unified art direction.
- [ ] Terrain uses a centralized material system.
- [ ] Ground tiles have consistent dimensions and pixel density.
- [ ] Pavement colors are controlled and consistent.
- [ ] Buildings no longer generate arbitrary ground surfaces.
- [ ] Road classes have standardized dimensions.
- [ ] Road intersections connect correctly.
- [ ] Lane markings are continuous.
- [ ] Sidewalks connect correctly.
- [ ] Lots follow standardized placement rules.
- [ ] Downtown has convincing urban density.
- [ ] Commercial areas have coherent street frontage.
- [ ] Residential areas feel like organized neighborhoods.
- [ ] Buildings share consistent rendering standards.
- [ ] Incompatible assets have been replaced or corrected.
- [ ] Decorations follow contextual placement rules.
- [ ] Waterfront areas are properly integrated.
- [ ] Biomes have distinct but compatible visual identities.
- [ ] Camera and rendering behavior are consistent.
- [ ] Depth sorting works correctly.
- [ ] UI labels are visually consistent.
- [ ] The entire existing map has been migrated.
- [ ] Gameplay functionality remains intact.
- [ ] Automated checks pass.
- [x] The actual rendered game has been inspected.
- [x] Before-and-after screenshots are available.
- [ ] Documentation reflects the implemented architecture.

Ground pass. Inspected ground/grid.jpg and downtown at 0.7. Identified false turning heads. Scale cache fix pending final comparison.

Street pass. Removed three disconnected paint rings from connected intersections. Inspected streets/junction-0.7.png and commercial-0.7.png. The station approach still needs a marking review.

Block pass. Inspected passages/downtown-0.7.png and 1.65. Narrow detached display bays were widened and the HQ lighting silhouette now follows the terraces. Awaiting final QA.

Rendering pass. Inspected the running compact HQ and airport. First airport capture showed blurred type. After changing cache resolution the gate number was sharp, but local floor scale was still wrong.

## 25 December • commercial benchmark

See [verification evidence](VISUAL_QA.md) and [art review](design/VISUAL_QUALITY_CHECKLIST.md). Follow the open global checks above after benchmark review.

- [x] Survey four commercial doors and test round trips from all public gates.
- [x] Recheck HQ and Tech Hub with the current trading hall. See [keyboard framing](VISUAL_QA.md#trading-hall-pedestrian-visibility).
- [x] Verify four live rainy-night entries and returns at 583cba3a. See paired/doors.jpg.
- [ ] Recheck airborne decorations in the final world.
- [x] Repeat night frame and hide/resume measurements for 12 rounds on desktop Chromium. See [measurements](VISUAL_QA.md#trading-hall-pedestrian-visibility).
- [ ] Resolve remaining sightlines and district review notes.
- [ ] Obtain benchmark art approval before the full migration.
- [ ] Complete wider play, audio, animation and long-session verification.

## December 25 follow-up

- [x] Align the Firefly waterfall, pool, river wildlife and navigation with one river definition. See b66430a4.
- [x] Keep HQ compact during ordinary follow and overview navigation. Check explicit inspection and touch entry. See 18dea04d.
- [x] Remove canopy overlap at the channel tram portal and check both bridge spans. See 81d705c4 and the before and after crops in VISUAL_QA.md.
- [ ] Resolve remaining label and sidewalk occlusions across districts and rate individual animations.

## Owner direction and restart point

Use [the unified execution prompt](QUBIT_CITY_MASTER_PROMPT.md) and its original visual reference ZIP. The owner rejected the low-density city. Earlier scores are historical, and the commercial benchmark is unapproved.

- [ ] **Resume here.** Broad facade treatment is now implemented in authored sprite space with source-atop clipping. The contact sheet is clean. Continue with the remaining individual art outliers and full weather evidence.
- [x] Attribute composite marking misses, separate fixture checks and clear south signal heads. [Evidence](VISUAL_QA.md#signal-and-facade-attribution).
- [x] East-west passing and tracked pedestrian visibility at 34 crossings. [Evidence](VISUAL_QA.md#east-west-pedestrian-passing).
- [x] Separate walkers at 2032,368, step the west Cabaret wing, mask barracks street glow and align commercial side glazing. [Evidence](VISUAL_QA.md#commercial-floors-and-eastern-crossing).
- [x] Align commercial roof planes, unify the three commercial extensions and inspect the revised Market, Ramen and lot buildings. [Day and night evidence](VISUAL_QA.md#commercial-roofs-and-lot-shops).
- [x] Align bay projections, separate barracks fence posts from the side wall and defer captions until walkers are known. [Checks and captures](VISUAL_QA.md#bay-projection-and-visitor-captions).
- [x] Align right walls, inspect waterfront galleries and exercise eight live visitor routes by day and night. [Comparisons and test scope](VISUAL_QA.md#continuous-facade-corners-and-live-crossing-walkthrough).
- [x] Replace remaining eastArt hip roofs and verify live follow through rapid zoom at the trailer yard in daytime and at night. [Evidence](VISUAL_QA.md#coastal-roof-families-and-camera-redraw).
- [x] Check tracked pedestrian poses across eight approaches in the layer renderer. [Measurements and limitations](VISUAL_QA.md#tracked-crossing-approaches).
- [x] Differentiate Red Street from Borough and reconstruct and inspect the airport galleries and tower cap. [Comparisons and crossing analysis](VISUAL_QA.md#airport-gallery-and-red-street).
- [x] Join shared wing elevations and replace overlapping gables on Base, Borough and Red Street. [Roof comparisons and outstanding composite failure](VISUAL_QA.md#joined-street-elevations).
- [x] Reviewed rescue, shuttle and parking approaches in daylight and at night. Tested walking against the scheduled express. [Evidence](VISUAL_QA.md#rescue-approach-and-parking-return).
- [x] Reviewed 17 airport and resort crossings and four normal-motion arrivals during activity changes. [Evidence](VISUAL_QA.md#airport-crossings-and-live-arrival-framing).
- [x] Reviewed waterfront shop frontage, shade spacing, pier lighting and 26 stacked mobile arrivals. [Evidence](VISUAL_QA.md#waterfront-clearance-and-stacked-arrivals).
- [x] Verified both passengers landing on the mainland and all 13 station arrivals in portrait and landscape with reduced motion. See [return trip and compact views](VISUAL_QA.md#return-trip-and-compact-views).
- [x] Verified T1 opposing traffic, outbound ferry transfers, marina clearance and beach framing in two motion modes. See [station and island transfers](VISUAL_QA.md#station-and-island-transfers).
- [x] Captured four T1 feeder passengers waiting, boarding and riding in the seeded demo. Inspected pier joins at the fishing jetty, lighthouse, marina and harbor. See [boarding and pier evidence](VISUAL_QA.md#feeder-boarding-and-pier-joints).
- [x] Garage junction, crossing and harbor transfer inspected in build ba87113597fd. See [receiving lane evidence](VISUAL_QA.md#garage-and-harbor-receiving-lane).
- [x] Reserve the combined rail and street crossing for opposing pedestrian queues. Connect the western café and florist walks to the harbor route. See [western passage](VISUAL_QA.md#western-passage) for 2642ad21 and 6cd96a18.
- [x] Pave and light the Firefly Woods trail, mark the station crossing and check the western approach in rain and snow. See [river walk evidence](VISUAL_QA.md#western-river-walk) for a6c374ab.
- [x] Connect the station and theatre along T1 and close the forest walk gap. Shelter the four seats, signal the rail portals and separate streetlights from trains. See [station concourse](VISUAL_QA.md#station-concourse) for b62bedef.
- [x] Rework Studio, Cinema, Cabaret and Neon Club façades and courts. Check the boarding approaches, crossings and roof lighting. See [entertainment block evidence](VISUAL_QA.md#entertainment-block) for ad104907, d0695b37 and 213902b7.
- [x] Clear both eastern leaflet displays, align the residents, furnish the eastern courts and check fair and rail signs in daylight and after dark. See [forecourt and rail evidence](VISUAL_QA.md#forecourt-and-rail-evidence) for d36ba3b0, f9a8067b, 4bfec68f and 4b45c4ce.
- [x] Project the scheduled jet and eastern shop, workshop and airport signs into caption layout. Frame the terrace and rework the eastern shop walls. See [eastern storefront evidence](VISUAL_QA.md#eastern-storefronts-and-airspace) for d5b99e32, b73f6dfe and a6a81840.
- [x] Rebuild the school courtyard and café counters at cf91125f. Check both directions of pedestrian access and compare day and night. [Campus evidence](VISUAL_QA.md#campus-counters-and-bank-pickup).
- [x] Protect measured banners from visitor captions and move the Bank pickup onto the east approach at 37bf58e3. Check sampled live views and patrol frames. [Pickup evidence](VISUAL_QA.md#campus-counters-and-bank-pickup).
- [x] Vary hotel suites and police glazing. Re-anchor the patrol helicopter to the central roof, remove the conflicting vent and verify its return. See [police and hotel evidence](VISUAL_QA.md#hotel-suites-and-police-glazing).
- [x] Connect three airport marina buildings and four public terraces. Verify path and launch clearance, lamp positions, and matched rendering. See [marina evidence](VISUAL_QA.md#airport-marina-and-promenade) for d34875f0 and d5b51b14.
- [x] Rebuild six eastern seafront exteriors and connect their stone apron to the deck. Check five walking passages, six gate routes and rear light clearance. See [seafront evidence](VISUAL_QA.md#eastern-seafront-buildings) for 156f6228 and da0b9098.
- [x] Remove separate Bank and Café roof layers. Connect theatre concessions, place police cycle parking outside the walking corridor and compare bay spacing to board 01. See [matched views and navigation checks](VISUAL_QA.md#bank-and-café-roof-joins-and-civic-approaches).
- [x] Replace the layered police, station, school, homes, suburb, studio, cinema, cabaret, alley, depot and fire elevations. Compare adjacent blocks and verify mobile framing. See [eleven continuous street fronts](VISUAL_QA.md#eleven-continuous-street-fronts).
- [x] Remove competing front roofs at theatre, City Hall and hotel. Join the terrace lanes to the spring and check planted setbacks on the walk grid. See [continuous civic elevations](VISUAL_QA.md#continuous-civic-elevations) and client/src/ui/town/{architecture,districtRoofs,frontage,metropolitan,regional,coast,residential}.ts.
- [x] Rebuild theatre apron and ticket windows, step four east homes, check overflight scale and mixed input. Fix both secondary gate frames and captions. Exterior sources in client/src/ui/town/{regional,coast,residential,map}.ts, town.css and client/src/art/town/flight.ts. [Matched captures and checks](VISUAL_QA.md#theatre-and-eastern-terraces).
- [x] Rebuild the council dome and plaza basin, deepen the commercial roofs, free the west pedestrian route and check all four keyboard entrances. See [civic evidence](VISUAL_QA.md#civic-square-and-commercial-roofs).
- [x] Rebuild the exterior sports bowl, pool and school fronts. Protect focused entrances from dialogue. Check demo framing with busy and reduced-motion cases. See [campus and composition evidence](VISUAL_QA.md#campus-and-city-composition-review).
- [x] Reconstruct the original eastern entertainment and service ground floors and inspect matched daylight and night views. Recheck Homes and Beach destination framing in portrait and landscape. See [street fronts and camera evidence](VISUAL_QA.md#original-street-fronts-and-destination-framing).
- [x] Package both briefs and the original ZIP with one reusable prompt. Verified both ZIPs, the package contents byte for byte, the 14 reference boards and local paths.
- [x] Verify the recessed airport entrance by keyboard in the desktop demo at 43c595cd. See [terminal evidence](VISUAL_QA.md#existing-exteriors). The isolated renderer crops under `/home/trick/Projects/Qubit-City-Review/clearance/{before,final}/terminal-0.7.png` show the change at 8f76efd3. Build, types and 90 focused tests passed. The wider district and mobile interaction remain open.

### Plaza implementation at 583cba3a

- [x] Survey and relocate HQ, Tech Hub, Market, Exchange, Brokerage and Arcade. Source in client/src/ui/town/commercialPlan.ts, harbor.ts and geography.ts. Public routes and shelter checks passed.
- [x] Render the six stepped frontages and align three annexes in metropolitan.ts, frontage.ts and passages.ts. Inspected matched views and the rebuilt client. See [running evidence and limitations](VISUAL_QA.md#25-december--plaza-reconstruction-583cba3a).
- [ ] Resolve remaining rear sightlines, UI clearance and repeating bay rhythm. The overall benchmark remains open. Do not propagate this layout or assume approval.
- [ ] Rebuild the remaining districts and landscape after benchmark review. Repeat integration, mobile, session and visual checks on the migrated world.

### Commercial sightlines at 544ce644

- [x] Lower the Exchange and brokerage wings over the crossing and diagonal road. Check wing-specific pedestrian visibility, the six keyboard views above Activity and the four public commercial gates at night. See [visual evidence](VISUAL_QA.md#commercial-sightlines-at-544ce644).
- [ ] Resolve the remaining composition gap against the ZIP. The blocks facing the plaza still lack the side returns, occupied corners and deep street walls in the reference. Keep the fountain axis and tested approaches open. Review the rebuilt benchmark before applying it to other districts.
- [ ] World migration, live provider continuity and sustained device coverage are unverified.

### West plaza and office returns at 79c94f64

- [x] Add recessed Bank and Café floors above their existing podiums and fit all eight commercial elevations in the keyboard camera. See client/src/ui/town/{blockDepth,frontage,harbor,metropolitan,commercial.test}.ts and [captures and test results](VISUAL_QA.md#west-plaza-and-office-returns-at-79c94f64).
- [x] Close the triangular gaps at the base of projected returns exposed by the first render at c68c4025. Inspect the new corner glazing and deck joints in the rebuilt client.
- [x] Lower the west roofline to clear the street behind the Bank. See the [west comparison](file:///home/trick/Projects/Qubit-City-Review/clearance/clerestory/comparison.png) and commercial clearance test at cbfd5223.
- [x] Add cast shadows, rain reflections, reflected skyline and distinct HQ and Lab displays. See [visual review](VISUAL_QA.md#commercial-light-and-materials-at-00d50937).
- [ ] Benchmark approval remains open. Compare street density, shadows and glazing with the ZIP before wider rollout.
- [ ] Migrate the remaining district inventory and verify the full interaction and visual matrix on the resulting map.

### Finance boulevard at aebde4e0

- [x] Replace the hairpin with a shared road and traffic curve, relocate the FX and Arcade frontages and cross at the trading row. Source in client/src/ui/town/commercialPlan.ts, geography.ts, coast.ts and harbor.ts. The commercial.test.ts regression checks street geometry, gallery exclusion and walking access. See [visual review](VISUAL_QA.md#finance-boulevard-at-aebde4e0).
- [x] Rebuild the stepped HQ and Tech Hub sections, shop marquees and gallery using metropolitan.ts and passages.ts. Keep interiors unchanged.
- [x] Add restrained, phase-separated glazing reflections to the three commercial annexes without changing their footprints. Evidence is in VISUAL_QA.md#commercial-annex-glazing-at-30a99e49. The hall now uses the shared window renderer in 8e25fc0a.

### HQ and Tech Hub restoration

- [x] Restore the pre-cutaway elevations and remove the configuration that suppressed office windows. See [visual review](VISUAL_QA.md#original-office-elevations).
- [x] Inspect the shared street door renderer at four apertures for slide, swing and gate mechanisms. Individual venue coverage remains open.
- [x] Frame the expanded HQ crown and entrance together during focused inspection. See [desktop and phone evidence](VISUAL_QA.md#hq-inspection-framing).
- [x] Rebuild the finance median trading hall, inspect roof and window detail in three lighting conditions and check the front walk and rear visibility bounds. See [trading hall](VISUAL_QA.md#trading-hall).
- [ ] Review the restored commercial benchmark with the owner before rollout. Keep office floors intact where they hide traffic. Secondary block density still needs review.
- [x] Keep the local visitor visible behind the trading hall during unrelated pin hover and verify front-walk opacity. Source in map.ts, regression in scripts/check-trading-hall-visibility.cjs and [captures](VISUAL_QA.md#trading-hall-pedestrian-visibility).

### Existing exteriors at 43c595cd

Owner requested worldwide work including existing lots. Art approval remains open. See [results and captures](VISUAL_QA.md#existing-exteriors).

- [x] Add 14 district elevations and check the Metro and Neon Club setbacks. Revisions 267849e3 and 27925eed.
- [x] Move focus labels and inspect 15 desktop targets above the activity feed. Revision b0893154.
- [x] Rework street elevations, airport halls, paving, turf, coastal shops, estate court, barn and fountains. Revisions b4cb8748, 91b26f44 and 43c595cd. Build, types and 767 focused tests passed.
- [ ] Inspect each of the 49 destinations separately. Open checks include side entrances, unreviewed ancillary buildings, lot-specific floors, mobile framing and weather.

### Street fronts at ab06ede8

- [x] Rebuild the 15 original house fronts and seven attic elevations. Connect both east rows around the spring. See residential.ts and residential.test.ts, 822a8348, 83810a9b and ab06ede8.
- [x] Rebuild the apartment entrance, police windows and hotel portico. Change financial street glazing and waterfront counters. See architecture.ts and resort.ts, e6d48527, 5e71acce and ab06ede8.
- [x] Redistribute eight berths, link their quays and check berth access and launch clearance at e9bc52ed.
- [x] Fix keyboard framing at 4a7c05af and recheck in the built desktop demo. [Street-front evidence](VISUAL_QA.md#street-fronts).
- [ ] Review physical spacing of the six shops and remaining lot-specific walls. Mobile framing and full-world approval are open.

### Live facade motion follow-up — 2026-12-26

- [x] Render brokerage and cabaret facade lights after the painted building surface so the animation is visible above the source-atop reflection layer. The Vite-backed exterior motion check reports 49/49 regions with motion at hours 12 and 23. See [live facade evidence](VISUAL_QA.md#broad-facade-reflections-and-live-exterior-outliers--2026-12-26).
- [ ] Owner approval of the broad city art treatment and individual review of every destination remain open. The benchmark is visually inspected, but this pass does not claim complete citywide art approval.

### Procedural facade material consistency — 2026-12-26

- [x] Apply the bounded HQ-derived depth and reflection treatment to generated city facades in `client/src/world/city/facade.ts`. The pass is clipped and source-atop, with no footprint or height changes. The facade suite, typecheck, production build and 41-display / 34-facade day-dusk-night check passed. See [procedural facade evidence](VISUAL_QA.md#procedural-city-facade-material-pass--2026-12-26).
- [ ] Individual destination art approval and full-world visual review remain open.

### Exterior seams, helipad containment and café density — 2026-12-26

- [x] Contain hospital and police helipad aprons with an inset fascia, contact shadow and aligned roof highlight. The night-street render shows the hospital pad contained against the roof and the facade unobstructed.
- [x] Unify civic and promenade tile phase and base tone, add two outdoor tables per café lot, and preserve the pedestrian aisle.
- [ ] Individual roof-edge inspection across all destinations and owner approval remain open.

### Roof polygon edge correction — 2026-12-26

- [x] Remove the implicit canvas-origin segment from the shared roof polygon primitive. Gables, ledges and roof returns now begin at their first authored vertex, eliminating the stray triangle artifacts that broke facade lines. Airport night output was inspected after the change.
- [ ] Continue individual roof and lot review across the remaining destinations.

### Procedural rooftop fixture depth — 2026-12-26

- [x] Add shared contact shadows, top highlights and lower-edge depth to generated roof fixtures and slab edges. Airport night output was inspected and the existing terminal silhouette remains intact.
- [ ] Continue individual roof asset review and final owner approval across the remaining destinations.

### Rooftop fixture verification — 2026-12-26

- [x] Verify the dimensional rooftop fixture pass in the airport night capture after implementation. No fixture escaped the roof slab or covered the runway.
- [ ] Continue the remaining destination-by-destination exterior review.

### Procedural window depth variation — 2026-12-26

- [x] Add deterministic interior silhouettes and desk depth to selected procedural exterior windows, avoiding identical flat views behind every pane. Day, dusk and night facade sheets passed inspection.
- [ ] Continue destination-specific art review and owner approval.

### Shared exterior surface palette — 2026-12-26

- [x] Add a low-opacity HQ palette wash to non-grass lot textures while preserving tile phase, dimensions and district patterns. Facade output remained clean after regeneration.
- [ ] The strict street-surface composite harness still reports existing marking/occlusion assertions. Individual destination art approval remains open.

### Exterior verification continuation — 2026-12-26

The continuation pass re-ran the focused exterior suites, typecheck, production
build, city audit and single-closure audit after inspecting the remaining road
marking edge case. All focused checks passed. The attempted transfer-loop-only
road-marking change was reverted because it did not preserve the full projected
street matrix. No interior files were changed in this pass. The strict composite
street-surface harness remains an open gate with its documented marking and
foreground-occlusion failures.

### Live window compositing correction — 2026-12-26

Exterior frontage sprites now paint their cached facade before the live window
pass. This keeps upper-floor glass, reflections and interior silhouettes above
wall and roof pixels instead of burying them beneath the sprite. Interiors were
not changed. Focused facade, block-depth and lot-access suites, typecheck,
production build and the 41-display / 34-facade day-dusk-night check passed.

### Roof-band window guard — 2026-12-26

The live window renderer now clips to the first registered pane row. This
prevents custom upper panes and their reflections from bleeding into roof caps
or rooftop equipment while preserving each facade's own window geometry.
Commit `a81ad690` passed the focused exterior suites, typecheck, facade audit
and production build.

### Resort window depth correction — 2026-12-26

The resort facade path now draws its cached building sprite before live glass,
matching the main frontage renderer. A final pane-frame pass restores crisp
mullions after reflections and interior silhouettes, preventing window overlays
from erasing facade edges. Focused exterior tests, typecheck, facade audit and
production build passed. No interior files were changed.

### Helipad roof-plane alignment — 2026-12-26

The shared flight-deck renderer now draws two projected perimeter edges using
its existing roof skew. This keeps hospital and police helipads aligned with
the host roof plane and prevents the landing pad from reading as a floating,
second-angle asset. Block-depth tests and typecheck passed after commit
`f0e24958`.

### Shared roof polygon correction — 2026-12-26

The shared `roofDeck` polygon helper now starts at its first vertex instead of
implicitly connecting from canvas origin. This removes stray triangular facets
and keeps hospital, police and civic roof planes aligned with their facades.
Focused exterior tests, typecheck, facade audit and production build passed
under commit `a1ca9bea`.

### District roof seam correction — 2026-12-26

The district roof standing-seam paths now move to their first projected vertex
before drawing. This removes origin-connected seam lines that made rooftop
facets look like mismatched buildings. Focused exterior tests, typecheck and
the 41-display facade audit passed under commit `33882cef`.

### Citywide premium facade material pass — 2026-12-27

Enabled the existing HQ material treatment for both metropolitan and legacy
exterior building branches. All city facades now receive the same restrained
glass reflection, cool side falloff and grounded sill treatment. Interiors and
simulation geometry were unchanged. Focused exterior tests, typecheck, facade
audit and production build passed under commit `50625964`.

### Metropolitan facade detail pass — 2026-12-27

Deepened the shared HQ facade treatment with clipped curtain-wall mullions,
floor bands, controlled specular reflection strips and a grounded base edge.
This applies to both metropolitan and legacy exterior branches while leaving
interiors and simulation geometry unchanged. Focused exterior tests, typecheck,
city audit, street-closure audit, facade audit and production build passed.
The strict street-surface gate still reports the pre-existing `[4118,532]`
fixture mismatch and remains open.

### Shared window transform and duplicate-pane fix — 2026-12-27

The live window renderer now restores the facade transform after its reflected
sky pass before drawing frames and mullions. Pane registration also deduplicates
identical source apertures, preventing ghosted glass and duplicate frame layers
when multiple architectural passes describe the same bay. Hospital, police,
City Hall, hotel, Qubit HQ, lab and alternate roof-style close-ups were captured
from the real facade renderer. Focused exterior tests, typecheck and the
34-display day/dusk/night facade audit passed.

### Post-reflection mullion restoration — 2026-12-27

The shared window pass now redraws pane-specific vertical and horizontal
mullions after the reflected-sky layer, keeping frame geometry above glass
reflections without forcing a facade-wide grid. Close-up evidence was captured
for hospital, police, City Hall, hotel, Qubit HQ, lab and airport facades.
Focused exterior tests, typecheck and the day/dusk/night facade audit passed.

### Facade light coordinates and helipad occlusion — 2026-12-27

Window and soffit light sources are now stored in facade-local coordinates,
matching backing-sprite sampling and the saved render transform. This prevents
emissive halos from drifting outside their windows. Hospital and police landing
platforms now register projected opaque rooftop footprints, so live glazing and
reflections cannot paint over the helipads. Focused exterior tests, typecheck
and the day/dusk/night facade audit passed.

### Trailer facade completeness — 2026-12-27

Each trailer in the shared park renderer now receives its own door and entry
steps while the middle door remains the lot interaction anchor. This removes
window-only miniature homes and keeps all three homes on the same facade scale.
Focused exterior tests, typecheck and the 34-display facade audit passed.

### Shared rooftop atmosphere pass — 2026-12-27

Added one facade-local rooftop finish after the existing roof renderer. It
keeps the authored roof silhouettes and farm-style perspective intact while
providing a clipped contact shadow, dusk-only roofline lamps and deterministic
roof motes. The pass is constrained to each sprite's roof footprint so it does
not paint across windows, signs or streets. A first atlas capture exposed an
over-wide coordinate envelope, which was corrected before the final capture.
Focused exterior tests, typecheck, facade audit and production build passed.
The strict street-surface gate remains open at its previously recorded
`[4118,532]` fixture mismatch.

### Farm residential roof profile unification — 2026-12-27

Residential, suburb and trailer roof calls now use one farm-derived gable
profile for the ridge, eave spacing and slope. Material colors, dormers,
chimneys and solar equipment remain variant-specific, while neighboring
miniature homes share the same perspective geometry. Focused residential and
facade tests, typecheck and the 41-display day/dusk/night audit passed.

### Civic helipad and facade reconstruction — 2026-12-27

Hospital and police now share the glazed civic service-deck construction while
keeping their separate insignia and facade materials. The hospital pad is
centered on the facade with a supported landing platform and a matching glass
occluder. The police pad uses the same projected deck geometry, wider landing
surface and support frame. Broad diagonal facade beams were narrowed into
controlled glass reflections so entrance lights and window content remain
legible. Close-up atlas inspection showed centered helipads and no reflection
spill across the civic windows. Focused civic tests, typecheck and the
day/dusk/night facade audit passed.

### Live civic helipad render-order fix — 2026-12-27

The live city capture exposed an ordering mismatch that the isolated facade
atlas could not show. The shared facade reflection pass and civic glazing were
painting over the hospital and police landing platforms, and the police pad
anchor was outside the normalized roof datum. Civic pads now render after the
facade, use the shared roof datum, and retain an opaque projected footprint.
The live civic capture `/tmp/live-civic4/civic-0.7.png` visibly shows both
helipads with their support frames. Focused civic tests and typecheck passed.

### Civic reflection overlay removal — 2026-12-27

The generic HQ reflection pass was still drawing diagonal beams and curtain-wall
bands over the custom hospital and police facades. Those civic buildings now
skip that shared overlay and keep their own pane, signage, entrance-light and
helipad layers. The live recapture `/tmp/live-civic5/civic-0.7.png` shows the
facades without the ghosted reflection geometry. Focused exterior tests passed
with 9 tests and typecheck passed.

### Hospital and police facade reconstruction — 2026-12-27

Replaced the mixed civic branch with a single aligned institution facade. Both
buildings now use a shared floor grid, framed window bays, a centered entrance
core, identity insignia, emergency or police trim and a dedicated rooftop
landing platform. The live civic evidence `/tmp/live-civic6/inspect.png` was
inspected after the change. Focused tests, typecheck and production build
passed. Interior rendering was not changed.

### Civic roofs and fixed HQ and Lab silhouettes — 2026-12-27

Supersedes the earlier live civic review. The previous police render contained
two pads. The new civic renderer owns one deck per building. The hospital
rescue route lands on the centerline. Glass registration now excludes HQ and
Lab crown signs. Window lights use backing pixels, including cache padding.

- [x] Inspected the civic day, night and landed views and HQ and Lab close-ups.
  Reproduce with CITY_CIVIC=1 and CHROMIUM_PATH set for scripts/capture-city-atlas.cjs.
- [x] Built demo at 1250 by 800, Chromium, 24 demo sessions. HQ retained its
  silhouette before, during and after hover. Evidence in
  ~/Projects/Qubit-City-Review/civic-rebuild/check.png and landed.png.
- [x] Checked that HQ and Lab cannot request a shorter frontage. Typecheck,
  52 tests across six suites and production build passed on 0cfcf810.
- [x] Local Vite demo with one followed walker at x 1188, 1288 and 1388
  on y 575. The Lab crown stayed intact at all three positions. See walkers.png.

### Civic roof alignment — 2026-12-27

- [x] Front deck corners align with the supporting walls. Side walls close
  the gap down to the wing roofs. Both flights target the projected H.
- [x] Typecheck and 26 focused geometry, projection and flight tests passed.
  Inspected Chromium city captures in ~/Projects/Qubit-City-Review/roof-seating
  with helicopters parked (landed.png) and away (civic-night.png).

### Exterior window frames and facade corners — 2026-12-27

- [x] Shared curtain, recessed and residential frames for cutPane. Live
  rooms sit behind the wall. Meeting rails travel with residential sashes.
- [x] Aligned civic side bands, office returns and the Metro vault joint.
  Repaired shadow spill outside the silhouette.
- [x] Typecheck, build and 63 focused tests passed. The first facade check
  found hidden visitors at the hotel, cafe and trailers. After moving the
  sash rail out of the static mask all 34 passed at day, dusk and night.
  Chromium review in ~/Projects/Qubit-City-Review/window-frames/review.png
  and atlas-day.png. Static painted details outside cutPane are not covered
  by the live-window audit.

### Exterior frames and shop returns — 2026-12-27

- [x] Shared frame pass for painted glazing, projected side walls, barn,
  marina and square shops. Removed duplicate rails from live elevations.
- [x] Reserved the display storey beside QX, FX and Market after inspecting
  the first capture. Compared the trading block before and after in
  ~/Projects/Qubit-City-Review/window-frames/static/comparison.png.
- [x] At e28b9e96 typecheck, 66 focused tests, build and the 34-facade
  Chromium audit at day, dusk and night passed. Day/night contact sheet
  in ~/Projects/Qubit-City-Review/window-frames/static/review.jpg.
- [ ] Individual checks for every small painted asset and weather state
  remain outside the 34-facade audit.

### Painted storefronts and weather — 2026-12-27

- [x] Constrain animated reflections and emission to individual panes at
  the conservatories, harbor and beach. Keep shutters and foliage in front.
- [x] First weather captures revealed detached roof glazing on the fern
  house and ice house and posts cutting across customs windows. Corrected
  the roof supports and post spacing, then recaptured the six views.
- [x] At 8d04c650 typecheck, 71 focused tests, build and the 34-facade
  Chromium audit at day, dusk and night passed. CITY_GLASS=1 produces
  36 images across six conditions with scripts/capture-city-atlas.cjs.
  Evidence in ~/Projects/Qubit-City-Review/window-frames/weather-final/
  (comparison.png, beach.png and review.jpg).
- [ ] Remaining small assets outside these six views need individual review.

### Neighborhood glass and porch lighting — 2026-12-27

- [x] One room per casement, with cat and blind motion behind the frame.
  Aligned terrace returns, shelter glass, refuge sashes and eastern bays.
- [x] Added the map's missing transit-stop layer to neighborhood captures.
  The night inspection revealed a floor-level lamp. Moved its source to
  the two porch fixtures and attached warm glass to the swinging leaves.
- [x] Build 808c24ac417a passed typecheck and 110 tests across 13 files.
  Chromium audit passed 34 facades by day, dusk and night. Reviewed
  CITY_NEIGHBORHOOD=1 captures from scripts/capture-city-atlas.cjs.
  ~/Projects/Qubit-City-Review/window-frames/porches/doors.png shows
  before, closed, half open and open. review.jpg covers nine views.
- [ ] Other small exterior assets and all animation/weather combinations
  have not been individually verified.

### Upper floors and campus displays — 2026-12-27

- [x] Align the projected side windows and street windows to shared
  clearances for cornices, balcony rails and trim. Split studio panes
  at the floor ledges. Reserve masonry for the Bank seal.
- [x] Review the campus kiosks and cafe. The initial counter crop hid the
  books and plants. Restored the full room views behind framed openings.
- [x] 550f87746dcf passed typecheck, production build and 138 tests in
  14 files. The Chromium audit passed 34 facades at day, dusk and night.
  CITY_UPPER=1 in scripts/capture-city-atlas.cjs captured 13 views by day,
  night and rain. Compared with 0a817eb0 using the same camera script.
  ~/Projects/Qubit-City-Review/window-frames/upper/before-after.png
  and review.jpg record the comparisons and weather views.
- [ ] Other small assets and simultaneous weather and animation states
  beyond the captured views still need individual verification.

### Exterior glazing and night emission — 2026-12-27

- [x] Cache glass masks from finished sprites. Use the same framed apertures for
  the HQ lobby and lab cabinets. Keep the fanlights, posts and vials in front.
- [x] Typecheck, build and 138 focused tests passed at 816b8ecf. Chromium
  checked 24 aperture cases, 41 distinct displays and 34 sites at day,
  dusk and night. Compared HQ, Lab, civic and hotel night views with
  7e7262b8. Evidence in ~/Projects/Qubit-City-Review/window-frames/emission/
  includes comparison.jpg (before on left), civic.jpg and lobby.png.
- [ ] Remaining small props, combinations of moving visitors and weather,
  and sustained frame cost of the new mask cache need separate coverage.

### Sports frontage — 2026-12-27

- [x] Fit the pool's ten bays below the canopy and stadium gates outside the
  pitch. Recess six low windows under the pitch and follow the curved roof at
  the ends. Pass the captured hour through to outdoor activities.
- [x] At 5487e569 typecheck, build and 160 tests across 17 files passed.
  Chromium checked 24 aperture cases, 41 distinct displays and 34 sites at
  day, dusk and night. Reviewed the pool and stadium in daylight, night and
  rain. See ~/Projects/Qubit-City-Review/window-frames/sport/comparison.jpg
  (94c06435 on left) and close.jpg. A foreground streetlamp obscures one
  stadium window at night in this camera view.
- [ ] Individual checks of other small props, moving crowds in weather
  and sustained frame timing are still open.

### Recreation and harbor lighting — 2026-12-27

- [x] Reserve full pole silhouettes at stadium, court, pool and park. Try the
  opposite verge when the near side conflicts. The stadium entrance stays lit.
- [x] Align the park, farm and garden bench lights to fixture positions. Use
  shared clear panes for the barn and harbor office dormers.
- [x] At e34b5658 typecheck, production build and 161 tests in 17 files passed.
  Chromium passed 24 aperture checks, 41 distinct displays and 34 sites
  at day, dusk and night. Reviewed eight exterior views across day, night
  and rain. Evidence in ~/Projects/Qubit-City-Review/window-frames/verge/
  includes comparison.jpg (e794279f on left) and weather.jpg.
- [ ] Other small props, simultaneous crowd and weather combinations, and
  sustained performance remain outside this capture set.

### Waterfront glazing and map rendering — 2026-12-27

- [x] Fit six seafront buildings to stepped wing widths, reserve balcony and
  canopy clearance, and remove redundant crossbars. Keep park lights at
  fixture depth. Cull projected buildings and windows against their extents.
- [x] At c72b67fc typecheck, build, 162 tests in 17 files, 24 aperture checks,
  41 display checks, 34 sites at three lighting levels and 27 deterministic
  animation examples passed. Reviewed six shops by day, night and rain.
- [x] The 1440 × 910 Chromium demo with 60 sessions ran three pan and zoom
  rounds. Night p95 went from 52/51/50 ms at 6c013361 to 44/42/41 ms with
  reusable light sprites and depth fixes. Day p95 was 33.3/33.3/33.4 ms.
  Both met the 50.5 ms target with no reported page errors. The combined
  command terminated after the night results. Day was rerun independently.
  Evidence in ~/Projects/Qubit-City-Review/window-frames/suites/ includes
  comparison.jpg (803af2b6 left), weather.jpg, animation.png, frame-1.log,
  final-1.log and final-0.log.
- [ ] Long-duration tests on additional devices, remaining small structures
  and simultaneous animation, crowd and overlay combinations remain open.

### Harbor cabins, lighthouse and gondolas — 2026-12-27

- [x] Fit shared glazing to both crane cabs, the lighthouse and all six cable
  cars. Keep the beam behind the masonry, the cables behind the cabins and
  the two canopy placement passes clear of the crane working areas.
- [x] At f0e9d2fd, typecheck, production build and 168 tests in 18 files passed.
  Chromium passed 24 aperture checks, 41 distinct displays, 34 sites at
  day, dusk and night and 30 fixed-time animation comparisons. Inspected
  four views in daylight, night and rain plus the three new motion rows.
  Evidence in ~/Projects/Qubit-City-Review/window-frames/coast/ includes
  comparison.jpg (080b768c left), weather.jpg, motion.png and animation.log.
- [ ] Remaining small props and combined crowd, weather and overlay states
  beyond these captures need review. No new multi-device frame timings.

### Fairground exterior — 2026-12-27

- [x] Frame all eight wheel cabins. Keep rim lights behind the cars and
  light the string bulbs at their own depth. Fit the ring-toss valance
  inside the projecting roof. Preserve the indoor ride presentation.
- [x] At 6717c339, typecheck, production build and 173 tests across 19 files
  passed. The first rotation check exposed a blackout at some angles. The
  corrected layout passed 480 samples across a full turn. Chromium passed
  32 animation comparisons, 24 aperture cases, 41 distinct displays and
  34 sites across day, dusk and night. Reviewed the four fairground views
  in daylight, night and rain. Evidence in
  ~/Projects/Qubit-City-Review/window-frames/fair/ includes comparison.jpg
  (525f7ba6 left), weather.jpg, motion.png and animation.log.
- [ ] Other small props, simultaneous crowd and weather combinations and
  extended multi-device frame timings remain outside this capture set.

### 2026-12-27 — Exterior café counters
- [x] Zoo, neighborhood square and civic kiosks now share a street layer
  anchored at the counter base. Kept the two original sizes and fitted the
  espresso machine and framed case below the awning.
- [x] Compared 32d9ac5b and ed99bc3e in Chromium with the same staged
  front and rear walkers. Reviewed all three in daylight, night and rain.
  Evidence in ~/Projects/Qubit-City-Review/window-frames/kiosk/ includes
  comparison.jpg (original left), weather.jpg and the full PNGs.
- [x] Typecheck, 173 focused tests, production build, animation frame
  checks and facade checks passed (24 night cases, 41 distinct displays,
  34 sites each at day, dusk and night).
- [ ] Live crowd routing, remaining small structures and sustained device
  comparisons are outside these staged views.

### 2026-12-27 — Cemetery chapel
- [x] Replaced painted slots with shared window frames, limited flicker
  to the glass, joined the gable to the nave and cleared the entry arch.
- [x] Compared 9a6f56a6 (left) with cdbb3238 (right) in Chromium at
  960 × 540 in daylight, night and rain. Inspected full roof and entry in
  ~/Projects/Qubit-City-Review/window-frames/chapel/comparison.jpg.
- [x] Typecheck, 187 tests across 20 files, build, animation frame checks
  and facade checks passed. The chapel was inspected visually, separately
  from the automated 34-site facade sample.
- [ ] Other small structures, live crowd routing and extended device tests.

### 2026-12-27 — Marina and quay market
- [x] Fitted sailing, rescue and rental glazing to the assigned bays.
  Recessed the sailing doors and kept lanterns off the glass.
- [x] Moved twelve stalls out of pavement into their animated street
  layers. Cached individual artwork, attached the flat roof caps and
  separated badges, swinging cloth, merchandise and pendant lights.
- [x] Chromium 960 × 540 comparison from 9b49d99a to 1353f6a7 under
  ~/Projects/Qubit-City-Review/window-frames/wharf/ in clubrescue-compare.jpg,
  stallCrowd-compare.jpg, market.jpg and weather.jpg. Reviewed both rows
  and all three clubs. Paired pixel tests compare staged walkers with empty
  views for one market stall and three café kiosks in day, rain and night.
- [x] Typecheck, 223 tests in 23 files, production build, animation frame
  checks and facade checks passed (24 apertures, 41 distinct room views
  and 34 sites at each of day, dusk and night).
- [ ] Remaining small structures, live crowd routing and extended device tests.

### 2026-12-27 — Plaza storefronts and glasshouses
- [x] Grouped seven exteriors by entrance depth. Reserved space for signs,
  fitted the café cabinets below the awning and moved the florist beds in
  front of the reflections. Removed stray glow on the clock and storefront.
- [x] One door pass for the four greenhouses. Captured and inspected three
  poses each. The initial center-only sample missed the half-open leaves.
  The final 200 × 80 crop includes both moving panels and passes.
- [x] Chromium 960 × 540 captures in ~/Projects/Qubit-City-Review/window-frames/plazas/
  include clockPavilion-compare.jpg, nursery-compare.jpg, fernDepth-compare.jpg
  (ec472510 on left), weather.jpg and doors.jpg. Compared staged walker
  visibility at eight counters and entrances in day, night and rain.
- [x] Typecheck, 223 tests in 23 files, production build and animation checks
  passed on bc3f4438. Rechecked atlas and facade tests after the capture-only
  change ba8e07ca. All 24 night apertures, 41 distinct room views and 34 sites
  at day, dusk and night passed.
- [ ] Other small structures, live crowd routing and extended device tests.

### 2026-12-27 — Campus counters and garden pavilions
- [x] Fit campus café equipment to the display height, share the HQ sprite
  sizing helper with kiosks, and anchor campus lights to the counter posts.
- [x] Draw the cloister and marina pavilions at their post bases. Place
  the dome behind the ridge and attach the swinging bell to the crossbeam.
- [x] Chromium 960 × 540 comparison from 64ffaa87 to cf8f91ee in
  ~/Projects/Qubit-City-Review/window-frames/pavilions/ includes comparison.jpg,
  weather.jpg and bell.png. Reviewed all five sites in day, night and rain.
  The three campus counters use staged front and rear walker samples.
- [x] Typecheck, 223 tests in 23 files, production build, 33 animation
  comparisons including bell clearance and fixed-time repeat, 24 aperture
  cases, 41 distinct room views and 34 facade sites per lighting pass passed.
- [ ] Other small structures, live crowd routing and extended device tests.

### 2026-12-27 — Harbor buildings and marina launch
- [x] Separated three cached harbor facades from the apron. Attached their
  pennants, cleared the stepped gable, aligned jambs and lights, and kept
  freight shutters, carts and the shipping office entrance in the same pass.
- [x] Chromium 960 × 540 comparison from c0bd2afb to 4ab6b670 under
  ~/Projects/Qubit-City-Review/window-frames/harbor/ includes comparison.jpg,
  doors.jpg, last.jpg and launch.jpg. Reviewed staged walkers, three poses
  per entrance, day/night/rain and five frames of one bridge passage.
- [x] Fixed the street-art check's fixed-coordinate assumption for moving
  craft. Verified hull and glow clipping at four spans. The night renderer
  now accepts lights without a fixed horizontal coordinate.
- [x] Typecheck, 236 tests across 24 files, production build, 33 animation
  comparisons, street-art checks (152 effects), 24 aperture cases, 41 distinct
  room views and 34 facade sites each at day, dusk and night passed.
- [ ] Other small structures, live crowd routing and extended device tests.

### 2026-12-27 — Camera edges and live crowd

- [x] Use layer-specific drawing bounds for campus buildings, public squares,
  marina and waterfront. Include moving freight travel in the bounds.
- [x] Typecheck, 243 tests across 25 files and production build passed.
  Rechecked the exterior atlas after tightening the capture positions.
  The café, florist, freight and pennant matched uncropped renders within
  eight levels per channel. Inspected comparison.jpg in
  ~/Projects/Qubit-City-Review/window-frames/edges/ with legacy bounds
  simulated on the left and the current renderer on the right.
- [x] Seeded 60-session desktop mock at 1440 × 910 passed. All four selected
  visitors reached Tech Hub. Recall left the second occupant in place and the
  camera bounds were identical on return. No page errors. Inspected crowd.jpg
  and crowd.log alongside comparison.jpg. Browser animation callbacks had
  a 16.8 ms p95 during zoom. This does not measure game render throughput.
- [ ] Remaining small structures and extended device and weather coverage.

### 2026-12-27 — Bus shelter frames and roof seams

- [x] Continuous eaves and framed panes for full shelters. Matched Studio
  lamp clearance to static and animated glazing. Restored Cabaret reflections
  and fitted the three unreachable interchange signs to short bench backs.
- [x] Typecheck, 243 tests across 25 files, build and street art passed
  including 42 stop silhouettes, 152 effects and three reflection probes.
  Enabled the production stop layers for upper atlas captures and reran
  the atlas. Inspected comparison.jpg (eaed3682 left) and review.jpg
  (six stops in daylight, night and rain) under
  ~/Projects/Qubit-City-Review/window-frames/stops/.
- [ ] Studio signal and nearby roof partially obscure the shelter. Tech
  bench is partly occluded by towers. Keep navigation and building footprints
  unchanged. Remaining small structures and device coverage are open.

### 2026-12-27 — Civic and Studio boarding visibility

- [x] Moved the Lab and Hall stops to separate ends of the fountain walk.
  Recessed the Studio shelter and linked it to the door and through sidewalk.
  Shared anchors drive service calls, clickable areas and reservations.
- [x] Inspected comparison.jpg (prior daylight, revised day, night and rain)
  and hall.jpg in ~/Projects/Qubit-City-Review/window-frames/platforms-verified/.
  Paired opaque surface probes passed at all three stops in all three views.
  The signal is still close to the Studio foot but clears the seating surface.
- [x] Typecheck, 301 tests across 31 files, production build, street art
  (42 stops and 152 effects) and upper atlas passed at 8639fb30.
  After relocation the civic line was absent from the useful trips sampled
  at 0 and 5 seconds. Kept both samples and added actual boarding windows
  for every stop. Each line offered a faster journey in the expanded sample.
- [ ] Other small structures, device coverage and live passenger checks at
  the new boarding positions remain open.

### 2026-12-27 — Boarding controls and live journeys

- [x] Reused each of the 42 shelter buttons for its bench. Kept the shelter
  hit rectangle, added destination labels and arrow navigation, and removed
  overlapping generic seat buttons.
- [x] Ran scripts/check-city-platforms.cjs on local Vite with 24 demo
  sessions at 1440 × 910. Pointer and keyboard opened the correct departure
  dialog at Hall, Tech, Studio and Cinema. Four seeded riders in the two
  directions on each pair waited, boarded, rode, alighted, walked and reached
  their exact doors. No page errors. Inspected review.jpg and journeys.json
  in ~/Projects/Qubit-City-Review/window-frames/platforms-live/.
- [x] Typecheck, 97 tests in nine files and production build passed.
- [ ] Other small exterior structures and broader device coverage remain open.
  Live journey evidence covers four stops on desktop Chromium.

### 2026-12-27 — Rail sign supports and touch departures

- [x] Extended the Metro deck under its sign and seated all four rail
  signs on the platform. Added consistent slab joints and warning strips.
  Reviewed station, theatre, suburb and police at two train times and night.
  Evidence under ~/Projects/Qubit-City-Review/window-frames/rail/ in
  review.jpg and comparison.jpg (97c92c33 left, current right).
- [x] Fixed the bus panel width, scrolling and touch feedback overlap.
  Chromium touch emulation with 2x scale passed all four stops at 390 × 844,
  844 × 390 and 768 × 1024. Inspected platforms-touch/before.jpg and
  platforms-touch/review.jpg under the same window-frames directory.
  Typecheck, 114 tests in 12 files and production build passed.
- [ ] Physical devices, non-Chromium engines and remaining exterior assets
  have not been exhaustively checked.

### 2026-12-27 — Carriage glazing, tunnel depth and WebKit terrain

- [x] Aligned five glazed bays, two doors and passenger positions. Animated door
  travel during stops and corrected T1 draw order and portal shade.
- [x] Fixed missing terrain after WebKit settled. CITY_RAIL=1 compares direct
  and cached ground at four portals and four stops. Chromium, Firefox and
  WebKit passed. Reviewed 96 captured views as contact sheets under
  ~/Projects/Qubit-City-Review/window-frames/carriages/final/ in engines.jpg,
  stops.jpg, portals.jpg and other.jpg. Pre-fix failure in ../debug.jpg.
- [x] Firefox and WebKit touch emulation passed 24 departure panel cases
  across three viewport sizes and four stops (../touch.jpg). Typecheck,
  129 tests in 15 files and build passed. Vite warned about extensionless
  locale imports during config loading.
- [ ] Physical devices and remaining small exterior structures still need review.

### 2026-12-27 — Harbor cabin frames

- [x] Projected shared frames onto each ferry and tug cabin face. Moved
  navigation lights to the bow rail, corrected funnel order and kept the
  fenders on the flat sides. Routes and vessel dimensions are unchanged.
- [x] CITY_FLEET=1 in scripts/capture-city-atlas.cjs sampled eight headings
  on two actual routes. Inspected ~/Projects/Qubit-City-Review/window-frames/fleet/review.jpg
  (22b1ac39, Chromium, Firefox, WebKit in pairs of rows). The second pass
  cleared lamps from the last pane and removed stacked fenders at the bow.
  Typecheck, 31 tests in four files, production build and diff check passed.
- [ ] Physical devices, other small exterior structures and exhaustive
  citywide lighting and weather combinations remain unverified.

### 2026-12-27 — Farm outbuildings

- [x] Projected both lean-to roofs with attached fascia, end boards, posts
  and shade. Used the shared sash frame on the cab and nesting room.
  Kept the map scenery cache separate from the indoor farm view.
- [x] CITY_FARM=1 in scripts/capture-city-atlas.cjs captures the barn and
  both wings. Inspected ~/Projects/Qubit-City-Review/window-frames/farm-wings/review.jpg
  against 97508e54 and weather.jpg for 27 day, rain and night renders
  across Chromium, Firefox and WebKit. Shortened the cab glass to clear
  the rear wheel. Typecheck, 58 tests in five files, build and diff check passed.
- [ ] Other exterior structures, physical devices and full-city combinations
  of weather and overlays remain outside this check.

### 2026-12-27 — Prison tower glazing and roof returns

- [x] Used one fixed grille and frame per cell. Moved occupants behind the
  facade and aligned roof returns and side walls with the tower courses.
  Removed duplicate end posts that crossed both lower windows.
- [x] CITY_PRISON=1 in scripts/capture-city-atlas.cjs compares empty and
  occupied cells. The first west daylight probe found 26 changed pixels
  on a grille edge. Snapping the bars to backing pixels cleared the probe.
  Both towers passed the day and night probes on Chromium, Firefox and WebKit.
  Inspected ~/Projects/Qubit-City-Review/window-frames/prison/review.jpg
  against 02667cd8 and weather.jpg for occupied day, rain and night views.
  Typecheck, 75 tests across eight files, build and diff check passed.
- [ ] Physical devices, remaining small exterior structures and exhaustive
  citywide combinations of animations, weather and overlays remain unverified.

### 2026-12-27 — Metro vault, ticket offices and roof flags

- [x] Reserved a central clock pier, fitted six panes under the arch and
  aligned the east return with the Metro canopy. Removed extra booth bars,
  pillars and lights. Lowered the Theatre counters below the glazing.
- [x] Anchored moving flags to surveyed roof wings at Hall, Hotel, School,
  Fire and Theatre. Compared three animation times in three browser engines.
- [x] CITY_TICKETS=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg
  against 7353620f, weather.jpg (54 day, night and rain views) and motion.jpg
  (45 flag views) in ~/Projects/Qubit-City-Review/window-frames/tickets/.
  WebKit showed extra trees on the road in the capture harness. Sharing the
  live viewport check removed them (culling.jpg). No live map placement
  change. Typecheck, 100 tests in ten files, build and diff check passed.
- [ ] Physical devices, other exterior structures and exhaustive combinations
  of weather, animation and overlays remain unverified.

### Commercial display windows
- [x] Replaced double bars at Bank and Ramen with single framed openings.
  Reserved two central café bays for the cup and lowered the balcony rails.
  Kept the noodle sign under the gallery and above its lantern.
- [x] CITY_SHOPS=1 in scripts/capture-city-atlas.cjs. Compared review.jpg
  against 44b80998 in ~/Projects/Qubit-City-Review/window-frames/shops/.
  Inspected night and rain montage during iteration. Final capture produced
  45 views across Chromium, Firefox and WebKit including Depot and Fire.
  Typecheck, 101 tests in ten files, build and diff check passed.
- [ ] Detailed garage trim inspection, other exteriors and physical device
  coverage remain open. No changes to interiors or city layout.

### Service garage elevations
- [x] Derived transoms and office recesses from the animated bay guides.
  Removed duplicate wing trim and mirrored the upper row inside corner posts.
- [x] CITY_SHOPS=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg
  against ffb42117 and motion.jpg under ~/Projects/Qubit-City-Review/window-frames/garage/.
  Five dispatch samples per building across Chromium, Firefox and WebKit.
  The first check caught a fire station cap collision. A shared lintel now
  clears the upper sill. Typecheck, 126 tests in 12 files, build and diff
  check passed after correction.
- [ ] Return journeys, physical devices, other exteriors and exhaustive
  combinations of weather and overlays remain outside this check.

### Residential facade depth and sash proportions
- [x] Recessed shared sashes, wider dormers and porch windows, projected
  side walls and balcony clearances for eight cottages and seven terraces.
  Sized both district fronts in projected units and aligned moving laundry
  to the balcony edges. Preserved navigation, entrance scale and interiors.
- [x] CITY_HOUSES=1 in scripts/capture-city-atlas.cjs. Compared with f11df83e
  using review.jpg and blocks.jpg. The first pass still had horizontal slots
  over the podium. Inspected revised final.jpg and weather.jpg under
  ~/Projects/Qubit-City-Review/window-frames/houses/. Captured 72 current
  frames across Chromium, WebKit and Firefox at day, night and rain.
  Typecheck, 140 tests across 14 files, build and diff check passed.
- [ ] Other facade families, real devices and exhaustive motion remain open.

### Waterfront and shared exterior rendering
- [x] Reserved sign piers, awnings, planters and projected corners on all
  six beach pavilions. CITY_SEASIDE=1 comparisons against 0df9b132 in
  ~/Projects/Qubit-City-Review/window-frames/seaside/ (review.jpg and weather.jpg).
- [x] Applied district finishes to frame edges, detailed light housings,
  enamel and ledges. Shared cached elevation sampling, removed unanchored
  light overlays and kept moving motes inside lit panes. Checked waterfront
  samples across Chromium, WebKit and Firefox in coast-detail/sampled.jpg.
- [x] CITY_FRONTS=1 captures 49 lot views by day and night in Chromium.
  Inspected contact sheets in fronts/ and recaptured tall elevations in
  crowns/ (compare.jpg and night.jpg). Caught missing upper glass during
  iteration and fixed roof-relative clearance with a regression test.
  Typecheck, 145 tests in 14 files, build and diff check passed.
- [ ] The contact sheets do not verify each prop at street zoom, every
  animation instant, every weather combination or physical devices.

### Entertainment fronts and waterfront market
- [x] Fit studio and club glazing to floor edges, divide cinema and cabaret arches above the sash, and seat the beacon and market rotors on shared mounting points. Separate the waterfront market lettering from the awning pattern.
- [x] CITY_VENUES=1 in scripts/capture-city-atlas.cjs. Compared with fd25f671 in ~/Projects/Qubit-City-Review/window-frames/venues/ using 21 baseline captures and 21 per engine in Chromium, Firefox and WebKit. Inspected review.jpg, roofs.jpg, weather.jpg and motion.jpg, then plate.jpg and detail.jpg after refining the market sign and fan proportions. Typecheck, 171 tests in 15 files, build and diff check passed.
- [ ] Other exterior ornaments, physical devices and exhaustive motion and weather combinations remain open.

### Residential siding and roof fixtures
- [x] Paint timber and brick after the backing fill, separate dormer caps from glass, and give piers and porch lights depth. Align smoke to the cottage or terrace chimney and suppress it on roofs without a flue.
- [x] CITY_HOUSES=1 compared 0cb1cba7 with 72 new captures in Chromium, Firefox and WebKit. Inspected review.jpg and weather.jpg under ~/Projects/Qubit-City-Review/window-frames/porches/. Typecheck, 172 focused tests in 15 files, build and diff check passed.
- [ ] Other facade families and continuous motion on physical devices remain open.

### Hospital and police facade geometry
- [x] Centre the two equal wings around each existing deck, fit the corner return within the facade width, recess each sash and frame the crests. Preserve flight and entrance anchors.
- [x] CITY_SERVICES=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg against 9bba14b1 and weather.jpg for night, rain and landed views under ~/Projects/Qubit-City-Review/window-frames/services/. Eight baseline and 24 current captures across Chromium, Firefox and WebKit. Typecheck, 173 tests in 15 files, build and diff check passed.
- [ ] Other facade families and full flight sequences on physical devices remain open.

### Metro vault and service glazing
- [x] Join the back and front ellipses along their common tangent. Clip ribs to the visible shell and carry the facade ledges onto the return. Recess station glazing and service transoms.
- [x] CITY_TRANSPORT=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg against 5327f937, weather.jpg and chromium/station-deck.png under ~/Projects/Qubit-City-Review/window-frames/transport/. 12 baseline and 36 current frames in Chromium, Firefox and WebKit. Typecheck, 174 tests in 15 files, build and diff check passed.
- [ ] Other exterior families and physical-device motion checks remain open.

### Commercial office reveals and entrance trim
- [x] Bound each masonry reveal by the shared pier width across QX, FX, HQ, Lab, Market and Arcade. Size the QX pediment to the centre wing, reserve FX canopy clearance and remove an unreachable chart pass.
- [x] CITY_OFFICES=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg, weather.jpg and close.jpg against e7df48df under ~/Projects/Qubit-City-Review/window-frames/offices/. Closed the stepped trim gaps and checked clock.jpg after recapture. 24 baseline and 72 current captures in Chromium, Firefox and WebKit. Typecheck, 175 tests in 15 files, build and diff check passed.
- [ ] Other exterior families and physical-device motion checks remain open.

### City Hall, Theatre and Hotel
- [x] Mirror the council drum facets and theatre counters, recess glazing and reserve solid wall behind the entrance signs and Hotel canopy. Limit the lower Hotel suite pair at the actual sign head.
- [x] CITY_LANDMARKS=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg and weather.jpg against db989384 under ~/Projects/Qubit-City-Review/window-frames/landmarks/, then suites.jpg after the sign clearance correction. 12 baseline and 36 current frames in Chromium, Firefox and WebKit. Typecheck, 177 tests in 15 files, build and diff check passed.
- [ ] Other exterior families and physical-device motion checks remain open.

### Bank, Café and restaurant
- [x] Fit retail glazing between piers and trim, separate the Café planters and counter, bind steam to the four cups and remove superseded branches for QX, FX and Market.
- [x] CITY_RETAIL=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg and weather.jpg against e874381a under ~/Projects/Qubit-City-Review/window-frames/retail/. Checked steam.jpg after widening the counter view and adjusting particle visibility. 45 current frames in Chromium, Firefox and WebKit. Typecheck, 178 focused tests across 15 files, build and diff check passed.
- [ ] Other exterior families and physical-device motion checks remain open.

### School, barracks and prison
- [x] Reserve the school clock and rail clearances, align both watch galleries and transoms with their garage bays, and fit prison observation windows between tower returns. Preserve the visitor clip and cell grille anchors.
- [x] CITY_INSTITUTIONS=1 in scripts/capture-city-atlas.cjs. Inspected review.jpg and weather.jpg against 6ea62fad under ~/Projects/Qubit-City-Review/window-frames/institutions/. Corrected the clipped western gallery opening and inspected towers.jpg after recapture. 12 baseline and 36 current frames in Chromium, Firefox and WebKit. Typecheck, 181 focused tests across 15 files, build and diff check passed.
- [x] Added indexed road clearance to coast foliage placement. Verified the base approach in Chromium, Firefox and WebKit against the original WebKit failure in ~/Projects/Qubit-City-Review/window-frames/clearance/roads.jpg. Typecheck, 182 tests in 15 files, build and diff check passed.
- [ ] Other exterior families, remaining street views and physical-device motion checks remain open.

### Airport control tower and terminal · 891206fc
- [x] Fit recessed frames to terminal piers, lift landings and service door openings. Keep reflections inside the glazing and flash the tower beacons at their fixtures.
- [x] Fix missing static airport walls on WebKit by requesting CPU backing for the oversized cache. Added daylight steel coverage check to CITY_AIRFIELD=1 in scripts/capture-city-atlas.cjs.
- [x] Compared against 1cc36140 in ~/Projects/Qubit-City-Review/window-frames/airfield/ (review.jpg, weather.jpg). Inspected five views across daylight, night, rain and winter, 20 captures per engine in Chromium, Firefox and WebKit. Typecheck, 195 tests in 16 files, build and diff check passed.
- [ ] Other exterior ornaments, physical devices and exhaustive motion and weather combinations remain open.

### Eastern balconies, shopfronts and island dormers
- [x] Share the airport bay calculation with the eastern blocks. Reserve jambs before cutting glass and derive display posts from the same grid. Recess trailer windows, estate dormers and waterfront market glass clear of the canopy trim.
- [x] Added shop frame clearance regression and CITY_EASTERN=1 capture mode. Compared 15 baseline frames at aed769d2 with 45 current frames across Chromium, Firefox and WebKit. Inspected review.jpg, weather.jpg and detail.png under ~/Projects/Qubit-City-Review/window-frames/eastern/. Typecheck, 196 tests in 16 files, build and diff check passed.
- [ ] Remaining exterior ornaments, physical devices and full motion coverage remain open.

### Roof equipment and ventilation
- [x] Solid projected metal returns for shared roof fixtures. Market condensers and vent now sit on the roof above a continuous framed gallery. Barracks air intakes align with the garage bays.
- [x] CITY_EASTERN=1 includes the base and three rotor phases. Compared against 02044cbb under ~/Projects/Qubit-City-Review/window-frames/fixtures/ (review.jpg, fans.png, weather.jpg). Captured 21 baseline and 63 current frames across Chromium, Firefox and WebKit. Inspected five elevations and three market animation samples. Typecheck, 197 tests in 16 files, build and diff check passed.
- [ ] Other roof fixture sites beyond the sampled elevations, full motion and physical devices still need review.

### Depot, fire lookout, studio and cinema
- [x] Moved the extraction equipment to opaque roof ends, shared the louver design with the studio, aligned the lookout panes and separated its beacon from the background bench. Replaced the overlapping stepped caps under the cinema side domes with single supporting drums.
- [x] CITY_ROOFS=1. Compared 16 baseline captures from c8cde241 with 48 current frames across Chromium, Firefox and WebKit. Inspected review.jpg, weather.jpg, detail.jpg and the recaptured tower.jpg in ~/Projects/Qubit-City-Review/window-frames/roofgear/. Typecheck, 198 tests across 16 files, build and diff check passed.
- [ ] The pavement bench still lines up with the fire roof behind the tower. Other roof sites, full motion and physical devices remain open.

### Roof gardens and crossing clearance
- [x] Moved the fire lookout refuge seat and access spur together. Confirmed pavement between the seat and crown, routes from HQ to every bench and a return route to the fire station.
- [x] Split planting at the suburban chimney and hotel flag base. Fit café and restaurant skylights to deck space beside flues. Prefer valid signal positions clear of projected wings while preserving fallback posts.
- [x] CITY_ROOFS=1 against 2b4c45b4, 37 baseline and 111 current captures across Chromium, Firefox and WebKit. Inspected review.jpg, detail.jpg and crossing.jpg in ~/Projects/Qubit-City-Review/window-frames/roofgardens/. Both signal heads remain visible on the east edge of the homes crossing. Typecheck, 223 tests in 18 files, build and diff check passed.
- [ ] Other street fixtures, full motion and physical devices still need review.

### Street fixtures and marina clearance
- [x] Cache unlit road and path fixtures independently of the emissive pass. Share projected wings with signals. Reserve shelter, bench, cycleway and quay furniture clearance for lamp placement.
- [x] CITY_LAMPS=1 in scripts/capture-city-atlas.cjs. Inspected 24 baseline captures from eaf56a45 and a contact sheet of 72 final captures across eight views in Chromium, Firefox and WebKit. First pass exposed poles inside the marina cycleway. Rechecked lane.jpg after moving fixtures into the clear paving between the trees and decks. Evidence in ~/Projects/Qubit-City-Review/window-frames/lamps/ (review.jpg, lane.jpg, final.jpg). Typecheck, 238 tests across 20 files, build and diff check passed.
- [ ] Other fixtures outside the sampled views, continuous weather transitions and physical devices still need review.

### Small homes and neighborhood storefronts
- [x] Rework ridge dormers, house casements, porch trim, fencing and mailboxes. Give the greenhouse shops distinct upper glazing and keep planters clear of the doors. Detail all twelve quay displays, clock pavilion, reading decks and café courts.
- [x] CITY_MINIS=1 in scripts/capture-city-atlas.cjs. Compared baseline 1f2ff06b (39 frames) with 117 current Chromium, Firefox and WebKit frames from 13 views by day, night and rain. Inspected contact sheets and selected close-ups. Separated parasols from the fountain, refined mailboxes and shelf details, then recaptured. Evidence in ~/Projects/Qubit-City-Review/window-frames/minis/ (review.jpg, details.jpg, day.jpg, weather.jpg, final.jpg). Typecheck, 240 tests in 20 files, build and diff check passed.
- [ ] Physical devices, continuous motion and locations outside these views remain unverified.

### Quay sampling and civic crowns
- [x] Add six produce drawings, mixed trays and local reversible baskets at twelve stalls. Place the basket below the stall after the first capture exposed sign overlap. Refit HQ, lab, Market, City Hall and campus café roof details.
- [x] CITY_CROWNS=1 CITY_COUNTERS=1 in scripts/capture-city-atlas.cjs. Compared f0c104ca and current render in nine views, day, night and rain (27 baseline, 81 current). Inspected review.jpg, counter-weather.jpg and baskets.jpg under ~/Projects/Qubit-City-Review/window-frames/crowns/. Pointer add/remove, Escape reset and Enter cycling passed in Chromium, Firefox and WebKit on the carrot counter in the isolated terrain harness. Typecheck, 242 tests in 20 files, build and diff check passed.
- [ ] Physical touch, full live map input and unsampled buildings remain unverified. Baskets are local previews without inventory or currency effects.

### Dome transitions and residential eaves
- [x] Match City Hall’s curved sill to its nine facets and the Market’s level sill to four pairs of panes. Align paired and triple dormers on seven eastern terraces. Reserve solid emblem panels in the four glasshouses near Iron Borough.
- [x] Compared against 2a2a7650 with CITY_CROWNS and CITY_MINIS. Inspected review.jpg and weather.jpg under ~/Projects/Qubit-City-Review/window-frames/drums/ and roofmini/ plus individual Chromium close-ups. Captured day, night and rain with Chromium, Firefox and WebKit. Typecheck, 244 tests across 20 files, build and diff check passed.
- [ ] Physical devices and continuous zoom transitions were outside the capture matrix.

### Arcade koi crossing and beach roofs
- [x] Share the pond footprint with routing, reserve the water, connect the three deck rows and bypasses, and sort walkers between both rails. Add carp, lilies, ripples, stone edging and lamps. Fit the six beach roofs and shorten the stacks after comparing planter clearance.
- [x] Typecheck, 245 tests in 20 files, build and diff check passed. Both crossing directions, HQ access and water exclusion tested. CITY_POND and CITY_SEASIDE in scripts/capture-city-atlas.cjs. Inspected Chromium, Firefox and WebKit contact sheets in ~/Projects/Qubit-City-Review/window-frames/{koi,shorecaps}/ (review.jpg and check.jpg). koi/crossing.jpg stages a walking sprite at three points sampled from directions().
- [ ] Continuous live crowd behavior and physical devices were not tested.

### Terminal entrance, library shops, marina and sports
- [x] Recessed doors at four addresses, side racks and rescue ring, smaller terminal planters and lights, ribbed vault and civil-time clock. Straight court runoff and distinct 6 s football and 4.5 s basketball plays with a common 144 s whistle.
- [x] Typecheck, 275 tests in 24 town suites plus 3 liveClimate tests, production build and diff check passed. Vite reported native config import warnings. Inspected CITY_GAMES=1 in scripts/capture-city-atlas.cjs against 9f89aa50. Chromium before/after, paired match frames and three-engine night/rain samples in ~/Projects/Qubit-City-Review/window-frames/sports/ (details.jpg, review.jpg, matches.jpg, weather.jpg).
- [ ] Captures use staged players, door progress and supplied hours. Continuous live visits and physical device checks remain open.

### Eastern stadium and coastal extension
- [x] New stadium footprint with 105 × 68 m pitch, athletics oval, animated training and floodlights. Original school sports lots unchanged. Added camera destination, perimeter road, walking circuits, seats, courts, additional airfield, cove, coastal planting and higher ridge.
- [x] Typecheck, 301 tests across 30 town suites, production build and diff check passed. Native Vite configuration warning persists. Fixed a pond verge stub found by sidewalks.test.ts. CITY_CAMPUS=1 in scripts/capture-city-atlas.cjs produced 48 sampled frames. Inspected stadium, stands, runners and lighting in Chromium, Firefox and WebKit and the Chromium terrain contact sheet in ~/Projects/Qubit-City-Review/map-audit/campus/ (verification.jpg, review.jpg and overview.jpg).
- [ ] The animated drill is separate from school matches. Second runway and tennis courts are scenery. Remaining work includes citywide layout, live navigation UI, aircraft use of extra stands, sustained performance and device verification.

### South Beach and canvas cache verification
- [x] Preserve the original resort. Extend the southern shore with a return road, pedestrian crossings, seating and pier. Add palm and dune planting, market tables, awnings, staggered volleyball rallies, animated surf and lighting. Include South Beach in search and on the minimap.
- [x] Reproduced missing terrain, cached stalls, trees and terminal artwork on WebKit. Changed the affected source canvases to request CPU backing and release probe surfaces after readback. Repeated the standard browser runs without diagnostic overrides.
- [x] Typecheck, 313 focused tests across 36 suites, production build and diff check passed at a436bc81. Existing native Vite config warning remains. CITY_CAMPUS=1 via scripts/capture-city-atlas.cjs captured 78 frames. Inspected selected frames in ~/Projects/Qubit-City-Review/map-audit/beach/verification.jpg and cache.jpg across Chromium, Firefox and WebKit. Initial failure evidence in wk.jpg.
- [ ] New stalls and rallies are ambient. Full-city geography, live UI navigation, sustained performance and physical-device verification remain open.

### Hillside | 690f387b
- [x] Add 16 visitable homes, six blocks, fountain square, four public seats, trees, lamps, a local traffic loop and 17 crossings. Connect to three ridge walks and include Hillside in search and the minimap.
- [x] Typecheck, 351 tests in 38 focused suites, production build and diff checks passed. Updated crossing checks to include the northern walking grid and added a stop/restart regression for a local car.
- [x] CITY_CAMPUS=1 captured 102 current frames via scripts/capture-city-atlas.cjs. Inspected selected views against d6abbb81 in ~/Projects/Qubit-City-Review/map-audit/hills/compare.jpg across Chromium, Firefox and WebKit.
- [ ] The hill circuit carries local vehicles only. Through-driving to the mainland, live search interaction, sustained performance, physical devices and the remaining island layout are unverified or unfinished.

### Hillside expressway | b882e920
- [x] Connect both directions of the mainland expressway via the west tunnel. Add priority at both intersections, two pedestrian crossings, cuttings, trees and approach lighting. Preserve existing homes, creek and fairground.
- [x] Typecheck, 353 tests in 38 suites, production build and diff checks passed. Anchored the diversion regression to its original mainland location after extending the lane.
- [x] Inspected before/after approaches and five simulated traffic positions in Chromium, Firefox and WebKit using CITY_CAMPUS=1 and scripts/capture-city-atlas.cjs. Evidence in ~/Projects/Qubit-City-Review/map-audit/link/compare.jpg and passage.jpg. The tracked vehicle and its beams disappear below the ridge and reappear at the mainland mouth.
- [ ] Local loop traffic stays on its circuit. Cross-district turning routes, live map search, performance and the wider island rebuild remain open.

### Silver Range and Tidal Gardens | b247af93
- [x] Extend the northern landform with eight summits, a lake, a river, two bridges, a refuge and lookout trails. Add three southern islands with five walking bridges, two lagoons, palms, crops, mills, ambient market stalls, birds and paths to the estate and gardens. Add minimap geometry and search entries.
- [x] Fixed a missing visible path to the airport-side sidewalk and excluded offshore seating from automatic overland routing. Checked bridge cells, lookout routes and the existing street network. Typecheck, 355 tests across 39 suites, production build and diff checks passed.
- [x] Captured 177 current frames via CITY_CAMPUS=1 and scripts/capture-city-atlas.cjs in Chromium, Firefox and WebKit. Inspected selected frames against b882e920 in ~/Projects/Qubit-City-Review/map-audit/reserve/compare.jpg, plus overview.jpg and finalcheck.jpg.
- [ ] The stalls and mountain refuge are scenery. Remaining island composition, live search interaction, Hillside turns and performance are open. Owner prioritizes geography over traffic tuning.

### Sail Harbor and eastern coast | 7f16cff6
- [x] Add two planted headlands, yacht clubhouse, dry-land lighthouse, four piers, eight moored boats, lights, six seats, boardwalk links and chart/search integration. Plant airport inlet, runway margins and arena verges. Keep paths, thresholds and roads clear.
- [x] Moved the seat away from the clubhouse steps and suppressed sea foam on the inland beacon. Added low planting along the actual stadium ring tangents. Checked routes from both boardwalk ends and continuous deck cells. Typecheck, 357 tests across 40 focused suites, production build and diff checks passed.
- [x] Captured 213 frames with CITY_CAMPUS=1 via scripts/capture-city-atlas.cjs. Inspected selected renders across Chromium, Firefox and WebKit against 35b46a6c in ~/Projects/Qubit-City-Review/map-audit/sound/compare.jpg and reviewed overview.jpg and verge.jpg.
- [ ] Clubhouse and lighthouse are exterior landmarks, boats are scenery. Remaining city composition and live search verification are open. Traffic turns and performance tuning deferred per owner.

### Hillside north shore | 30b79520
- [x] Reconnect the rear and side gardens of 16 homes, landscape four fountain quadrants, plant the western bluff and add two timber overlooks with four ramps linked to the walking grid.
- [x] Typecheck, 358 tests in 40 suites, production build and diff check passed. Checked routing from each overlook to both sidewalk entrances and walkability along all ramps.
- [x] Captured 66 day/night frames using CITY_CAMPUS=west in scripts/capture-city-atlas.cjs. Inspected selected Chromium, Firefox and WebKit close-ups and compared the district with 47779247 in ~/Projects/Qubit-City-Review/map-audit/west/compare.jpg.
- [ ] Overlook benches are scenery. Unscripted agent use, remaining mainland block landscaping, live search and traffic tuning remain open.

### Theatre park and station approaches | 7480cc56
- [x] Connect the fountain circuit and western garden path to the pedestrian network. Replace the pale paving patch with continuous sidewalk stone, planted banks, hedges, butterflies and bollard lights. Add a garden opposite the station.
- [x] Moved the eastern seats clear of the north-south route and removed a tree hidden by the florist. Typecheck, 360 tests in 40 suites, production build and diff check passed. Tests include paths to the fountain, basin exclusion and seat clearance.
- [x] Captured 78 day/night frames with CITY_CAMPUS=west in Chromium, Firefox and WebKit. Inspected selected renders and compared against 344e7d59 in ~/Projects/Qubit-City-Review/map-audit/arts/compare.jpg.
- [ ] Remaining mainland blocks, autonomous use of the new paths and the wider island composition still need review. Performance deferred.

### Southern farm, school precinct and coastal geometry | 77a23190
- [x] Move the working farm to the southern fields, join the western lagoon and farm with a wooded neck, alter northern and eastern shorelines, add the western pedestrian span and a cycling strip. Move the farm transfer to the quay. The final leg is on foot.
- [x] Move the park to the stadium stop. Regroup the court, pool and school football pitch along the beach promenade. Lower the two waterfront roofs that obscured recreation space. Add five visitable homes, fenced lots, staggered planting, front paths and Hillside fences.
- [x] Typecheck, build, diff check and 405 tests across 50 suites passed after correcting the farm bypass, walk distances, transfer bays and lamp clearance. Updated coordinate-specific tests to the relocated lots and added a two-way bridge check.
- [x] CITY_CAMPUS=1 captured 88 frames per engine. Inspected selected renders at ~/Projects/Qubit-City-Review/map-audit/relocation/{compare,details,browsers,crossing}.jpg including the ferry under the bridge. Chromium recaptured after the last lamp clearance correction. Firefox and WebKit comparisons predate that correction.
- [ ] The city is still wider than the reference. The western commercial and civic blocks, airport and stadium arrangement and remaining residential streets need further replotting. Live interactive route selection and performance remain unverified.

### Western shopping loop and spring terraces | c4e0045e, 00c1b6b5
- [x] Move the Bank and its transit stop into the financial row. Move the Arcade beside the Café, shift the restaurant and split the walk around the garden. Share shop projection dimensions with the navigation grid.
- [x] Add fenced terrace entrances and a shared spring courtyard. Trim planting to keep diagonal routes and the spring approach open.
- [x] 407 tests in 51 suites, typecheck, production build and diff check passed. Captured 32 frames per browser in Chromium, Firefox and WebKit. Inspected selected day and night views in ~/Projects/Qubit-City-Review/map-audit/downtown/compare.jpg and the overview in chromium/islands-day.png.
- [ ] Replot the civic and remaining residential blocks and the airport and stadium arrangement. The overall island silhouette is still elongated. Live route selection and performance remain unverified.

### Planted blocks and coastal connections | 5d3ce3f2 through 6a37b43f
- [x] Reshape the stadium inlet, link its deck and two tennis crossings to the walking grid, connect the lighthouse to a wooded cape and two paths down to the lagoon. Correct the deck disappearing underneath sand and move the palm cay clear of it.
- [x] Open garden lanes beside the school and a loop beside the theatre. Group crowns and hedges around hillside homes, the school neighborhood, venue gardens and the eastern estate. Recess four eastern lots while retaining the military service bay scale. Route pedestrians around both financial gardens.
- [x] 437 tests in 54 focused suites passed without changing timeouts. The door distance test exceeded five seconds while running concurrently with builds and capture and passed on the separate run. Typecheck, production build and diff check passed.
- [x] Captured 56 frames each in Chromium, Firefox and WebKit. Inspected selected renders at ~/Projects/Qubit-City-Review/map-audit/gateway/{changes,compare}.jpg and close-ups of the deck, homes, financial gardens and eastern lots. School housing baseline from the earlier relocation capture.
- [ ] The city still has an elongated silhouette. Replot the western civic and transport blocks and the relative positions of the airport and stadium. Extend planted setbacks to remaining blocks. Interactive route selection, performance and exhaustive visual coverage remain open.

### Western civic and station gardens | 5d2d45bf
- [x] Replot Theatre, Hall and Hotel frontages. Align the hotel with the crossing, connect the theatre side walks around Firefly Woods and protect nine new planting areas from foot traffic.
- [x] Link the station approach through the florist and café block. Move the tree off the eastern path and group trees behind the bench.
- [x] 438 tests passed in 54 focused suites after correcting blocked and overlapping paths found by the new grid assertions. Typecheck, production build and diff check passed.
- [x] Captured 56 frames in each of Chromium, Firefox and WebKit. Reviewed selected day and night frames and the overview. Evidence in ~/Projects/Qubit-City-Review/map-audit/civic/changes.jpg and compare.jpg.
- [ ] Rework the relative positions of airport and stadium and compact the elongated island silhouette. Extend planted setbacks elsewhere. Live route selection, performance and exhaustive frame review remain unverified.

### Stadium headland and beach approach | 42ff0119
- [x] Move stadium 416 plan units north, extend northern coastline, road ring, camera and route bounds. Keep the existing airport and track dimensions. Connect the beach crossings to a lake park, lit timber bridge and stadium gate. Add lake and crossing to wayfinder.
- [x] 440 tests in 54 focused suites passed with six workers and unchanged timeouts. First unrestricted run had a walking timeout and a missing approach lamp. Reserved the approach first and repeated both suites and the matrix. Typecheck, build and diff check passed.
- [x] Reviewed selected views of the island, stadium, lake, and bridge in daylight and at night. 64 frames per browser in ~/Projects/Qubit-City-Review/map-audit/headland/ with changes.jpg and compare.jpg. WebKit succeeded separately after exit 143 in the combined run.
- [ ] Compact the remaining east-west layout, replot the airport relative to the sports district and continue inter-block planting. Minimap interaction, live agent traversal and performance remain unverified.

### Airport relocation and arrivals | 536e1a2f and 9f6a8ec6
- [x] Move the terminal 112 plan units north and secondary runway 296 north. Recut the headland, add remote stands and taxiways, move the through-tram and express stop, and connect the arrivals loop to three new crossings. Preserve road coordinates north of row zero in vehicle diversion searches.
- [x] 442 tests passed in 54 focused suites. Updated the old 17-crossing inventory to 20 with explicit checks of the new locations and two-direction yielding. Typecheck, production build and diff check passed.
- [x] Captured 72 frames per browser in Chromium, Firefox and WebKit. Inspected selected terminal, apron, interchange, and overview frames. Split the tree beds around the access lane and included bus shelters in the captures. Evidence at ~/Projects/Qubit-City-Review/map-audit/terminal/{changes,compare}.jpg.
- [ ] The airport remains west of the stadium. Continue compacting the wider island and landscaping remaining blocks. The additional stands are static. Interactive minimap, live boarding, full frame inspection and performance remain unverified.

### Stadium above the airport | 743a05fa
- [x] Move the full oval and floodlights north of the runways, rebuild the ring and forecourt, extend the island north, and open the old site to the sea above the lake. Retain the beach pier and school sports lots.
- [x] Connect both terminal flanks to the stadium loop. Correct the western turn caught by the runway clearance test and replace the path cap covering the stadium entrance. Exercise the airport parking route with the east half of the stadium ring blocked.
- [x] 444 tests passed in 54 focused suites. Typecheck, production build and diff check passed. Captured 78 frames per browser in Chromium, Firefox and WebKit. Inspected selected island, stadium, gate, day/night and runway approach views. See ~/Projects/Qubit-City-Review/map-audit/north-bowl/{changes,compare}.jpg.
- [ ] The city remains asymmetric with a long eastern beach and a narrow western core. Continue the western relief and district layout. Interactive navigation, real-time boarding, performance and exhaustive frame review remain unverified.

### North Ridge | ac8380e6
- [x] Extend the western landform above Hillside. Connect both decks, the mountain loop and the river crossings to six addressable garden homes. Add a searchable North Ridge destination and chart geometry.
- [x] Repair the contour line across the peaks and open the lake outlet after the first capture. Typecheck, production build and diff check passed. Walking distance timed out during concurrent capture, then passed alone and in the final 445-test, 54-suite run.
- [x] Captured 86 frames each in Chromium, Firefox and WebKit. Inspected selected overview, village day/night, bridge and mountain views. Evidence in ~/Projects/Qubit-City-Review/map-audit/summit/{changes,compare}.jpg.
- [ ] Reorganize existing central blocks and the long eastern waterfront. Refine the river mouth and angular trail bends. Interactive wayfinding, live visits, performance and exhaustive frame review remain unverified.

### Existing island parcels | 72d433cd, 65d356b6, 37997278
- [x] Regroup the existing four glasshouses and orchard courts near Iron Borough. Move two of the eight fairground cottages to the orchard lane and plant fenced side yards. Keep the residential spring path open.
- [x] Exchange the cinema and studio locations. Reset the two southern venue frontages, stop order, through walks, planting and garden fencing. Clear seven sidewalk stubs, shift a shelter away from the beds and move the hillside bench off the steps.
- [x] 448 tests in 54 focused suites passed after corrections. Typechecking, production build and diff check passed. Captured 96 frames per engine and inspected selected views in Chromium, Firefox and WebKit. Compare 7657cddb with this layout at ~/Projects/Qubit-City-Review/map-audit/orchards/changes.jpg and see compare.jpg for browser samples.
- [ ] Continue inside existing island boundaries. Reorganize remaining civic, retail and waterfront parcels and their routes. Keep new islands out of scope. Live visits and boarding, saved destination migration and exhaustive screenshot inspection remain unverified.

### Mainland and foothill frontage | 25e05b38, e81619aa, 8ccd4bed, 45ea8e7a
- [x] Join the mountain, airport and southern gardens to the mainland. Keep one snowy range. Reduce the airport and stadium footprints, move paths and redirect ferry traffic through open water.
- [x] Bring the northern range and lake 300 plan units south. Replace the valley buffer with two rows of 18 visitable homes, fenced gardens and through walks. Retain the existing interior scenes.
- [x] Typecheck, production build and diff check passed. All 454 tests in 55 focused suites passed with a 15 second per-test timeout after an earlier walking-distance timeout. The land flood reached 10 landmarks. The fleet probe sampled 11,520 frames without hits or missing vessels.
- [x] Reviewed the overview and selected day and night frames after repairing the trail seams. Evidence in ~/Projects/Qubit-City-Review/map-audit/foothills includes changes.png, night.png, 12 Chromium captures and check logs. Earlier cross-engine captures in mainland and lowland predate the final valley geometry.
- [ ] The eastern woodland and elongated waterfront still differ from the reference. Final cross-browser review, live entry into each house, saved coordinate migration and owner approval remain open.

### Eastern lake and coastal path | 3d80d741
- [x] Cut the unused forest peninsula back to the lake road. Connect the inlet to the eastern crossing, map the new promenade and add six residential addresses on two existing lanes. Reserve the full lamp silhouette against the campus road.
- [x] Typecheck, production build and diff checks passed. After the all-pairs walking test timed out at five seconds, direct Vitest with a 15 second timeout passed 456 tests in 55 suites. Dry ground connects downtown to the entire sea walk and six doors. Fleet checks reported no hits or missing vessels across 11,520 frames.
- [x] Inspected selected Chromium day and night views. Evidence in ~/Projects/Qubit-City-Review/map-audit/east-coast includes comparison.png, details.png, ten frames and logs.
- [ ] The city remains longer east to west than the target. Cross-browser and saved-session checks and manual entry into all six houses remain open.

### Compact eastern bay | 734a700c
- [x] Reduce world width from 6624 to 5984 plan units and move the lake and pier axis 320 units west. Reconnect six addresses, gates, seats and the coast walk. Keep twelve stalls and four volleyball courts at existing scale. Align the bluff and beach return and clear loungers from court run-off.
- [x] Typecheck, build, diff check and 456 tests in 55 focused suites passed with a 15 second test timeout. Mainland connectivity and 11,520 fleet samples passed.
- [x] Captured 22 frames each in Chromium, WebKit and Firefox. Reviewed selected day and night views including the repaired sand join. See ~/Projects/Qubit-City-Review/map-audit/compact-bay/{comparison.png,engines.png,tests.log,checks.log,build.log}.
- [ ] Verify older sessions with displaced lake addresses and live indoor transitions. The western civic layout and final visual approval remain open.

### Western civic link and mountain gates | 6825e18d, 09fa5103
- [x] Connect the theatre crossing and civic doors. Set City Hall and Hotel back within their plots, preserve tram coordinates and keep the planted beds clear of the walking lane.
- [x] Move Crystal Cave and the Dungeon to opposite sides of the mountain lake. Connect both gates to the ridge circuit and relocate the ritual court. Move the castle and chapel onto a shared walk with a realigned memorial and garden plots. Preserve destination order for resident dispatch.
- [x] Typecheck, production build, diff check and 458 tests in 55 focused suites passed. Mainland connectivity and 11,520 fleet samples passed. Chromium opened all four venues and traversed the tunnel both ways. Two staged Dungeon reloads retained both residents and inventory.
- [x] Captured nine day/night pairs per browser and reviewed selected frames from Chromium, Firefox and WebKit. Evidence in ~/Projects/Qubit-City-Review/map-audit/civic-links includes comparison.png, gates.png, engines.png, tests.log, checks.log, gates.log, resume.log and build.log.
- [ ] Verify older saves that predate the moves, including lake addresses. Full island visual approval remains open.

### Mountain range and legacy visits | f0822019, d3ccadd3
- [x] Rebuild the mountain faces, snow line and rocky toes around the lake. Reserve the shoreline, carry the terrain grade into the saddle and contain the campfire transform. Add three cascading sections, reflected skyline, moving foam and portal light.
- [x] Restore prior lake address IDs, four moved gates and walking routes. Staged an unversioned save with the former Dungeon gate and eastern lake coordinates. The pair and inventory survived two reloads in Chromium.
- [x] Build, typecheck, 460 focused tests in 56 suites, mainland connectivity, 11,520 fleet samples and diff checks passed. Inspected selected frames from 45 captures across Chromium, Firefox and WebKit. Each waterfall crop changed by over 2,800 pixels between daytime samples 350 ms apart.
- [x] Evidence in ~/Projects/Qubit-City-Review/map-audit/peak includes comparison.png, details.png, engines.png, animation.log, tests.log, checks.log, legacy.log and build.log.
- [ ] Review remaining island districts and evaluate real pre-move saves beyond the staged fixtures. Full-island visual approval remains open.

### Lakeside terrace and portal spurs | daa2c414, e538f0d6
- [x] Carry ice and violet rock to both entrances. Connect the lantern deck and its two seats to the mountain circuit, move the lift supports clear and continue the gravel surface into the saddle.
- [x] Correct pitched forest bounds and cached crowns. Sample cached pine and broadleaf edges across four latitudes in three browsers.
- [x] Typecheck, production build, diff checks, 462 focused tests across 56 suites, mainland connectivity and 11,520 fleet samples passed.
- [x] Captured 69 frames across Chromium, Firefox and WebKit and inspected selected views. Day samples 350 ms apart changed over 1,100 pixels in the river crop and over 13,900 in each portal crop in all three engines. Evidence in ~/Projects/Qubit-City-Review/map-audit/terrace includes comparison.png, engines.png, edges.png, details.png, animation.log, tests.log, checks.log and build.log.
- [ ] Individual tree placement across every lot and zoom remains unverified.

### Northern forest boundaries | 9d344abd
- [x] Release the summit shoreline clip before painting trees. Draw trees crossing the eastern saddle once with the connecting forest in foot order. Include upright sprite extents in the overview cache and projected height in path clearances.
- [x] Compared the same camera positions before and after at the north and west shores and the diagonal terrain join. Inspected selected frames from 60 new captures across Chromium, Firefox and WebKit. Evidence in ~/Projects/Qubit-City-Review/map-audit/canopy includes comparison.png, engines.png, sites.png, tests.log, checks.log and build.log.
- [x] Typecheck, production build, diff checks, 463 tests across 56 suites, mainland connectivity and 11,520 fleet samples passed.
- [ ] The sampled cameras do not verify every lot or zoom.

### Watershed, venue scale and stadium play | 49f66370 through 996a878e
- [x] Repair the northern shoreline splice, river mouths and bank shading. Join the ridge paths and move seating off the crossing. Extend the forest beyond the campus seam. Fit avenue guides along each lane between setbacks.
- [x] Expand four small habitats and the visitor walk, enlarge the castle and chapel within their existing blocks. The comparison uses wider framing for the enlarged sites.
- [x] Route idle roster members to solo training or a timed two-player match. On a local production build in demo mode, two players scored a combined one goal before the check clicked a painted marker and confirmed the selected ID stayed followed. Run scripts/check-city-stadium.cjs with CITY_URL and CHROMIUM_PATH.
- [x] Typecheck and production build, diff checks, 467 tests in 56 suites, then 60 tests in 7 overlapping road suites passed. Mainland connectivity and 11,520 fleet samples passed. Inspected selected frames from 84 terrain and venue captures across three engines and 12 further Chromium road captures.
- [x] Evidence in ~/Projects/Qubit-City-Review/map-audit/watershed includes comparison.png, sites.png, engines.png, flow.png, roads.png, demo.png, live-field.log, tests.log, paint.log, checks.log and qubit-island-build.log.
- [ ] Unsampled road and canopy joins, other zoom and weather combinations, and stadium use with live connected sessions remain unverified.

### Airport approaches and ridge fork | d8c99bb6 and 8c8e5f45
- [x] Join the wide mountain walk to narrower branches at the fork. Clear the overlapping coastal forest below the saddle and check sprite extents against rounded paths.
- [x] Use the same termination for paving and asphalt on both stadium access roads. Leave junction centres clear and orient express arrows along the reversed bus route.
- [x] 494 tests in 59 suites, typecheck, production build, diff checks, mainland connectivity and 11,520 fleet samples passed. Captured ten day and night views in Chromium, Firefox and WebKit. Inspected selected frames including both access junctions and the ridge.
- [x] Evidence in ~/Projects/Qubit-City-Review/map-audit/ridge-express includes comparison.png (first pass and corrected joins), engines.png, sites.png, tests.log, checks.log and build.log.
- [ ] Other road and canopy joins, weather and zoom combinations and live connected stadium sessions still lack exhaustive verification.

### Alpine lodge and estate channel | 63a12cb2 and 5c1fdc74
- [x] Move the chalet, stags, fawns and hares off the city road. Route walks from the summit circuit to the steps and back. Remove the former driveway.
- [x] Open the river mouth, estate channel and southern exit. Retain the passenger shuttle and run a separate coastal yacht under two pedestrian bridges. Connect the farm by land and keep swimmers within the coves beside the pier.
- [x] 503 tests in 61 suites, typecheck, production build and diff checks passed. The terrain audit checked land and water independently. The fleet audit sampled 11,520 fleet poses and 2,760 coastal poses including hull edges and separation from the scheduled crossing.
- [x] Reviewed selected frames from 84 Chromium, Firefox and WebKit captures. WebKit passed on a standalone retry. Evidence in ~/Projects/Qubit-City-Review/map-audit/estuary includes overview.png, motion.png, engines.png, tests.log, checks.log and build.log.
- [ ] The seagoing yacht is scenery. Passenger boarding remains on the original two-stop crossing. No exhaustive weather, overlay or connected-session verification.

### Yacht clearance and continuous shore | b52d6fd9
- [x] Open two moving spans before each crossing. Signal and hold arriving walkers while permitting exits. Sample both directions at 30 Hz.
- [x] Paint ocean bands beneath the assembled island, round the inlet and lake outlet, and sort foothill crowns separately from distant trees.
- [x] Typecheck, production build, diff checks and 504 tests across 61 suites passed. Vite reported a configuration import warning. Mainland connectivity passed. Fleet audit reported zero hits and zero missing across 11,520 fleet and 2,760 coastal samples.
- [x] Inspected selected frames from Chromium, Firefox and WebKit. Evidence in ~/Projects/Qubit-City-Review/map-audit/drawbridge includes comparison.png, joins.png, bridges.png, browser captures and logs.
- [ ] Verify crowded bridge crossings in a live agent session and inspect remaining tree boundaries across zoom levels. No exhaustive island or weather sign-off.

### Street borders, frontage and shoreline | c618e0a4
- [x] Trace united road edges, join footways, narrow residential approaches, add garden railings and check whole tree silhouettes against paths and coastlines. Restore the missing eastern shuttle return lane and lower curbs across resort crossings.
- [x] Typecheck, production build (Vite config warning), 505 tests in 62 suites, sidewalk check (7,930 wide and 2,352 pairs), mainland and water connectivity, 11,520 fleet and 2,760 coastal frames passed.
- [x] Ground and fixtures passes each reported zero misses on 25,319 samples across 44 routes, zero blocked crossing samples and zero missing divider, arrow or cycle samples. Inspected the 42-sector Chromium overview, selected details and night views. Earlier Firefox and WebKit detail captures predate the final rescue lane correction.
- [ ] Full composite visibility check failed on 422 samples at nine crossings and 108 road marking samples. Compared the nine sites with and without buildings. Foreground facades hide the crossings. Keep roofs intact per owner direction. Individual composite marking misses and crowded live crossings remain unaudited.
- Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes blocks/atlas.jpg, boundaries.png, coastReview.png, lane.png, compare.png (fixtures left, full scene right), ground.log, fixtures.log and surfaces.log.

### Cinema cycleway and visible paint | 6779f893
- [x] Traced all 108 prior paint misses against isolated facade alpha. Moved the two obscured bike segments onto the lakeside promenade. Kept the shelter, trail head, bridge and pedestrian landing clear. The two riding sections now total 96 plan units, previously 150.
- [x] Inspected the revised day and night views. All 603 cycle samples visible. 50 focused tests across seven suites, typecheck, production build and street fixtures passed. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes bike-compare.png, final-marks.png, final-composite.log, final-fixtures.log and bike-*.log.
- [ ] Strict composite still fails on 63 divider and 13 arrow samples behind buildings (minimum isolated opacity 228/255) and 422 stripe samples at nine crossings. Preserve continuous facades.

### Crossing sightlines | 2b8006c9
- [x] Shifted four crossings, linked the ridge path and cafe frontage, cleared the obsolete field reservation and set back two eastern terraces by one grid step. Kept the fire zebra clear of the engine staging position.
- [x] 263 tests across 24 suites, sidewalk audit (7,929 wide and 2,352 pairs), typecheck, production build and diff checks passed. Inspected day and night captures. The street render checks used 9e4ae9aa before restoring the full cafe walking row. The subsequent route tests and build include that row.
- [ ] Strict composite dropped from nine to five obscured crossing sites (279 samples). Respaced road paint leaves 67 divider and 14 arrow misses behind buildings, up from 63 and 13. Fixtures alone passed. Remaining sites are at (734,272), (656,308), (128,491), (2260,165) and (1184,605).
- Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes crossings-review.png (before left, after right), crossings-night.png, signal-tests.log, signal-walk.log, signals-full.log and signals-fixtures.log.

### Service streets and hotel promenade | 5b157a96
- [x] Stepped the TV mast deck back, lowered the workshop clerestory and west fire bay, and moved the hotel crossing to x=688. Shifted the Lab four units west with a two-unit narrower frontage. Retained all three Lab and HQ wing heights. Paired arrows can shift together on straight roads before painting.
- [x] 356 tests across 29 suites, typecheck, production build, sidewalk audit (7,937 wide and 2,352 pairs) and fixtures audit passed. Inspected Chromium day and night views. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes street-results.png, lab-join.png, survey-tests.log, survey-build.log, surveys-fixtures.log and surveys-full.log.
- [ ] Strict composite still fails on one crossing (75 samples at 734,272) and 65 additional samples (52 dividers, 13 arrows), all under foreground building layers. HQ projects over the entire straight approach. Preserve its silhouette and the existing pedestrian link. No claim of complete visibility.

### Waterfront dispatch access | cb2c12cd
- [x] Joined fire, depot and prison approaches to the main street contour. Removed stale asphalt patches, the false zebra and parking corners across the fire apron. Added a hold bar before the outbound turn and six dispatch pavement probes.
- [x] 356 tests across 29 suites, sidewalk audit (7,937 wide and 2,352 pairs), typecheck and production build passed. Inspected ten Chromium day and night views. Compared the fire station before and after in ~/Projects/Qubit-City-Review/map-audit/verges/dispatch-review.png. Logs use the dispatch- prefix in that directory.
- [ ] Fixtures passed across 44 routes and 25,319 samples. Strict composite still reports 75 blocked samples behind HQ at (734,272), 52 dividers and 13 arrows behind facades. No pavement misses. Keep foreground buildings intact.

### Hospital driveway | eb356da3
- [x] Replaced the offset hospital spur with a direct shared-curb connection to the ambulance bay. Marked the existing public walk, reserved clearance for planting and signals, and added checks against ambulance and bench positions plus two pavement probes.
- [x] 359 tests across 30 suites, typecheck, production build and sidewalk checks (7,937 wide and 2,352 pairs) passed. Inspected Chromium day and night views in ~/Projects/Qubit-City-Review/map-audit/verges/medical-review.png. First two rows show before left and after right, last row shows access details. Logs use the medical- prefix.
- [ ] All 25,319 fixture samples across 44 routes passed. Full composite visibility remains unchanged with 75 stripes sampled behind HQ at (734,272), 52 hidden divider samples and 13 hidden arrow samples. No pavement misses.

### North avenue arrow clearance | 54ceaedc
- [x] Search both ways on the same straight using oriented arrow bounds and retaining both directions. The first render cleared the centre but clipped the arrowhead. The revised pair fits west of the suburban zebra with the preceding pair still at least 112 units away.
- [x] 361 tests in 30 suites, typecheck, production build and sidewalk checks (7,937 wide and 2,352 pairs) passed. Reviewed ten day/night Chromium views. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes sight-detail.png and sight-review.png (first attempt left, revised right in the first two rows) and sight- logs.
- [ ] Fixtures passed all 25,319 samples across 44 routes. Strict composite still fails with 12 hidden arrows (previously 13), 52 hidden divider samples and 75 crossing samples behind HQ. No pavement misses.

### Alpine river mouth | 1283643e
- [x] Replaced the overlapping estuary fan with a channel traced between the two shore curves. Matched the incoming sand and shallows widths after checking the first close-up. Blended the alpine lake inlet and clipped surface ripples to the pool.
- [x] Passed 50 tests across nine suites, Chromium land and sea connectivity, typecheck, production build and diff checks. Inspected shoreline details and both open bridge spans with the yacht passing. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes shoal-review.png, shoal-detail.png and shoal- logs.
- [ ] Island-wide clearance remains open. Check the vegetation boundary by the airport and subtle rectangular grass change southeast of the lower lake. No changes to the earlier road visibility findings.

### Lower lake meadow and airport vegetation | e5226533
- [x] Wrapped seeded shade, grass, flowers, sand and rock details across texture edges and corners. Added corner, edge and interior regression cases. Varied the height and density of the low shrub fringe with distance from the airport apron.
- [x] 53 tests across ten suites, mainland and sea connectivity, typecheck, production build and diff checks passed. Inspected twelve Chromium captures covering the lower lake, saddle and both airport margins by day and night. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges includes grove-review.png (first two rows before left, after right), grove/ and grove- logs.
- [ ] The island-wide overlap audit remains open. This pass did not address or rerun the previous composite road visibility failures.

### Valley pedestrian circuit | 6ed03eb1
- [x] Linked both residential rows to a paved east return, two garden paths and two reservable benches. Walk routing and paving share valleyPaving. Separated trees and flower beds after close-up review.
- [x] 94 tests across 16 suites, typecheck, production build, land/sea connectivity and sidewalk checks (7,937 wide and 2,352 pairs) passed. The secondary entrance simulation now passes the persistent vacancy tracker used in city mode. Without it six lake homes went unvisited. No change to runtime dispatch.
- [x] Reviewed ten day/night Chromium captures. Evidence under ~/Projects/Qubit-City-Review/map-audit/verges includes garden-review.png (first two rows before left, after right), garden/ and garden- logs.
- [ ] Island-wide overlap review and prior strict composite road visibility findings remain open. No new composite road audit this pass.

### School and lake homes | aaa01cc8
- [x] Three campus passages and two lake paths connect rear and front walks. Shared lawns, continuous hedges and inset fences leave porch access open. Moved lights off hedges after inspecting the first captures.
- [x] Reviewed 12 day/night views in ~/Projects/Qubit-City-Review/map-audit/verges/rows-review.png. First two rows compare prior views on left with changes on right. Full frames in rows/ and logs alongside. Typecheck, build, mainland/water connectivity and sidewalk checks (7937 wide, 2352 pairs) passed. Door distances timed out during concurrent build and capture. All 130 tests in 20 suites passed on rerun at unchanged timeout.
- [ ] Continue the island-wide road marking, shoreline and vegetation overlap review. Prior strict composite visibility findings remain open.

### Eastern dune walk | f4c11d77
- [x] Corrected the northern sand visibility bound, shared the shoreline contour and placed palms and loungers outside the parkway. Linked the lookout crossing to the market with lighting and a curved sidewalk. Route nodes alone snap to the grid.
- [x] Checked eight Chromium captures after smoothing the curb. Prior sectors above final day/night pairs in ~/Projects/Qubit-City-Review/map-audit/verges/dunes-review.png. Full frames in dunes/ and logs alongside. Passed 130 tests across 20 suites, typecheck, production build, mainland/water connectivity, sidewalk checks (7937 wide, 2352 pairs) and diff check.
- [ ] Continue remaining island-wide shoreline, vegetation and road marking review. No new strict composite visibility run this pass.

### Eastern crossings and lane paint | 3c0a080d
- [x] 20 two-way zebras with aligned stop lines and 29 paired arrow positions. Kept the shared tennis approach on one divider sequence and fitted whole dashes around crosswalks. Corrected the market setback and duplicate stadium cutout after initial review.
- [x] 147 tests in 22 suites, typecheck, build, mainland, sidewalk and fixture checks passed. Reviewed 12 day/night views at ~/Projects/Qubit-City-Review/map-audit/verges/paintEast-review.png and compared the two paintEast audit logs.
- [ ] Full composite failed with 52 divider samples, 12 arrow samples and the HQ crossing obscured by foreground buildings. Keep architecture intact. The transfer car park has a disconnected aisle and sideways zebra.

### Transfer car park | e3a76846
- [x] Connected both ends of the parking aisle to the approach. Preserved four vehicles and eight charger modules, corrected stripe orientation, cleared the reserve trail, added hedge rails and lights. Checked both road connections and the pedestrian grid from y=28 to 144.
- [x] 149 tests in 22 suites, typecheck, production build, mainland, sidewalks and fixture audit passed. Inspected four final day/night images in ~/Projects/Qubit-City-Review/map-audit/verges/transferBay-review.png. Compare paintEast-full/transfer.png with transferBay-full/transfer.png in the same folder.
- [ ] Strict composite still fails on the same 75 HQ crossing samples, 52 divider and 12 arrow samples. Both runs cover 45 paths and 25,586 pavement samples without pavement misses. See transferBay-fixtures.log and transferBay-full.log. Island-wide shoreline and vegetation review still open.

### Southern sailing harbor | 23658bb5
- [x] Separated dirt trails from timber, aligned both pedestrian lanes under each open railing and curved the shoreline beneath the landings. Set garden fences back from the club and lighthouse paths. Stopped reflected lamp streaks on land and wet sand.
- [x] Inspected twelve Chromium day/night views in ~/Projects/Qubit-City-Review/map-audit/verges/sound-review.png. Original coastal sectors in blocks/sector-5-3.png and blocks/sector-5-4.png. Final frames in sound/ and logs alongside. Passed 159 tests across 25 suites, typecheck, production build, mainland, sidewalks, fleet (11520 fleet and 2760 coastal frames), citations and diff checks.
- [ ] Continue the island-wide foliage and shoreline review beyond this basin. Prior strict composite street occlusions are unchanged in scope and were not retested here.

### Orchard and lagoon coast | fe2c0b9b
- [x] Rounded two coves, connected both mills to the market, added hedge rails and cleared lamps from junctions. Separated riding from walking and indexed lanes centred on grid rows. Added return cells at mill doors and ridge benches after the first routing checks failed.
- [x] Reviewed twelve final Chromium day/night frames against sectors 5-1 and 5-2 in ~/Projects/Qubit-City-Review/map-audit/verges/orchard-review.png. Full frames in orchard/ and orchard-* logs alongside. Passed 179 tests in 27 suites, typecheck, production build, mainland, sidewalks, fleet (11520 fleet and 2760 coastal frames), citations and diff checks.
- [ ] Continue west to the lighthouse and lagoon. Island-wide cropping and the prior strict composite road occlusions remain open. No strict composite rerun here.

### Western lighthouse and lagoon | d44157cd
- [x] Unified the deck render, widened the span to three walking lines and separated lamps from life rings. Curved the cape, joined overlapping fork segments and added two recessed bench bays with garden rails. Moved animated palms clear of trails and reserved room for crowns in the static vegetation pass.
- [x] Inspected 16 final Chromium captures at eight locations by day and night. See ~/Projects/Qubit-City-Review/map-audit/verges/light-review.png and light/ with light-* logs alongside. Passed 181 tests in 27 suites, typecheck, production build, mainland, sidewalks, fleet including the wider pier (11520 fleet and 2760 coastal frames), citations and diff checks.
- [ ] Continue north along the western coast to the freight quay and Firefly Woods. Remaining island-wide cropping and prior strict composite road occlusions are open. Strict composite was not rerun here.

### Freight quay and Firefly Woods | 22016d58
- [x] Moved the public loop inside the two working piers. Added dividers, stop blocks, a marked crossing, office return path and clearance for flags and floating markers. Checked the full cart cycle against both walks. Shared bridge edges, added stream shadow, reserved canopy space around the trail and water, fenced the station side and removed the pole over the river.
- [x] Reviewed 16 final day/night captures against western sectors 3 and 4 in ~/Projects/Qubit-City-Review/map-audit/verges/quay-review.png. Originals in quay/ and logs alongside. Typecheck, production build, mainland, sidewalk and fleet checks passed (11520 fleet and 2760 coastal frames). Walking distances timed out during concurrent capture, then passed alone and in the full 225-test rerun across 29 suites without a timeout change. Citations and diff checks passed.
- [ ] Continue north at the fairground bridge and western ridge. The western cart crossing remains shared, without an active pedestrian signal. Island-wide cropping and earlier strict composite road occlusions remain open.

### Fairground creek, western ridge and rescue bend | 518f7a2c
- [x] Connected the west deck to a loop and cleared the birdwatching seats. Shared bridge rails, lighting, moving water and navigation geometry. Aligned the two bluff openings with full-width gravel trails. Tightened the rescue turn beside the promenade.
- [x] Reviewed 20 day/night captures and two earlier sector views in ~/Projects/Qubit-City-Review/map-audit/verges/creek-review.png. Originals in creek/ and creek-*.log alongside. The zoo capture exposed a stale annex footprint. Applied the render transform to the inventory and reverted the unnecessary western bank extension.
- [x] 227 tests across 29 suites, typecheck, production build, mainland, sidewalks, fleet, contact and diff checks passed. The promenade check now measures six units from the actual route centre, including two units beyond the outer walking cells.
- [x] Geography check c689a6f6 passed for 39 paths, 52,756 walking cells, 49 sites and 117 footprints after accounting for terrain joins, channel and tidal bridges, harbor fingers and the South Beach pier.
- [ ] Continue along the northern shore at the summit lake outlet and mountain trail crossings. Island-wide cropping, fence clearance and prior strict composite road occlusions remain open. Strict composite was not rerun here.

### Mountain planting and public parking | 94dac35f
- [x] Planted high conifer groups and mixed lower stands with shrubs and flowers. Kept the lodge, terrace, lifts and portal approaches clear. Added 53 marked bays on ten sites, with pedestrian access to the bluff, stadium, airport approach and lake park. Cars are scenic. The fleet does not reserve or drive into these spaces.
- [x] Corrected the dead end found at grid (703,-111) with paths back to the sidewalks. Excluded poles projecting onto parking and set the south-facing signs back from traffic. Geography passed across 53,228 walking cells, 39 paths, 49 sites and 117 footprints. Mainland, sidewalk, fleet and contact checks passed before the final sign-only art adjustment.
- [x] Final typecheck, production build and 229 tests in 30 suites passed. Inspected 20 day/night screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/parks-review.png with originals in parks/ and logs alongside.
- [ ] Continue the island-wide border, clipping and road visibility review at the lake outlet and trail crossings. Strict composite occlusions remain open.

### Terminal west, North Avenue and moving cars | 7778408a
- [x] Added 20 stalls in an L wrapping the terminal approach and five in a T north of the city avenue. Moved the bench off the driveway and connected both pedestrian exits. The 12 new sites now hold 78 marked stalls. Moved the airport row inside the actual kerbs after reviewing close-ups.
- [x] Four cars now drive continuous routes between nine designated bays, wait for pedestrians, reverse into spaces and turn off their headlights while parked. These are local simulated vehicles. No booking or agent ownership. Ridge, terminal west and North Avenue parking remains static.
- [x] Anchored moving water highlights to both summit bridge footprints. Mainland, fleet, contact, sidewalk and geography checks passed with 53,384 walking cells before the final airport bay alignment. Walking distances timed out in concurrent capture and passed alone without changing the timeout.
- [x] Final production build, typecheck and 233 tests across 30 suites passed. Inspected day/night captures and rechecked both changed sites at full framing. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/drives-review.png and drives/ with drives-*.log alongside.
- [ ] Remaining island-wide fence, shoreline and road overlay audit. Mixed pedestrian and vehicle conflict testing beyond the exit scenario is open.

### Parking returns and pickup lanes | d5cbe846
- [x] Added three simulated cars to cover the last three of twelve parking sites. Airport and North Avenue cars pause for seven seconds at illuminated pickup curbs. The ridge car yields to approaching traffic.
- [x] Replaced an assertion taken mid-reverse at 60 seconds with a bounded check for exact docking after the stop. All 235 tests in 30 suites, typecheck and production build passed. Geography covered 39 paths, 53,413 walking cells, 49 sites and 117 footprints. Mainland, sidewalk, fleet and contact checks passed.
- [x] Inspected 24 timed and day/night views in ~/Projects/Qubit-City-Review/map-audit/verges/pickups-review.png with originals in pickups/ and pickups-*.log alongside.
- [ ] Continue shoreline and vegetation clipping at the lake outlet, trail crossings, building fences and road visibility. Mixed traffic beyond the tested encounters remains open. Pickup cars have no passenger booking.

### Mountain water and footbridges | 7d7662f6
- [x] Traced both upper banks as one open contour to the first bridge. Updated the vegetation exclusion area and fitted the shared planks and posts to each span. Removed highlights crossing both mouths of the downstream lake.
- [x] Inspected day/night captures of five locations and rechecked the lower lake after the second change. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/banks-review.png and banks-*.log. Fixed a stale patch reference caught by typecheck and capture. Final typecheck, production build, mainland connectivity and 235 tests across 30 suites passed. Geography passed before the lower lake paint change with 39 paths, 53,413 walking cells and 117 footprints.
- [ ] Lower lake corners still turn abruptly. Continue the island-wide road, vegetation, fence and shoreline overlap review.

### Lower lake bends | 553502e1
- [x] Rounded both inlet and outlet banks. Shared their footprint with the lake reflections and vegetation checks. Separated visible edges from the continuous river centreline after the connectivity test detected isolated summit water.
- [x] Final mainland check, typecheck, production build and 235 tests in 30 suites passed. Inspected six day/night frames and the enlarged outlet. Compare the first two rows in ~/Projects/Qubit-City-Review/map-audit/verges/valley-banks-review.png. The projecting bank fragment is gone. A fine join remains on the east rim at double magnification.
- [ ] Continue the island-wide road, fence, vegetation and shoreline overlap review.

### Valley shoreline and trail decks | 5af73c4a
- [x] Painted each bank material across the lake and river together. Extended three decks to dry land, reserved canopy and water highlight clearance, and continued the east trail across the city tile.
- [x] The new deck sampling assertion caught a north crossing mismatch at grid cell 464,-92. Aligned the route and deck. Final 235 tests in 30 suites, typecheck, production build, mainland, sidewalks and geography passed. Geography covered 39 paths, 53,412 walking cells, 49 sites and 117 footprints.
- [x] Inspected the outlet seam at 3x and 12 day/night captures including all three bridge approaches. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/crossings-review.png, crossings/ and crossings-*.log.
- [ ] Continue the wider road border, building fence, shoreline and vegetation audit outside the valley.

### Lake park residential frontages | cca2db31
- [x] Connected both rows of homes to garden walks, registered four public seats and added rear fences, trees, hedges and flower beds. Verified routing to the benches and the through sidewalks.
- [x] The first capture showed clipped crowns and lights in hedges. Resized the verge planting and excluded the hedge footprint from lamp placement. Inspected 12 final day/night captures in ~/Projects/Qubit-City-Review/map-audit/verges/hedgerows-review.png with originals in hedgerows/ and hedgerows-*.log alongside.
- [x] Final typecheck, production build and 236 tests across 30 suites passed. Mainland, sidewalk and geography checks passed on the new routes before the final tree and light adjustments (53,588 walking cells, 39 paths, 49 sites and 117 footprints).
- [ ] Continue road borders, fence and vegetation clearance and shoreline checks beyond the lake neighborhood.

### Northern residential entrances | f1c9b2f1
- [x] Removed the duplicate entrance paint and stopped the private boards at the paving edge. Moved the upper hedges off the ridge trail. Planted all 18 valley back gardens on shared grass.
- [x] Inspected 16 day/night captures. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/porches-review.png and porches-comparison.png (previous row above current). Typecheck caught a missing test import, fixed before the final build. All 30 focused suites passed, including sidewalk approaches for 18 valley homes, 16 hillside homes and eight orchard cottages. Mainland, sidewalk and geography checks passed with 53,588 walking cells.
- [ ] Continue commercial and waterfront road borders, fence openings, shoreline and vegetation clearance outside these residential rows.

### South Beach market and parkway | 4fe4629a
- [x] Connected four timber market decks to all five public approaches. Moved stalls and their animation and lighting together. Planted low borders along the narrow parkway verge and fitted fenced groves between walks. Kept lamp posts out of the junctions.
- [x] Final typecheck, production build and 239 tests across 30 suites passed, including continuous aisle access, routes from all decks to the pier, lamp placement and canopy bounds. Mainland, sidewalk and geography checks passed on the new layout before final lamp placement (53,804 walking cells).
- [x] Inspected 16 day/night captures. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/promenade-review.png and promenade-comparison.png (previous left, current right). Original frames in promenade/ and logs alongside.
- [ ] Continue commercial street and harbor fence openings, road borders, vegetation and shore clearance beyond South Beach.

### Harbor entrance | 51696fdf
- [x] Separated the public walk from both freight lanes. Shifted cargo, fenced the customs entrance and connected the landing and office to the public decks. Kept the corridor open before routing to prevent a shortcut across the east loading lane.
- [x] 239 tests passed in 30 suites including both directions to customs and a footprint check limited to the exact public strip. Typecheck, production build, mainland, sidewalks and geography passed (53,767 walking cells).
- [x] Inspected 14 day/night captures. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/customs-review.png and customs-comparison.png (previous above, current below). Original frames in customs/ and logs alongside.
- [ ] Continue commercial street, fence, tree and shore clearance checks beyond the harbor.

### Financial district | 894d16aa
- [x] Planted the two through walks beside FX. Moved the bank route away from the projecting wall, fitted short railings and kept the birdbath flowers inside their beds.
- [x] 272 tests passed across 31 suites including wall clearance and both passages. Typecheck and production build passed. Mainland, sidewalk (2,352 pairs) and geography checks (53,735 walking cells) passed before the final rail-only change.
- [x] Inspected eight final day/night views in ~/Projects/Qubit-City-Review/map-audit/verges/finance-review.png. Before above and after below in finance-comparison.png. Logs beside finance/.
- [ ] Continue retail and entertainment street frontage, parking access and coast clearance beyond this block.

### Café corner and entertainment stops | 7fc59a85
- [x] Connected the restaurant corner directly to the café walk and reserved the tapered garden alongside the diagonal route. Kept the lamp visible. Set venue beds back from projected shelters and kept the cinema approach open.
- [x] Final typecheck, production build, mainland, sidewalks (2,352 pairs) and geography checks (53,719 walking cells) passed. 274 tests passed in 31 suites including diagonal access, garden exclusions and clearance against all four venue stop sprites.
- [x] Inspected 14 final day/night frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/retail-review.png and retail-comparison.png (before above, after below). Logs and originals alongside.
- [ ] Continue parking access and coast clearance east of the venues. No parking spaces added in this pass.

### East venue shoreline | 4e016bce
- [x] Merged two parking recesses into the road contour. Five parallel spaces, three static parked vehicles, two empty spaces. Added a zebra at the studio forecourt, planted return path and continuous sidewalk to the south bridge. Cleared encroaching trees and smoothed the coastal notch below the bridge.
- [x] 281 tests across 32 suites passed, including bay dimensions, walking access and vehicle exclusion. Typecheck, production build, mainland, sidewalk (2,352 pairs) and geography checks (53,841 walking cells) passed.
- [x] Inspected ten final day/night frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/venue-review.png and venue-comparison.png (before above, after below). Logs alongside.
- [ ] Continue shoreline and sidewalk checks across the bridge toward the cemetery and zoo. These five spaces have no animated parking maneuvers.

### Venue parking and sound bridges | 38450731
- [x] One compact drives from the club to the studio and returns via North Avenue. It reverses into two reserved bays, leaving the adjacent maneuver spaces clear. Added checks for pedestrian stops, avenue traffic and both parked positions.
- [x] Moved the southern deck posts past the sidewalk junction, paved the west landing and kept standalone lights off both bridges and the airport water crossing.
- [x] 318 tests passed across 33 suites, typecheck and production build passed. Fleet, mainland, sidewalk and geography checks passed during the pass before final landing and lamp adjustments. Inspected ten timed parking frames and twelve final day/night views including the cemetery and zoo. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/motion-review.png and motion-east.png. Original frames in motion/.
- [ ] Continue east waterfront, zoo entrance and garden path clearance. The parking loop has not been tested under every concurrent traffic and closure scenario.

### Memorial and zoo | 48c5cec9
- [x] Opened direct aisles through the east and west courts and down the chapel walk. Moved fence and flower rows clear of the crossing.
- [x] Connected the picnic terrace to the zoo gate, boardwalk and south sidewalk. Opened both deck landings and connected the fountain seat to the visitor network.
- [x] Passed 337 tests across 35 suites, typecheck, production build, mainland, sidewalk (2,352 pairs) and geography checks (53,993 walking cells). Inspected 18 day/night views and the comparison. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/cloister-review.png and cloister-comparison.png (before above, after below). Logs alongside.
- [ ] Continue the eastern waterfront clearance review beyond the zoo toward the pool and beach. Concurrent closures and traffic during parking remain unverified.

### Pool and resort waterfront | 29c2c603
- [x] Removed a duplicate cove spur and routed the promenade around the shuttle turn outside the beach footprint. Connected the park waiting seat and kept lamp bases off both timber approaches.
- [x] Drew the boardwalk after the joining mainland terrain. Inspected twelve final day/night frames in ~/Projects/Qubit-City-Review/map-audit/verges/eastBend-review.png. Compare the bottom two rows with eastBend-beforePlanks.png.
- [x] Final typecheck, production build and 339 tests in 35 suites passed. Fleet, mainland, sidewalks (2,352 pairs) and geography (53,996 cells) passed on the corrected routes before the last paint-order change. Logs alongside the images.
- [ ] Review the remaining south pier and tree clearance along the rail line. Simultaneous traffic and closures during parking still need coverage.

### South tram and parking closures | 78083e36, 5cb6a6ab, 29972a06
- [x] Reserved projected tree crowns against the seafront tram and deck. Moved piles clear of pier and trail entries and excluded projecting poles. Inspected twelve day/night frames in ~/Projects/Qubit-City-Review/map-audit/verges/southTram-review.png.
- [x] Parking joins the street closure transaction. Tested two simultaneous barriers with a crossing pedestrian and busy avenue, staged reopening, and return to the club. Parking cars wait for reopening on fixed routes.
- [x] 363 tests in 37 suites, typecheck, production build, fleet, mainland, sidewalks, geography and 18 single street closures passed. The closure check now includes both current park loop lanes. Logs alongside the screenshots.
- [ ] Verify live tram boarding and vehicle clearance at the beach stop during arrivals. The stills show the track without a carriage. Multi-closure parking coverage is limited to the venue circuit.

### Beach tram and parking | a14abb80, c63d1cbe, dda044a4
- [x] Corrected seat reservations across overlapping legs, westbound entry and exit offsets, platform markings and passenger occlusion behind the roof. Inspected approach, exit, boarding, occupancy and departure by day and night. Timed atlas journeys use the city renderer and reservation clock. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/tramCall-review.png and tramCall-beforeDepth.png.
- [x] Exercised eight concurrent barriers on the eight driven parking routes, checked clearance and released the fleet in two stages. Passed 381 tests in 39 suites, typecheck and production build. Logs alongside the captures.
- [ ] Verify the full interactive follow camera and passenger selection through the beach transfer. The atlas stages three journeys and does not exercise pointer input.

### Tram window selection | 67f08404, 3920be92
- [x] Pick idle agents in their occupied tram windows. Anchor riders to the carriage apertures and exclude windows behind portal jambs.
- [x] Chrome pointer clicks selected two adjacent riders separately. With follow-selected enabled, the camera retained the second selection during exit, waiting, reboarding and departure. The isolated Vite check stages two demo trips and advances the clock. Inspected seven browser screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/followTram-review.png. Original frames in followTram/ and logs alongside.
- [x] 382 tests passed in 39 suites, typecheck and production build passed.
- [ ] Check touch targeting on narrow screens and camera behavior at the tunnel transitions. Desktop browser coverage used the beach stop.

### 2026-12-29 · Coast, highlands and stadium spectators
- [x] Replaced decorative seating stripes with 40 sections of five rows of five numbered chairs. Shared curtain frames, separate gate and floodlights. Visitor walks to the gate and uses a seat projection there. Select the same chair to leave. Existing live match agents stay on the pitch.
- [x] Keep tree crowns clear of quay paving, estate shore, delta, eastern paths, waterfall and mountain faces. Rework scree, falling water, windblown snow, trail fork and bench approaches. Share one animated shoreline under the resort and volleyball court, with staggered decking and dune planting.
- [x] At 4f6885fc, typecheck, build, 393 tests in 42 suites, mainland, sidewalks and geography passed. Geography covered 39 paths, 54,021 walking cells, 49 sites and 117 footprints. All 1,000 seat centers round-trip. Browser fixture stages the visitor at the gate and two demo players. Real pointer clicks selected 1, 326, 750 and 1000 and released 1000. Retested after the editor button intercepted exit clicks.
- [x] Inspected desktop day and night views and live match frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/ under coastal/, spectator/, coastal-review.jpg and coastal-*.log. The atlas isolates terrain from live overlays.
- [x] Follow-up checks for touch selection, HQ walk and additional seams recorded below.

### 2026-12-29 · Stadium access and farm crossing
- [x] At 6df8786b, the Chrome fixture started at HQ (1512,800), processed the full 850-point visitor route at 250 ms simulation steps, reached (6592,-184) and selected seat 1. Two demo players joined for the viewing checks.
- [x] At 05766386, repeated gate checks at 1440×910 desktop and 390×844 Chrome touch emulation selected 1, 326, 750 and 1000 and released 1000. Touch controls measured at least 44 CSS pixels. Checked section wraparound. The team panel now reserves its actual width and the seat 326 score fits.
- [x] Inspected eight additional day/night terrain pairs and the yacht gate motion frame. Cleared the farm windbreak from the boardwalk span. Only the two farm captures changed across these 17 frames. Geography passed for 39 paths, 54,021 walking cells, 49 sites and 117 footprints. Typecheck, build, translations and 404 tests in 44 suites passed.
- [x] Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/arrival-checks.zip including arrival-comparison.jpg, arrival/, teamSeat/, phone/, nextSeams/, afterSeams/ and logs. Desktop route and phone gate tests are separate runs.
- [ ] Physical device coverage and exhaustive checks of remaining terrain joins and weather combinations remain open.

### 2026-12-29 · Eastern beach and pier
- [x] Shared shore sampling and pier reflections in 2a7b5efb. First review caught shallow water tint inland. Reordered sand and varied grass setbacks in 93bb2ed6.
- [x] Reviewed nine day/night pairs plus motion, rain, fog and snow at the pier and eastern bend. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/eastWash.zip. The left column in eastWash-compare.jpg uses earlier dune captures.
- [x] Mainland, sidewalk, geography and motion checks passed before the paint correction. Rebuilt, typechecked, recaptured and passed 405 tests in 44 suites after the correction.
- [ ] Remaining terrain joins outside these views and physical device checks still need review.

### 2026-12-29 · Mountain river crossings
- [x] Extended the animated channel through the saddle in af0a01d6. The continuity test and bend close-up exposed an abrupt tangent and a seam across the water. Fixed both in 168757ed.
- [x] Captured 23 frames each at e6e711d2 and 168757ed using the same atlas views. Inspected the bends, decks, lower lake, path fork and mountain toes. The glacier and two mountain toe daylight frames remained byte-identical. See ~/Projects/Qubit-City-Review/map-audit/verges/current.zip and current-compare.jpg (previous on left).
- [x] Typecheck, build, mainland, sidewalks, geography and 407 tests across 45 suites passed after correction.
- [ ] Physical devices, remaining terrain joins and full weather coverage of the updated river remain open.

### 2026-12-29 · Resort, cove, plaza paving and lake house
- [x] Retained the lakeside house with a copper roof and planted porch. Kept the snowy mountain lodge and wildlife. Aligned promenade paving with the square and split light reflections at stone joints.
- [x] Extended wet sand and foam around the resort, reclaimed the fishing jetty from the paving layer and added a sheltered water landing. Reviewed the market path twice to clear palm crowns and lamp heads from the walk and loungers.
- [x] 58 paired Chrome captures from 1a4ddfbf and 4ad50cf8, including day and night for 20 views, motion, rain, fog and snow at four views and two additional movement frames. See ~/Projects/Qubit-City-Review/map-audit/verges/strand.zip and strand-compare.jpg (previous on left).
- [x] Passed 431 tests across 47 suites, build, typecheck and 10,080 motion/weather compositions. Geography, mainland, sidewalks and translations passed before the final lamp and lounger clearance adjustment. Agent routes from resort and market to the fishing deck passed.
- [ ] Physical devices, unsampled island joins, and exhaustive weather and overlay combinations remain unverified.

### 2026-12-29 · Beach tram and boardwalk
- [x] Added segmented rails, lights and planting in b7d43ea7. The first captures exposed gravel caps at both approaches and a shadow across the pier. Corrected the paint order, shadow and lamp pass in c8d6146c.
- [x] Inspected the two landings, pier and rail corridor, including five stages of boarding by day and night. 36 frames per revision at 33003f60 and c8d6146c in ~/Projects/Qubit-City-Review/map-audit/verges/deckRun.zip. See deckRun-comparison.jpg with earlier captures at left.
- [x] Typecheck, build and 432 tests in 47 suites passed after correction. Sidewalk and fleet checks passed before the paint correction.
- [ ] Physical devices, unreviewed terrain joins and exhaustive overlay coverage remain open.

### 2026-12-29 · Marina access and dock reflections
- [x] Connected both landings directly to the resort trail, added stone thresholds and fenced gardens. Adjusted the first reflection pass to break up regular rows between slips.
- [x] Compared aa59a340 and 0dd935fd in Chrome. 32 captures per revision including ten day/night pairs and motion, rain, snow and fog in three locations. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/marinaRun.zip and marinaRun-comparison.jpg (before on left).
- [x] Typecheck, build, 433 tests across 47 suites including both direct routes passed. Mainland, fleet, sidewalk and geography checks passed before the final water-only adjustment.
- [ ] Physical devices, unsampled island joins and exhaustive combinations of weather and overlays remain unverified.

### 2026-12-29 · Fishing cove and South Beach
- [x] Continued shallow water and animated surf around the exposed bank using shared control points. First captures showed foam on rock tops. Smoothed the crest and moved the rock pass above the water.
- [x] Captured 40 Chrome frames each at a3629240 and 4c26a127. Reviewed the rocky point, crest, tree line and adjacent beaches under changing light and weather. See ~/Projects/Qubit-City-Review/map-audit/verges/bluffRun.zip and bluffRun-comparison.jpg, earlier at left.
- [x] Passed 434 tests across 47 suites, build, typecheck, mainland and geography. Fleet passed before the crest adjustment.
- [x] Both TypeScript projects passed. The corrected captures show clear crowns and a softer grass join. A faint texture boundary remains at the saddle. See ~/Projects/Qubit-City-Review/map-audit/verges/northPass.zip.
- [ ] Physical devices, unsampled shoreline joins and exhaustive animation and overlay combinations remain unverified.

### 2026-12-29 · Garden fork and marina trail
- [x] Removed repeated gravel passes, joined the caches on a straight segment, and rounded the bench turnout. Moved the lights and garden fences away from the diagonal after a clearance failure.
- [x] Captured 26 Chrome frames each at b2c7975a and 5abb0030. Reviewed bench and junction in motion, rain, fog, snow, day and night. River mouth day and night files matched byte for byte. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/gardenRun.zip and gardenRun-comparison.jpg.
- [x] Build, typecheck and 435 tests in 47 suites passed after correction. Geography, sidewalk and mainland checks passed before the final bench adjustment.
- [ ] Unsampled terrain joins, physical devices and exhaustive overlay combinations remain open.

### 2026-12-29 · Tidal garden lagoons
- [x] Replaced the overlapping glint passes with masked water highlights, reflected the five palm crowns and separated the two duck circuits. Checked the bench approaches and compared the flocks in motion, rain, fog, snow, day and night.
- [x] Captured 22 Chrome frames each at 8ffc3269 and 99b4dbf3. Earlier frames at left in ~/Projects/Qubit-City-Review/map-audit/verges/lagoonRun-comparison.jpg. Captures and logs in lagoonRun.zip alongside it.
- [x] Build, typecheck, geography, sidewalks, mainland and 436 tests across 47 suites passed. Sampled 360 phases per circuit for bank, planting and flock clearance.
- [ ] Physical devices, unsampled island joins and exhaustive animation and overlay combinations remain unverified.

### 2026-12-29 · Farm mills and market
- [x] Set crops back from the full rotor sweep and stall roofs. Integrated farm sash windows, timber doors, lanterns and independently turning sails. Adjusted the orchard row and centred the gravel approaches after the first captures.
- [x] Captured 28 Chrome frames per revision at 4d39d5ed and 6d3b1757. Reviewed both mills and the stalls across day, night, movement, rain, snow and fog. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/farmRun.zip and farmRun-comparison.jpg.
- [x] 437 tests across 47 suites, build and typecheck passed after correction. Mainland, geography and sidewalks passed before the final artwork adjustment.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Farm cycleway
- [x] Added a separate north–south riding strip alongside the farm walk. Both visitor routing and the ambient tour use it. The orchard junction remains a walking transfer. Added yield markings after the first capture.
- [x] Captured seven locations, plus movement and weather at two, at 3bd3268e and aeb334a3. Captured an additional ambient rider on the new lane. See ~/Projects/Qubit-City-Review/map-audit/verges/cycleRun.zip and cycleRun-comparison.jpg.
- [x] Build, typecheck and 438 tests in 47 suites passed after marking changes. Geography, sidewalk and mainland checks passed before the final paint change.
- [ ] Direct player input on physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Lighthouse and farm landings
- [x] Matched deck openings to the lagoon and market approaches, kept posts out of the junctions, protected the beacon steps from foam and added reflections below lagoon lamps. Extended the second walking column through to the bike transfer after a clearance failure. Tapered the gravel after capture.
- [x] 31 Chrome frames each at 167a646a and 64accda7. Compared the landings and lamp reflections by day and night, with motion and weather samples. See ~/Projects/Qubit-City-Review/map-audit/verges/jettyRun.zip and jettyRun-comparison.jpg.
- [x] 439 tests across 47 suites, build and typecheck passed after the taper. Geography, sidewalk and mainland passed after routing changes. Fleet passed before the extra walking cells.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Cargo wharf
- [x] Separated porter and cart runs, marked stops, added passenger rails and turned rescue rings, pennants and reflections toward water. Moved the middle pallet away from the rescue ring after close-up review.
- [x] Compared Chrome samples from 69dab364 and 59b77f2d. Seven views with 26 frames per version including three motion and weather locations. See ~/Projects/Qubit-City-Review/map-audit/verges/wharfRun.zip and wharfRun-comparison.jpg.
- [x] 440 tests in 47 suites, typecheck and build passed. Mainland, fleet, sidewalk and geography passed before the final pallet paint adjustment.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Marina transit walk
- [x] Connected the east pier to the first shelter pavement, reserved space for the lanterns and moved the seawall lights clear of the rescue rings after visual inspection.
- [x] Compared Chrome samples from 25f7d368 and c1432032 across five views. Captured 22 frames per version including motion and weather at three views. See ~/Projects/Qubit-City-Review/map-audit/verges/bayRun.zip and bayRun-comparison.jpg.
- [x] 442 tests in 47 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before the final lamp adjustment.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Waterfront market loop
- [x] Linked the produce row to both piers, aligned three timber connections with pedestrian routes and moved the east lanterns and rescue ring clear of the landing.
- [x] Compared Chrome views at 7233df8b and 03a796fc. Five locations, 26 frames per version including four motion and weather samples. See ~/Projects/Qubit-City-Review/map-audit/verges/produceLoop.zip and produceLoop-comparison.jpg.
- [x] 446 tests across 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed after route changes and before final ring and lantern placement.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Southern groves and villa approach
- [x] Sorted delta trees by their roots across planting passes. Reserved dry ground, paths, fences and lamp wells. Opened railings around the planters and moved east palms after visual review.
- [x] Compared Chrome samples from f89e9650 and 056fd290 across six locations. Captured 24 frames per version including three locations with motion and weather. See ~/Projects/Qubit-City-Review/map-audit/verges/groveRun.zip and groveRun-comparison.jpg.
- [x] 447 tests in 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before final planting and stone edging adjustments.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Tidal channel crossings
- [x] Cleared the upper turn of path lamps, fitted both landings with rails and waiting lines, anchored the moving shadows to the pivots and extended the open interval in both directions.
- [x] Compared Chrome samples at 53e8f832 and de9b7874. Six locations, 22 frames per version including both yacht passages and night rain. See ~/Projects/Qubit-City-Review/map-audit/verges/liftRun.zip and liftRun-comparison.jpg.
- [x] 448 tests in 48 suites, fleet, typecheck and production build passed. Geography, sidewalk and mainland passed before the final timing and lighting revisions.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Southern garden walks
- [x] Joined both gravel approaches to the stone sidewalk, protected delta tree crowns from the district layer and added hedges, fencing and paired lanterns. Extended the west paving clip after the first capture exposed a diagonal cut.
- [x] Compared Chrome samples at 413dfcaa and b9ee9919 across six locations. Captured 28 frames per version. See ~/Projects/Qubit-City-Review/map-audit/verges/botanicRun.zip and botanicRun-comparison.jpg.
- [x] 449 tests in 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before the final paving clip and lantern art changes.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Beach boardwalk edges
- [x] Fit both side rails to path crossings, remove dry landing ripples and separate the east palm from the bench and lamp.
- [x] Compared Chrome samples for 474d3537 and 47989ca3, six locations and 24 frames per version. See ~/Projects/Qubit-City-Review/map-audit/verges/railRun.zip and railRun-comparison.jpg.
- [x] 450 tests in 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before the final decorative palm and bench edits.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Eastern fishing cove
- [x] Anchor six lanterns to pier posts, keep surface effects off timber and add two animated shoals above submerged rocks.
- [x] Compared Chrome samples for b0804693 and e66deb34. Six views and 28 frames per version. See ~/Projects/Qubit-City-Review/map-audit/verges/coveRun.zip and coveRun-comparison.jpg.
- [x] 451 tests in 48 suites, geography, sidewalk, mainland, fleet, typecheck and production build passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Eastern dunes and observation pier
- [x] Move five lounger pairs inland, group dune grasses behind low fences and anchor nine pairs of lanterns and their reflections to the long pier. Moved the western bank after the shoreline check and screenshot exposed a clipped fence.
- [x] Compared Chrome samples for 443097c6 and 9ac19d48 across eight locations, 40 frames per version. See ~/Projects/Qubit-City-Review/map-audit/verges/dunesRun.zip and dunesRun-comparison.jpg.
- [x] 453 tests in 48 suites, geography, sidewalk, mainland, fleet, typecheck and production build passed after corrections.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Lake road crossings and verges
- [x] Close the triangular paving gap at the east crossing. Follow both bends with continuous hedges and staggered trees clear of the pavement and lamps.
- [x] Compared Chrome samples for 0371551b and cf23db1f. Seven locations, 26 frames per version. See ~/Projects/Qubit-City-Review/map-audit/verges/lakeRun.zip and lakeRun-comparison.jpg.
- [x] After the initial density failure and walking timeout, 16 focused tests and all 454 tests in 48 suites passed. Typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before the final tree spacing adjustment.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Lake cottage shortcuts
- [x] Connect both residential sidewalks to the outer path. Register two bench spurs, add paired lights, planting and fences, and square off narrow lawn tips.
- [x] Compared Chrome samples for f1871d24 and 8145f783da20. Seven views and 26 frames per version. Moved lower planters clear of diagonal paving after inspection. See ~/Projects/Qubit-City-Review/map-audit/verges/courtsRun.zip and courtsRun-comparison.jpg.
- [x] 455 tests across 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before the final decorative planter inset.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · North coast terrace and lake parking
- [x] Link a two-seat lookout to both sides of the sea walk. Refit the rock fringe, move lamps clear of the planters and both crossing approaches, and align three parking aisles with the moving fleet and curb cuts.
- [x] Compared Chrome samples for 29dd9ac6 and dcf863b8. Six views and 24 frames per version. See ~/Projects/Qubit-City-Review/map-audit/verges/terraceRun.zip and terraceRun-comparison.jpg.
- [x] 458 tests across 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet passed before the final lamp relocation.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Tennis park
- [x] Fit three fenced courts inside the public walks. Replace clipped trees with low planting, align nets and floodlights, connect the three gates and add two benches.
- [x] Compared Chrome samples for 02506ab8 and 1febf085. Six views and 24 frames per version. The overview shows all sidelines clear of paving and no cut-off crowns. See ~/Projects/Qubit-City-Review/map-audit/verges/tennisRun.zip and tennisRun-comparison.jpg.
- [x] 459 tests across 48 suites, typecheck and production build passed. Geography, sidewalk, mainland and fleet checks passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Tennis crossing garden
- [x] Connect the tennis crossing and diagonal lake walk through a fenced planting bed with two public benches and lamps. Preserve the direct path. Check both benches from both approaches.
- [x] Compared Chrome samples for 9cc15958 and cdc25276. Replaced miniature trees inside the loop with a hedge after inspection. Five views and 22 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/gateRun.zip and gateRun-comparison.jpg.
- [x] 460 tests across 48 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · East lake crossing and dune entrance
- [x] Connect the diagonal to the east crossing through a two-bench garden. Test both approaches for both gardens. Close the taper between curb and paving, bring sand to the landing and clip shallow water to the seaward side.
- [x] Moved the planter off the diagonal after inspection. Compared Chrome samples for 22ed5ac9 and 373c920b. Six views and 28 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/rimRun.zip and rimRun-comparison.jpg.
- [x] 461 tests across 48 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach pier lookout
- [x] Continue the jetty decking onto the lookout, connect side rails around the open entry, add piles, corner lights and water reflections. Route agents from the promenade to both seats using the shared deck coordinates.
- [x] Moved the shadow and reflection clear of the entrance rails after inspection. Compared Chrome samples for 262c0e2d and be6415c6. Six views and 32 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/pierRun.zip and pierRun-comparison.jpg.
- [x] 462 tests across 48 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach market
- [x] Share counter placement across the 12 scaled beach stalls, lighting, animation and local basket controls. Align boards through eight ramp openings. Move planters between tables.
- [x] Compared Chrome samples for ec1605d9 and 7c697609. Seven views and 26 frames per version, plus two basket screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/beachRun.zip and beachRun-comparison.jpg.
- [x] Atlas browser harness clicked 36 trays, checked keyboard reset and isolation from the harbor, and exercised the original harbor control. 463 tests across 48 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach volleyball
- [x] Correct the ball and scoreboard projection on all four beach courts. Anchor nets and scoreboards, project ball shadows from rally contacts and separate spectators, chairs and paving.
- [x] Compared Chrome samples for 165ca51d and ebcd4537. Six views, 30 frames per version including six rally instants in ~/Projects/Qubit-City-Review/map-audit/verges/volleyRun.zip and volleyRun-comparison.jpg.
- [x] 468 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach surf racks
- [x] Move 16 boards onto four racks and connect the two lit seating bays through openings between pier piles. After a failed clearance check, move both decks one pile interval inland and check distance to the curved tide line.
- [x] Compared Chrome samples for c1d5e72f and 1ed1a98f. Six views and 28 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/rackRun.zip and rackRun-comparison.jpg.
- [x] 469 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach dune fringe
- [x] Joined the cape tangent to the shared surf path. Planted both edges with a 22-unit minimum clearance from pool and surf samples after the first check caught a narrow setback.
- [x] Compared Chrome samples for aaa53859 and b2219587. Seven views and 34 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/fringeRun.zip and fringeRun-comparison.jpg.
- [x] 470 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach café seating
- [x] Route visitors to 24 individual seats at 12 tables. Keep paired reservations on benches. Plant 16 fenced hedges outside the ramp mouths and lamp clearances.
- [x] Compared 6d7d5786 and b3a6dfe6 in Chrome. Seven views, 26 frames per version and four live screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/cafeRun.zip and cafeRun-comparison.jpg.
- [x] Desktop click and emulated 390×844 touch both reached the selected chair at (10168, 2288) with zero offset. All 24 seats tested for routes and reservations. 473 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach spectator decks
- [x] Connect all four courts to the promenade with 8 paired benches. Move two approach lamps after a touch capture exposed a conflict.
- [x] Compared 562fc096 and b63cf004 in Chrome. Seven views, 40 frames per version and four live screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/standsRun.zip and standsRun-comparison.jpg.
- [x] Live desktop click and emulated touch reached the bench at (10192, 2440). Route and reservation checks cover all eight benches. 474 tests in 49 suites, typecheck and build passed. Geography, sidewalk, mainland and fleet passed before the lamp-only correction.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · South Beach lounger access
- [x] Connect 60 individual loungers to four promenade mats. Keep lamp bases and parasols clear of the approaches. Rebuild four rescue towers with moving pennants and night lights.
- [x] Compared 19268f8e and 98e4de3f in Chrome. Seven views, 38 frames per version and four live screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/sunRun.zip and sunRun-comparison.jpg.
- [x] Desktop click and emulated 390×844 touch reached the same lounger at (9984, 2568). All 60 tested for routes and reservations. 475 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Eastern beach bend
- [x] Connect ten more loungers via four mats and sand paths. Reroute the southern approach after a crown clearance failure and move three lamps away from entrances.
- [x] Compared 9f754a16 and 398aff03 in Chrome. Seven views, 38 frames per version and four live screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/bendRun.zip and bendRun-comparison.jpg.
- [x] Desktop click and emulated 390×844 touch reached (11616, 1672). Verified reservations and routes from both ends of the promenade for all ten loungers. 476 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Eastern headland
- [x] Share the cape outline between land and beach. Taper sand and foam at the crossing and keep dune plants clear of the pavement and palm shadows above high water.
- [x] Compared Chrome samples for bb648379 and 49a1e368. Nine views and 42 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/spurRun.zip and spurRun-comparison.jpg.
- [x] 477 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Stadium lake gardens
- [x] Reconnect both bench walks around planted courts. Keep fences and lanterns off the diagonal approaches. Rechecked the east fence after the first capture showed clipping.
- [x] Compared Chrome samples for 2928a0c3 and fa87ceb5. Eight views and 40 frames per version in ~/Projects/Qubit-City-Review/map-audit/verges/courtyard.zip and courtyard-comparison.jpg.
- [x] 478 tests across 49 suites, typecheck, production build, geography, sidewalk, mainland and fleet passed. Server bundle size warning persists.
- [ ] Physical devices, unsampled terrain joins and exhaustive overlay coverage remain unverified.

### 2026-12-29 · Residential lakefront
- [x] Add two timber decks, four public benches, map footprints and animated rail reflections. End stone paving at the central bridge.
- [x] At aa82ac0c all 79 tests in five focused suites passed, including routes from both banks and lamp clearances. Sidewalk check passed. At 8834bba0 rechecked type safety and Chrome views after the rail glow correction.
- [x] Six camera positions in ~/Projects/Qubit-City-Review/map-audit/verges/lakeDeck.zip and lakeDeck-comparison.jpg with the older courtsRun overview.
- [ ] Physical devices remain unverified. Lake bench checks follow below. Defer the full city matrix until the larger implementation pass is frozen.

### 2026-12-29 · Lake cottage paths and deck reservations
- [x] At 12c97ac3 all four lake benches passed desktop clicks and 390×844 Chrome touch emulation with exact arrival and held reservations in the running demo.
- [x] Set fences back from both diagonals and account for lamp height on each slope. Checked 7be43f78 in daytime and night captures. TypeScript and 80 tests in five focused suites passed.
- [x] Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/lakeHomesRun.zip and lakeHomesRun-comparison.jpg.
- [ ] Physical devices, unsampled terrain transitions and final city integration matrix remain open.

### 2026-12-29 · Lodge wildlife overlook
- [x] Connect both ridge forks to two reservable benches above the grazing area. Use shared cedar rails, stone footings and lanterns with the alpine lake terrace.
- [x] 53 focused tests in five suites passed at c847d0b9. Fixed off-camera lake culling of the meadow lights at a3ebb346 and rechecked TypeScript and Chrome close-ups including night.
- [x] ~/Projects/Qubit-City-Review/map-audit/verges/deerRun.zip and deerRun-comparison.jpg include the earlier afterSeams lodge view.
- [ ] Physical devices, unsampled terrain joins and full city integration remain unverified.

### 2026-12-29 · Ridge cottage gates and orchard
- [x] Preserve two navigation lanes per gate beneath one timber walk at each of six cottages. Add fence lighting and continuous turf. Protect orchard boundaries from downhill crowns.
- [x] At 0e889ca7 both meadow benches accepted desktop clicks and emulated 390×844 taps in Chrome demo, with held reservations and exact arrival from opposite forks.
- [x] At 0db95237 TypeScript and 55 focused tests in five suites passed. Inspected both orchard and cottage views after the crown correction. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/ridgeGateRun.zip and ridgeGateRun-comparison.jpg.
- [ ] Physical devices, unsampled joins and the full city integration matrix remain open.

### 2026-12-29 · Hillside trailheads
- [x] Connect both rear parking corners to the mountain circuit and open two usable deck benches. Direct east spur avoids a detour via the street. Add lanterns and crossing markings.
- [x] At eb4076ab both benches accepted desktop clicks and emulated 390×844 taps in Chrome demo, with held reservations and exact arrival from parking. 57 focused tests across five suites and TypeScript passed.
- [x] Inspected the two landing approaches, crossings and parking. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/hillLinkRun.zip and hillLinkRun-comparison.jpg. Earlier views from creek and pickups.
- [ ] Physical devices, unsampled joins and the full city integration matrix remain open.

### 2026-12-29 · Hillside fountain
- [x] Connect all four garden approaches around the basin, recess four reservable benches and separate trees from planters. Keep the 16 cottage porches on the residential layer.
- [x] Captured six Chrome views by day and night at fbcc0465 and 872675db. Inspected selected frames including the revised planters and gates. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/hillCourtRun.zip and hillCourtRun-comparison.jpg.
- [x] 58 tests across five suites, TypeScript and sidewalk audit passed.
- [ ] Physical devices, unsampled terrain joins and full city integration matrix remain open.

### 2026-12-29 · Creek and midway
- [x] Align the two bridge approaches, three stone landings and midway trail. Preserve passing lanes and keep gravel under seating. Animate highlights along both reaches and reserve space for reeds.
- [x] 49 tests across five suites and TypeScript passed. Sidewalk scan at 4d4e6b10. Refined seating at f1c5a084 after finding protruding gravel in Chrome.
- [x] Selected day, night, rain and motion frames inspected across the batch. Compare earlier creek captures with final renders in ~/Projects/Qubit-City-Review/map-audit/verges/creekJoin-comparison.jpg and creekJoin.zip.
- [ ] Remaining citywide terrain joins, physical devices and full integration matrix.

### 2026-12-29 · Orchard and valley lanes
- [x] Separate gravel paths from the stone grid and porch walks serving 26 homes. Keep five orchard benches off through routes and light their bays and two valley seats. Reserve Hillside approaches in forest placement.
- [x] 61 tests across five suites and TypeScript passed at b660cce6. Sidewalk scan at 74f6c930 before the canopy-only correction. Inspected selected Chrome renders including east descent after removing overlapping trees. Nine views, 26 frames in ~/Projects/Qubit-City-Review/map-audit/verges/valleyStone.zip. Earlier garden samples compared in valleyStone-comparison.jpg.
- [ ] Remaining terrain joins, physical devices and full city integration matrix.

### 2026-12-29 · Alpine crossings and lake circuit
- [x] Add side routes and illuminated rail ends to five spans. Place three seats off the trail and protect the planting around the lake inlet and outlet. Smooth the downstream bend and follow it with the animated current.
- [x] At 92ac046c all 66 focused tests across six suites passed, along with TypeScript and the sidewalk audit. Inspected selected day, night and rain frames. Captured 34 frames from 12 views in ~/Projects/Qubit-City-Review/map-audit/verges/alpineJoin.zip. Earlier lake captures and new bend details in alpineJoin-comparison.jpg.
- [ ] Live multi-agent passing on the new routes, remaining citywide terrain joins, physical devices and full integration matrix.

### 2026-12-29 · Bridge traffic and mountain vegetation
- [x] Generate lane preferences from the same seven deck footprints used for walking. Keep both directions and exact destinations available.
- [x] At 212b3a5e all 14 opposing resident trips arrived in the local Chrome mock with at least 16 world units between their feet. Inspected seven live midpoint frames. 73 tests across seven suites, sidewalk scan and TypeScript passed.
- [x] Replaced mountain flower boxes, clipped hedges and agaves with wildflowers and free-growing shrubs. Rechecked types and inspected the changed bank views at c161535b. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/bridgePass.zip with bridgePass-live.jpg and bridgePass-banks.jpg.
- [ ] Larger groups, physical devices, unsampled terrain joins and full city integration matrix.

### 2026-12-29 · Bridge groups
- [x] Reserve occupied directed steps at the approaches and leave room for a fast visitor. Include the north venue crossing in the crossing inventory.
- [x] 105 tests in ten suites, TypeScript, sidewalk audit and citation checks passed. Chrome mock groups of three from each end reached all 42 destinations and crossed all seven midpoints. Minimum sampled on-deck foot separation exceeded 16 world units. Inspected seven captures. Some rear sprites and labels are obscured in projection.
- [x] Six spans ran together. The final bridge needed a longer staging route in the harness, then passed separately. Logs, screenshots and measurements in ~/Projects/Qubit-City-Review/map-audit/verges/bridgeGroup.zip and bridgeGroup.jpg.
- [ ] Physical devices, unsampled terrain joins, dense label visibility and full integration matrix.

### 2026-12-29 · Bridge names at street zoom
- [x] Anchor resident names outside each lane. Preserve walker exclusions, viewport bounds and pin hit targets. No change to movement or interiors.
- [x] Compared seven Chrome mock frames against bridgeGroup. All six labels visible in each new capture. All 42 trips crossed and arrived with at least 16 world units of sampled separation on deck. Before on left, after on right in ~/Projects/Qubit-City-Review/map-audit/verges/bridgeLabels-comparison.jpg. Originals and logs in bridgeLabels.zip.
- [x] 118 tests in 11 suites. Corrected test literal widening and reran 13 caption tests and both TypeScript projects successfully.
- [ ] Rear sprites can still be partly hidden in projection. Physical devices, unsampled terrain joins and full city integration remain open.

### 2026-12-29 · Mountain inlet and airport approach
- [x] Continue four river materials around the mouth, place rushes on the banks, inset reflections and protect crowns from shore and trail edges. Extend the main gravel width through the fork and flare the stone threshold.
- [x] 61 tests in six suites and both TypeScript projects passed. Inspected 16 Chrome captures at eight locations after correcting the initial paving fade and reflection offsets. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/saddleBank.zip. Comparison top row uses the prior inlet and bottom row uses the initial paving capture.
- [ ] Other terrain joins, rear sprite occlusion, physical devices and full city integration remain open.

### 2026-12-29 · Marina seating
- [x] Move all six benches off the harbor paths, add side walks and return lanes, protect planted seating areas from canopy overlap. Keep low pots on the two narrow lookouts.
- [x] 27 tests across four suites and both TypeScript projects passed. Checked all six routes in both directions. Inspected 18 Chrome day/night views including corrected lookout planting. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/harborBays.zip. Last comparison row shows the first hedge placement and corrected pots.
- [ ] Live simultaneous occupancy of these bays, other terrain joins, rear sprite occlusion, physical devices and full city integration remain open.

### 2026-12-29 · Marina after dark
- [x] Add twelve recessed night lights outside the seating positions.
- [x] Six distinct demo agents started at the junctions, reserved and occupied all six benches simultaneously, released each reservation and walked at least 24 world units away. Inspected six night screenshots in ~/Projects/Qubit-City-Review/map-audit/verges/bayStay.zip. 27 tests across four suites, TypeScript and citations passed.
- [ ] Double occupancy on each bench, additional terrain joins, rear sprite occlusion, physical devices and full city integration remain open.

### 2026-12-29 · Marina pairs
- [x] Share width, picking and seating dimensions on six marina benches. Keep standard bench dimensions elsewhere.
- [x] 52 tests across five suites, including third reservation rejection. Both TypeScript projects and citations passed. First Chrome process exited 143 before departure records. Rerun logged all twelve demo agents seated simultaneously, 20 units between visible foot positions per pair. All twelve released their seats and moved at least 24 units away individually. Inspected six night captures in ~/Projects/Qubit-City-Review/map-audit/verges/bayPairs.zip.
- [ ] Continuous separation during walk-out and pointer selection still need direct measurement. Other terrain joins, rear sprite occlusion, physical devices and full city integration remain open.

### 2026-12-29 · Marina exit spacing and picking
- [x] Stagger paired departures by spur length with a four-second escape for blocked leaders. Ease the seat offset into the walk. Keep pointer feedback below faces and retain the keyboard focus outline.
- [x] Chrome demo selected 12/12 expected agent IDs by mouse before drawer dispatch. All 12 walked at least 48 units away. Initial switchback minimum 13.15, final minimum 18.97 world units across 904 rendered pair samples. Inspected six night screenshots. Logs and captures in ~/Projects/Qubit-City-Review/map-audit/verges/bayExit.zip.
- [x] 59 tests across six suites, both TypeScript projects and citation checks passed.
- [ ] Detail drawer interaction, physical devices, other terrain joins, rear sprite occlusion and full city integration remain open.

### 2026-12-29 · Marina visitor details and phone follow
- [x] Preserve the map on seat inspection with follow off. Track the selected seat and account for the narrow detail sheet outside the stadium.
- [x] Chrome demo with 12 staged visitors held in place for drawer testing. All six pairs opened the expected name and ID and closed without losing the map or changing zoom on desktop and emulated 390×844 touch. Desktop rerun allowed 1e-8 position tolerance after a 4.5e-13 rounding delta.
- [x] Desktop follow centered the right seat. Phone capture exposed a covered visitor, then the touch rerun after 5b98322e put the sprite target at y=210 above the panel at y=346. Compared screenshots from separate demo sessions at the same bench. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/bayDrawer.zip and bayDrawer-comparison.jpg.
- [x] 59 focused tests across six suites passed before the phone adjustment. Both TypeScript projects passed again after it.
- [ ] Physical devices, other terrain joins, rear sprite occlusion and full city integration remain open.

### 2026-12-29 · Stadium lake banks
- [x] Replace overlapping planting rows with one grid on both banks. Clear the complete crown, rim, shadow and bridge entries. Use shrubs where tree crowns cannot fit.
- [x] Separate landing contact shadows from bridge shadows on water. Clip the rail lamps’ animated reflections to the lake.
- [x] 41 tests across four suites and both TypeScript projects passed. Inspected 14 Chrome atlas frames covering both banks in daylight, night, rain, fog, snow and a second daytime instant plus two district views. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/bankCrown.zip.
- [ ] Other terrain joins, rear sprite occlusion, physical devices and full city integration remain open.

### 2026-12-29 · Mountain foreground and lookout clearance
- [x] Sort the entrance pines with the foreground forest. Protect the portal walls, lookout rails, lanterns and pier shadows using scaled bounds. Check both the crown and foot against the lower slope.
- [x] 58 tests across five suites and both TypeScript projects passed. Inspected 22 Chrome atlas frames at eight locations including the two gates, both lookouts, both meltwater crossings, cottage gates and mountain overview. Extra weather samples cover the deer lookout only. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/gateCrown.zip.
- [ ] Rear forest and summit saddle seam, other terrain joins, physical devices and full city integration remain open.

### 2026-12-29 · Mountain and airport forest seam
- [x] Use the painted terrain boundary and scaled sprite bounds to assign forest trees and secondary pines to one cache. Keep new stems clear of transferred trunks. Fade slope lighting and thin the windbreak beside the airport approach.
- [x] 68 tests across six suites and both TypeScript projects passed. Reviewed 28 Chrome atlas frames across eight locations including additional motion, rain, fog and snow samples at the upper and lower seam and airport verge. The initial straight shrub row was regrouped after screenshot review. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/saddleCrown.zip.
- [ ] Other terrain joins, rear sprite occlusion outside the sampled forest, physical devices and full city integration remain open.

### 2026-12-29 · Hillside trail and valley gardens
- [x] Use flush ends for three stone connections to gravel. Keep the existing paths and routing. Separate western planters from grove stems. Reserve projected wind and shadow bounds around homes, rides and raised beds.
- [x] Moved the campfire grove after its crown touched the shoulder in the first capture. Inspected 34 Chrome frames at nine locations with additional motion and weather at four. Compared the campfire, orchard and valley frontage in ~/Projects/Qubit-City-Review/map-audit/verges/orchardEdge.jpg. Logs and captures in orchardEdge.zip alongside it.
- [x] 73 tests in seven suites and both TypeScript projects passed.
- [ ] Other terrain joins, rear sprite occlusion outside the sampled views, physical devices and full city integration remain open.

### 2026-12-29 · Firefly cascade and creek decks
- [x] Cache both rock banks below the bridge rail and carry the channel through the paving. Fit the moving ribbons to the banks and stagger the spray. Reserve full tree silhouettes at the lower pool and constrain timber bridge shadows to water.
- [x] 58 tests across seven suites and both TypeScript projects passed. Inspected 36 Chrome atlas frames across eight locations after the paving correction. Additional fog, rain, snow and motion samples at five locations. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/creekFalls.zip and creekFalls.jpg.
- [ ] Live agent traversal at the falls, other terrain joins, unsampled rear sprite occlusion, physical devices and full city integration remain open.

### 2026-12-29 · Firefly upstream crossings
- [x] Anchor both timber wakes to the downstream edge on the creek spline. Fade the highlights as they move along the bend.
- [x] Live local Chrome traversal on the two pedestrian decks upstream of the road bridge. Six opposing residents per span, 12 arrivals, maximum lateral offset 8 simulation units, minimum separation over 16. The road deck over the cascade carries vehicles.
- [x] 59 focused tests and both TypeScript projects passed. Inspected 20 atlas frames and two live group captures. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/wake.zip and wake.jpg.
- [ ] Opposite rows briefly obscure each other on the horizontal deck. Remaining terrain joins, citywide occlusion and physical device checks are open.

### 2026-12-29 · Horizontal timber crossings
- [x] Separate opposing rows on the five horizontal crossings using sprite height and ground pitch. Ease back to the existing lane at both ends. Retain the grid, vertical spans and actor scale. Align planks, rails, light positions, wake origins and caption sides with deck orientation.
- [x] 125 tests across eight focused suites and both TypeScript projects passed. In a local Chrome mock session all 42 trips crossed and arrived across seven spans. Inspected seven group frames and 24 terrain frames, including weather on both creek orientations. Before on left, after on right in ~/Projects/Qubit-City-Review/map-audit/verges/decks.jpg. Captures and logs in decks.zip alongside it.
- [ ] The landing taper returns to closer spacing. Full animation coverage there, other terrain joins, citywide occlusion and physical device checks remain open.

### 2026-12-29 · Bridge landing transitions
- [x] Keep both rows separated to the last post on five horizontal decks. Use the same eight-unit taper for projected lanes and landing courses. Extend the creek vegetation exclusion to the ends. Preserve the walking grid.
- [x] 125 tests across eight focused suites and both TypeScript projects passed. The local Chrome group run logged 42 crossings and arrivals across seven decks. Inspected 21 live entry, passing and exit frames and 24 terrain captures. See ~/Projects/Qubit-City-Review/map-audit/verges/landings.jpg and landings.zip.
- [ ] Walkers still bunch visually on the single-file approaches at the fairground wheel. This pass sampled animation phases. Exhaustive phase coverage, other terrain joins, citywide vegetation occlusion and physical devices remain open.

### 2026-12-29 · Fairground riverbank
- [x] Move the through route outside the rotating cabins, carry the two pedestrian lanes to the paved junctions and increase following clearance on vertical bridge walks. Shift the creek and build a recessed opening under the sidewalk.
- [x] Moved the carousel bend inland after the initial clearance check failed. Final results were 159 passing tests across 11 suites and both TypeScript projects. All six local mock residents crossed and arrived. Inspected 32 atlas and three live frames. Earlier views on left in ~/Projects/Qubit-City-Review/map-audit/verges/fairFinal.jpg and evidence in fairFinal.zip.
- [ ] Other terrain joins, citywide vegetation clearance, dense crowds beyond this group and physical device coverage remain open.

### 2026-12-29 · Midway access and verge clearance
- [x] Separate the midway through walk from the sign, viewing seats and boarding queues. Move the obstructing seat above the swings while retaining its reservation slot. Fit gravel to the same bends as the path. Include off-centre crowns, shadows and rounded path ends in planting checks.
- [x] 191 tests in 14 focused suites and both TypeScript projects passed. Six simulated residents crossed and arrived over 313 frames. Inspected 74 atlas views and three live captures. Trimmed visible gravel caps and narrowed the queue-side landing after close inspection. Recaptured the midway and reran the 26 hill tests and client type check successfully. Earlier views at left in ~/Projects/Qubit-City-Review/map-audit/verges/parkBelt.jpg and captures with logs in parkBelt.zip.
- [ ] Remaining terrain seams and vegetation across the full island, denser crowds and physical device coverage remain unverified.

### 2026-12-29 · Central gardens and waterfront
- [x] Reserve overlapping designed gardens, tree wells and upland groves before placing wild growth. Check moving crowns and shadow footprints against road, rail and service corridors.
- [x] Follow the curved waterfront with stone paving and edging. Move three benches clear of the waterfront loop and connect both walking columns. Preserve reservation order.
- [x] 198 tests across 16 suites and both TypeScript projects passed before the waterfront correction. The final focused run passed 70 tests across five suites and the client type check. Eight local mock residents crossed the fairground bridge and arrived over 349 sampled frames with at most four on the deck. Inspected daytime, nighttime, weather and live captures. Pre-correction views on the left in ~/Projects/Qubit-City-Review/map-audit/verges/cityWells.jpg and 76 atlas frames plus live evidence in cityWells.zip.
- [ ] Other island seams, dense traffic on other bridges and physical devices still need review.

### 2026-12-29 · River crossings and planted approaches
- [x] Share the deck, post and landing dimensions with planting exclusions and water clipping. Use the downstream rail and the channel tangent to place the five highland wakes. Keep cast shadows aligned across both orientations.
- [x] 203 focused tests in 17 suites and both TypeScript projects passed. The dense local Chrome run completed 56 of 56 mock trips in 3,190 sampled frames across seven bridges. Peak concurrent walkers were eight on four spans and four on three. Reviewed 21 live shots plus atlas imagery in daylight, night, fog, rain and snow. Corrected an eastern river capture name collision with the beach pier and recaptured six views. See ~/Projects/Qubit-City-Review/map-audit/verges/deckFlow.jpg and deckFlow.zip.
- [ ] Physical devices, larger crowds and shoreline seams outside the sampled river crossings remain open.

### 2026-12-29 · Drawbridge approaches and coastal lighting

- [x] Join the lower bridge walk to the garden at a T, preserve bench access, taper both bridge approaches and follow both yachts' stern tracks through turns. Restrict beach glints and pier reflections to the waterline.
- [x] Keep lamps clear of the full lakeside hedge and canopy. The grouped run passed 375/376 tests and exposed one western bend conflict. After correction all 53 focused tests passed, including that case. TypeScript checks passed.
- [x] Inspect bridge passages, the bench spur, pier lighting and both lake bends. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/soundPass.zip (110 PNGs, comparison and logs). The additional lake capture process exited 143 after writing its 24 frames. Both bends were inspected by day and night.
- [ ] Verify remaining shoreline joins beyond these sampled views and device/weather/overlay combinations.

### 2026-12-29 · Eastern dunes and South Beach chart
- [x] Share the sand contour between terrain and wayfinder. Align the east turn with the southern strand, reserve dune approaches and lamps, and keep moving pier reflections and piling ripples on water.
- [x] 228 tests across 11 suites and both TypeScript projects passed. Preserved market selection after narrowing the beach target. Rechecked client types and dispatched eight Chrome chart clicks covering both lookout seats, all five parasols and the market. All selected South Beach. Three open-water probes were outside the sand and pier.
- [x] Reviewed the shoreline, path fork, deck, map and weather samples. Recaptured the eastern bend under duneJoin after a camera name collision. The 85 images include six separate capeJoin views of the western inlet. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/capePass.jpg and capePass.zip.
- [ ] Remaining citywide vegetation and paving overlaps outside these views and physical device coverage are unverified.

### 2026-12-29 · Marina approaches, lighthouse gardens and moorings
- [x] Reserve full crowns and shadows around the club, beacon, garden rails, seating and quay trails in both ground caches. Fit stone thresholds and a planted lighthouse garden outside the access lane.
- [x] Anchor sixteen lines to the four finger piers and eight moving boats. Align ripples to the attachment points and limit quay reflections to open water using both banks and the mainland contour.
- [x] 231 tests across 14 suites and both TypeScript projects passed. Chrome captured 64 frames. Inspected entrances, shore joins, moorings, overview and weather samples. Earlier club and lighthouse views on the left in ~/Projects/Qubit-City-Review/map-audit/verges/quayPass.jpg. Frames and logs in quayPass.zip.
- [ ] Remaining island-wide clearance, physical devices and full crowd coverage outside these samples remain unverified.

### 2026-12-29 · Tidal gardens, farm paths and lagoon seating
- [x] Move three seats off through paths and one clear of the orchard hedge. Keep all eight reservation indices and two access columns per bay. Reserve the paving, guide lamps and planted borders together.
- [x] Join gravel widths in one material pass with consistent grain across the yacht club boundary. Follow both swimming circuits with curved wakes.
- [x] 313 tests in 19 suites and both TypeScript projects passed. The first captures exposed the orchard hedge covering a lamp. After moving that bay, 39 checks in four focused suites and client types passed. Recaptured the orchard and inspected both lights and the approach. 98 frames and logs in ~/Projects/Qubit-City-Review/map-audit/verges/lagoonBays.zip. Earlier lagoon and garden seating on the left in lagoonBays.jpg.
- [ ] Unsampled island borders, live crowded seat turnover and physical devices remain unverified.

### 2026-12-29 · Western lighthouse and farm crossings
- [x] Support the existing bench with a railed platform, continue three walking columns to the lagoon fork and seat the pier on a tapered stone landing. Align ripples with submerged posts. Move produce rescue rings to the pool edge and separate the float line.
- [x] Show boardwalks and the platform on the chart. Exercise destination and framing requests for the lookout, lagoon crossing and farm gate in Chrome.
- [x] Both TypeScript projects passed. The first run passed 316/317 tests. The road sampler rejected the shoreline smooth cubic command, so the water clearance assertion now runs against the native canvas path. 97 focused tests and client types passed after correction. The fleet audit passed 11,520 fleet and 2,760 coastal frames. Inspected chart and crossing captures, including the corrected farm rail. 93 atlas frames and logs in ~/Projects/Qubit-City-Review/map-audit/verges/westPass.zip. Earlier frames on the left in westPass.jpg.
- [ ] Physical devices, full camera transitions in the running client and live opposing crowds on the crossing remain unverified.

### 2026-12-29 · Western crossings in the running client
- [x] Generate lanes and directional costs from the same crossing. Extend queue reservations and outward labels to the lagoon. All eight local demo walkers crossed and arrived with at least 16 world units of separation on the deck.
- [x] Fix the clipped beacon, missed farm click and lost keyboard focus after replacing a recent button. Verified chart clicks and exact camera restoration after wheel zoom for both destinations in Chrome at 1280×800. Inspected initial and restored frames.
- [x] 334 tests in 17 suites passed. Both TypeScript projects passed including the final camera changes. Screenshots, initial failures and corrected run in ~/Projects/Qubit-City-Review/map-audit/verges/lagoonFlow.zip.
- [ ] Crowded seat turnover, physical devices and remaining island borders still need verification.

### 2026-12-29 · Garden bench access and turnover
- [x] Align the eight garden thresholds with paired navigation cells and stagger departures onto the main paths. Show available sides on hover and keyboard focus while preserving station controls.
- [x] 335 tests across 17 suites and both TypeScript projects passed. In Chrome, staged 16 local demo agents, held the timers for screenshots and released all eight pairs together. All left with at least 16 world units between each pair during measured exits. The rebooking trial initially conflicted with automatic transit. The probe now cancels the two staged station walks before reversing seats at the first bay.
- [x] Inspected eight bay frames. Fixed the hover indicator appearing on the wrong side, checked its rendered position and inspected corrected open and full states. Logs and captures in ~/Projects/Qubit-City-Review/map-audit/verges/bayTurn.zip.
- [ ] Physical devices, keyboard indicator screenshots and unsampled island borders remain unverified.

### 2026-12-29 · Southern garden bank and keyboard bench focus
- [x] Share tangents between the ten exposed shore curves and sample by distance for rocks, shadows and moving crests. Checked trail shoulder clearance. Inspected nine day/night views and a second surge frame.
- [x] Stop touring on bench focus and frame the seat above the activity feed. Checked arrow navigation back to the vacant right side, the indicator position and full state after rebooking in the local 16-agent Chrome trial.
- [x] 336 tests across 17 suites, both TypeScript projects and the desktop trial passed. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/gardenShelf.zip.
- [ ] Physical devices and island borders outside the sampled views remain unverified.

### 2026-12-29 · Northern terrace and eastern cape
- [x] Continue moving crests and shallow water around the cape. Shape the promenade inside its existing walking corridor, retain all four junctions and reserve the rock gardens against surrounding paths and trees.
- [x] Initial checks caught a fractional sampling gap at the cape (358/360). Redistributed the remainder and corrected the visible sand stroke ending on grass. Final run passed 361 tests in 18 suites and both TypeScript projects.
- [x] Inspected 12 day/night pairs and three additional wave phases in Chrome. The initial cape and corrected captures are in ~/Projects/Qubit-City-Review/map-audit/verges/eastTide.zip.
- [ ] Physical devices and unreviewed northern airport and stadium shoreline segments remain outside this pass.

### 2026-12-29 · Airport shore and stadium inlet
- [x] Continue the shared bank, shallow shelves and moving foam from the airport saddle to the eastern cape. Preserve the existing cape wave phase and keep foliage clear of surf. Blend the hillside into the runway meadow before placing trees.
- [x] Connect the lookout to the passing lanes and fit the deck, lamps, reflections and approaches to its pedestrian span. Eight local mock residents crossed in both directions and reached the opposite paths (minimum separation 16 world units).
- [x] Focused checks passed 364 tests across 18 suites. Reviewed 12 day/night pairs, two alternate wave phases and three live crossing frames in Chrome. Initial captures exposed foam on treetops and a grass seam by the runway.
- [x] Both TypeScript projects passed. The corrected captures show clear crowns and a softer grass join. A faint texture boundary remains at the saddle. See ~/Projects/Qubit-City-Review/map-audit/verges/northPass.zip.
- [ ] Physical devices, unsampled shoreline joins and a whole-island visual review remain open.

### 2026-12-29 · Mountain coast and runway meadow
- [x] Replace the rectangular sand mask and hillside tint with a shared coastal stroke and world-aligned meadow. Trace the same bank for foam and crown clearance from the western slope through the airport.
- [x] Correct the western tip and the horizontal snow cutoff seen in the initial captures. Cover every snow row in the high ridge regression and require a single fully exposed sample at each bank join.
- [x] 369 tests passed in 20 focused suites. Client and server type checks passed after narrowing the snow painter's context type. Inspected 25 day/night view pairs and six additional wave phases. Initial and revised captures, comparison and logs are in ~/Projects/Qubit-City-Review/map-audit/verges/ridgeTide.zip.
- [ ] Review remaining western lowland shore and road transitions beyond the mountain toe. Whole-island and physical-device verification remain open.

### 2026-12-29 · Western lowlands and Hillside
- [x] Continue the shared shore from the quay to the mountain toe. Reserve the full moving canopy along the water, rail portal and west curb. Move the Firefly Woods shade onto the world-space meadow.
- [x] Fit full centre dashes around 19 crossings, five curves and the Hillside junctions. Keep both tunnel mouths aligned with the traffic path.
- [x] The first sidewalk scan found four one-exit grid cells. Added return aisles within the existing meadow and bluff decks. The repeat scan found zero one-exit or isolated cells in the northern rows.
- [x] Passed 413 tests across 22 suites after the deck fixes. Follow-up runs passed 174 tests for shading and 91 for shoreline curvature, including a new shelf-direction regression. Both TypeScript projects passed. Reviewed 27 day/night pairs and five additional wave phases in Chrome. Evidence and comparisons in ~/Projects/Qubit-City-Review/map-audit/verges/westTide.zip.
- [x] Continue along the southern quay and ferry approaches. See below.

### 2026-12-29 · Southern quay and ferry approaches
- [x] Shared both boarding lanes, light mounts and deck geometry with the walk grid. Added outer quay guards and water glints, paved the estate approach and moved planting clear of the route.
- [x] The first visual pass found a bench in the approach and buoys too close to the flags. Moved them, shifted the mainland berth to expose the gangway and matched the shore tangents at the eastern bend.
- [x] 471 tests passed in 26 focused suites and both TypeScript projects passed. Reviewed 15 day/night pairs and six docking frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/southPass.zip.
- [x] Follow the shore east from the estate bend through the garden inlet. See below.

### 2026-12-29 · Garden inlet and lift bridges
- [x] Both banks share curves with their rock beds and animated reflections. Reserve moving leaves and path shoulders before planting. Add pivot caps and pier glints.
- [x] Moved the channel buoy off the coastal yacht stern. The first relocation failed the turn clearance regression. The final placement clears both routes at 30 samples per second.
- [x] 473 tests passed across 26 suites. Both TypeScript projects passed. Chrome evidence includes 20 day and night pairs and 16 additional bridge, wake and wave phases in ~/Projects/Qubit-City-Review/map-audit/verges/inletPass.zip.
- [x] Continue east along the garden and marina connection. See below.

### 2026-12-29 · Garden walk and yacht club
- [x] Share the three coastal curves with the shoals and wave passes. Check the crown and shadow against the exposed bank while allowing trees across the inland turf seam.
- [x] Drop duplicate gravel passes at the marina approaches and reserve both planted borders before placing trees. Keep the existing walking grid and bench identities.
- [x] 474 tests passed in 26 suites, including the new coast and path separation regression. Both TypeScript projects passed. Reviewed 26 day/night pairs, six wave phases and 32 weather and motion captures in ~/Projects/Qubit-City-Review/map-audit/verges/clubPass.zip.
- [x] Continue around the eastern beacon, pier returns and beach approach. See below.

### 2026-12-30 · Lighthouse cape and beach returns
- [x] Join the lighthouse bank to the bluff. Follow the shared bank with rock beds and surf. Keep the tidal platform on the offshore tower and use a stone foundation at the land entrance.
- [x] Add low gardens and lighting, finish all four slip junctions and the two resort thresholds. Rounded both lookout routes after the first capture exposed sharp turns beside the benches.
- [x] 489 tests passed across 27 focused suites and both TypeScript projects passed. Reviewed Chrome day/night, motion, weather, wave and rotating lens captures. The archive contains 99 frames at ~/Projects/Qubit-City-Review/map-audit/verges/beaconPass.zip.
- [x] Continue along the resort promenade through the fishing pier and sand entrances. See below.

### 2026-12-30 · Resort promenade and fishing cove
- [x] Connect 56 resort and 24 cove places to the reservation system. Provide a dry approach at the foot of each row, gate the pier rails and add passing lanes on the deck.
- [x] Align the promenade and market thresholds, add pile ripples and keep the reflections inside the pool.
- [x] The original clearance check flagged seats inside the beach button. Fit those controls to their chairs above venue hover, check all pairs for overlap and protect the volleyball strip. Both TypeScript projects and 490 tests in 27 suites passed. Inspected 27 day/night pairs and 43 motion, weather and wave frames.
- [x] Chrome click and touch emulation reached exact coordinates for the west lounger, east dining chair and cove lounger. The first fixture put the player button over the target. Moved the start along the approach aisle and repeated with normal pointer checks. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/resortPass.zip.
- [x] Continue east along the market paths and court entrances. See below.

### 2026-12-30 · Beach market and spectator entrances
- [x] Open two aisles through each café deck. Align the planters with their tables, recess the ramp lights and connect the stone promenade to all four spectator decks.
- [x] Add passing space at all five market gates and individual rear approaches to both sides of each bench. Check all 16 exit-to-bench routes and 16 seating positions. Both TypeScript projects and 493 tests in 27 suites passed.
- [x] Separate the west and centre capture names. Inspected 24 day/night pairs, 28 motion and weather frames and six volleyball rally frames.
- [x] Chrome desktop clicks and emulated taps reached the selected left and right places at each court from the market. Retried after the initial concurrent capture timed out on the splash screen. Corrected the centre-only assertion after touch selected a right seat. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/marketFlow.zip.
- [x] Continue along the surf landing and lookout. See below.

### 2026-12-30 · Surf landing and lookout
- [x] Connect both inner mats to the board racks. Keep the mat edge four units off the cushions after the initial render exposed contact. Check both new links against the wave line, including their shoulders.
- [x] Route passing traffic along the timber pier and away from seated guests. Finish the side thresholds, front rails and lookout guide lights.
- [x] 495 tests passed across 27 suites. Both TypeScript projects passed. Inspected the approach bends, rack thresholds, lit lookout, pier reflections, weather samples and chart. The chart hit checks passed.
- [x] Chrome click and touch emulation reached opposite halves of all four benches. The visitor started on the two mat bends and on the pier. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/surfFlow.zip.
- [x] Review the eastern dune approach and parkway return. See below.

### 2026-12-30 · Eastern dunes and parkway return
- [x] Join all five parasol groups to the paved return and timber deck. Route to ten loungers and four independent bench positions. Separate hedges and fence ends from the walk.
- [x] Move two lights, join the northern turn and clear the fourth lounger after the first checks. 498 tests passed across 27 suites. Both TypeScript projects passed.
- [x] Inspect day and night views, motion, weather samples and the chart. Chrome clicks reached both left seats and emulated taps both right seats. Saved 121 captures and logs in ~/Projects/Qubit-City-Review/map-audit/verges/duneFlow.zip.
- [x] Continue north at the eastern headland crossing and lake promenade. See below.

### 2026-12-30 · Headland and lake promenade
- [x] Join the lookout to the stone walk in the curb pass. Move 17 path lights onto the verges, keep the tide clear, fit eight groves and two fenced beds, and mark campus crossing approaches.
- [x] Fix the visitor marker intercepting bench clicks. Add independent left and right route cells to the existing lake terrace after the left reservation landed at centre.
- [x] 519 tests passed across 29 suites. Both TypeScript projects passed after correcting a shadowed apron variable. Chrome selected all four left seats by click and four right seats by emulated touch from directly in front of the benches. Reviewed day, night, weather and seating views. 112 screenshots and logs in ~/Projects/Qubit-City-Review/map-audit/verges/capeFlow.zip.
- [x] Continue west along the tennis and stadium approaches. See below.

### 2026-12-30 · Tennis gates and stadium forecourt
- [x] Give the stadium its own recessed doors and sconces and keep the path lamps off the glass. Add two waiting bays and connect both southern zebras through four gardens to the marina walk.
- [x] Number all three courts. Raise the plaques clear of planters and draw the bench platforms after forecourt paving. Connect both halves of all six outdoor benches to the walking grid.
- [x] 536 tests across 30 suites, both TypeScript projects and client build passed. Inspected 24 day and night views and weather samples. Chrome clicks reached six left seats and emulated taps reached six right seats.
- [x] Built client with mock sessions reached 1–0 and followed the clicked player. Static hosting had no /api/city-team endpoint. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/sportFlow.zip (138 screenshots and logs).
- [x] Continue along the northern stadium parking entrances and airport pedestrian links. See below.

### Airport transfer walk and north ring
- [x] Join both stadium crossings via the four marked driveway mouths and a central passage to arrivals. Move signs onto the verge and restore the pickup loop curbs, lane arrows and hold lines.
- [x] Add four illuminated two-place waiting bays. Confirm routes from all three terminal crossings. Chrome clicked four left seats and emulated taps reached four right seats.
- [x] Inspect day and night views, weather and traffic samples. Correct the curb cap and paint exit lines above asphalt. All 538 tests in 30 suites and both TypeScript projects passed. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/northFlow.zip (68 screenshots and logs).
- [x] Review side parking aisle signs and pedestrian continuity at the west and east ring approaches. See below.

### Stadium side approaches
- [x] Join four car parks to the concourse with marked crossings, tactile paving and paired lanterns. Move the eastern rows four plan units east and align the car circuits with their bays.
- [x] Move signs out of driving aisles. Align aisle arrows and exit bars with the circulating vehicles. Keep pedestrians on the stone returns and lamps clear of the new paths.
- [x] 540 tests across 30 suites and both TypeScript projects passed. Checked crossing close-ups, day and night views, traffic and weather samples. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/sideFlow.zip and before/after in sideFlow.jpg.
- [x] Continue along the lakeside parking approaches and the return to the coastal promenade. See below.

### Lake bridge to coastal lookout
- [x] Connect the lake bridge directly to the terrace at a third marked crossing. Join all three car parks along the front sidewalk and return the west end to the rear walk. Place hold lines behind the driveway stripes.
- [x] Add an east seating garden with four reservable places. Check both benches in Chrome using desktop clicks and emulated taps. Inspect crossing, parking and seating views by day and night plus traffic and weather samples.
- [x] 543 focused tests passed across 30 suites including traffic yielding and the six cottage routes. Both TypeScript projects passed. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/lakeFlow.zip (96 screenshots and logs).
- [x] Follow the lake bridge south to the beach market crossings and check the pedestrian links to the boardwalk. See below.

### Beach market and park crossings
- [x] Continue three walkable lanes through all six crossings and the park walks. Align the road paint and lights, close gaps in the stone paving and give four existing market benches timber landings and independent seat approaches.
- [x] 545 tests across 30 suites and both TypeScript projects passed. Chrome clicks reached the four left seats and emulated taps reached the four right seats. Inspected crossings, occupied benches, night lighting and sample weather frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/parkCrossings.zip (74 screenshots and logs).
- [x] Check the outer beach market gates and the transitions to the west cove and eastern dune paths. See below.

### Outer beach market gates
- [x] Connect the cove mats to the stone diagonal, open a second path between the dune benches and add passing lanes, planting and lighting at the outer approaches. Check paths avoid occupied seats.
- [x] 546 tests across 30 suites and both TypeScript projects passed. Chrome clicks reached four cove loungers on rerun after an interrupted run. Emulated taps reached both dune benches. Inspected daytime joins, night lighting, occupied seats and sample weather frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outerGates.zip (76 screenshots and logs).
- [x] Follow the western waterfront to the fishing pier and check the paths along the shallow inlet. See below.

### Fishing pier and western cove
- [x] Link the two open gates to the western promenade and the market runner. Share mat centre lines with walking routes. Stop the pier rails at the landing, separate the cast shadows and follow the tide pool with animated foam.
- [x] 547 tests across 30 suites and both TypeScript projects passed. Chrome clicks reached two loungers and emulated taps reached their two partners from the pier. After the seating checks, adjusted palm and lamp placement and inspected fresh day and night views. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/fishPaths.zip (53 screenshots and logs).
- [x] Check the resort dining terrace, timber returns and swim access west of the fishing cove. See below.

### Resort dining and swim pier
- [x] Open a terrace gate onto the cove walk. Connect both rows with woven paths and give the timber returns and swim pier passing lanes. Add terrace lighting, beds and floating markers.
- [x] 548 tests across 30 suites and both TypeScript projects passed. The first browser runs timed out at startup. The next screenshots showed four loungers in the selection. Switched to the dining flag and verified four desktop clicks and four emulated taps across all eight chairs. Inspected both returns, the pier and terrace in day, night and sample weather frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/terrace.zip.
- [x] Check the six resort storefront approaches, promenade seating and western boardwalk connection to the tram. See below.

### Storefronts and the western tram walk
- [x] Connect 12 storefront benches and eight deck benches to the paired reservation system. Give each side a route from the promenade, widen the six approaches and carry the timber around the western return to the tram passing lane.
- [x] 549 tests across 30 suites and both TypeScript projects passed. Checked 40 seat routes and reservations, plus paths from the tram to all six doors. Chrome clicks reached ten benches and emulated taps reached the other ten. Inspected occupied seats, the boardwalk corner, platform and storefronts. Recaptured after aligning trim and moving a palm clear of the planter. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/frontWalk.zip (92 screenshots and logs).

### School sports and tennis
- [x] Follow the five resort passages north. Check 20 routes to the school, pool and school courts. Provide passing lanes at all four entrances and leave open gaps in the planted edges.
- [x] Expand three sports lots, fit the pitch to the block, separate the scoreboard from the floodlight and rebuild the lap lanes and outdoor basketball surface.
- [x] Run three independent tennis courts with three scheduled best-of-three matches each. Competitors are local simulations without office identities or manual controls.
- [x] 600 tests in 36 suites passed and both TypeScript projects passed. Inspected selected day, motion, rain and night views including scoreboard recaptures. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/campusRow.zip (48 captures, intermediate logs and final.log). School game captures use fixture players.
- [ ] Verify on physical devices and with live team visits. Exhaustive island-wide checks remain open.

### Automatic tennis
- [x] Continue service across sets, switch ends around the posts, play seven-point tiebreaks at 6–6 and finish at two set wins. Show sets, games and points. No manual input required.
- [x] 114 tests across eight focused suites and both TypeScript projects passed. Captured 18 frames and inspected serves, returns, bounces, changeovers, set transitions and the finish. After separating the players at the net and fixing contact timing, recaptured the same views. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/tennisLive.zip.
- [ ] Physical devices and live office sessions remain unverified.

### Automatic pool heats and staggered school fixtures
- [x] Run a two-length heat in the upper lanes during each 30-second pool visit. Keep the visiting swimmer selectable and the local pace swimmer outside the office roster. Keep the lifeguard within the lower lanes.
- [x] Offset local football kickoffs by 53 seconds to separate them from basketball breaks. Keep live visitor start times authoritative and use the resident roster for campus captures.
- [ ] Physical devices and live office session checks remain open.
- [x] 137 tests across 12 focused suites and both TypeScript projects passed. Inspected selected school court, heat, rescue, finish and night frames. Recaptured after correcting patrol bounds and sharp elbow joins. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/campusHeats.zip (31 images and logs).

### School saves and rebounds
- [x] Animate two local keepers at the school pitch and align parries with the ball. Give the basketball receiver possession in the air, clear the near rim and preserve the existing score schedule.
- [x] 139 tests passed across 12 focused suites and both TypeScript projects passed. Inspected both goals, a recovery, a missed basket, rebound, landing and score. Recaptured after separating glove and head positions and correcting near-board depth. See ~/Projects/Qubit-City-Review/map-audit/verges/courtPlay.zip.
- [ ] Physical devices and live office sessions remain unverified. The following scoring pass supersedes the scheduled outcomes.

### School shot resolution
- [x] Resolve attempts from the release formation and seeded aim. Use keeper reads and reach for football and the painted arc and rim clearance for basketball, including solo shooting. Synchronize score changes to contact across camera views.
- [ ] Physical devices and live office sessions remain unverified. Local tactics and possession changes still follow the existing game clock.
- [x] 142 tests in 12 suites and both TypeScript projects passed. Captured 21 frames and checked both keeper saves, goal, rebound and two- and three-point scores. Rechecked contact after correcting clock rounding. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/shotPhysics.zip.

### Automatic possession changes
- [x] Vary buildup time and tactics with restarts, recoveries and late deficits. Compare outlet positions and projected loose-ball travel after parries and misses. Retain the 144-second whistle, solo practice window and visit timing.
- [x] Passed 143 tests across 12 focused suites and both TypeScript projects. Checked handoffs for all players and the ball across 24 fixtures. Inspected selected rebounds, follow-ups, a save and a goal from 25 Chrome captures in ~/Projects/Qubit-City-Review/map-audit/verges/possessionFlow.zip.
- [ ] Physical devices and live office sessions remain unverified. The simulation uses seeded plays and simplified recovery distances.

### Automatic loose-ball contests
- [x] Drive school football deflections and basketball rebounds from a shared landing point, sprint estimates and reaction delays. Animate the chase, contact and recovery into the next play.
- [x] 144 tests in 12 focused suites and both TypeScript projects passed. Across 100 seeds per sport, 1,409 football and 1,656 basketball pickups had no early awards or pickup overlaps. Sampled the two contenders at 60 Hz from impact to play end. Inspected six chase, pickup and follow-up frames from 28 Chrome captures. Evidence and audit script in ~/Projects/Qubit-City-Review/map-audit/verges/looseBall.zip.
- [ ] Physical devices and live office sessions remain unverified. Only the two designated support players contest loose balls.

### Four-player recoveries
- [x] Allow either teammate to collect on either side. Track all four approaches and return possession through a visible outlet pass when the forward wins. Solo practice retains its existing rules.
- [x] Both TypeScript projects and 144 tests in 12 suites passed. In 100 seeds per sport, every slot won recoveries. No early pickups or pairwise overlap within the 16 by 22 simulation bounds at 60 Hz during 1,448 football and 1,655 basketball recoveries. Inspected Chrome frames for forward pickup, pass and restart in both games. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/fourWay.zip.
- [ ] Physical devices and live office sessions remain unverified.

### Defensive reads and turnovers
- [x] Anchor passes at release and the predicted catch point. Check defensive reach on through balls and bounce passes after kickoff. On interceptions, cancel the shot and keeper dive, transfer control and play through to the next attack.
- [x] Passed 145 tests across 12 focused suites and both TypeScript projects. Sampled 100 fixtures per sport at 60 Hz. Recorded 424 football and 332 basketball turnovers with no 16 by 22 pairwise overlaps from the defensive approach through possession end. Inspected six approach, steal and transition images from 40 Chrome frames in ~/Projects/Qubit-City-Review/map-audit/verges/passReads.zip.
- [ ] Physical devices and live office sessions remain unverified. Only the covering guard attempts interceptions on low deliveries.

### Outdoor activity, estate walks and stadium seating
- [x] Route spectators through the concourse before rendering the selected seat. Run automatic Harbor and Summit exhibitions between office visits. Share window frames across the stadium entrance. Keep exhibitions local.
- [x] Align the castle and chapel with promenade paving. Divert the shortcut through the enlarged keep to the north walk. Remove the ridge bench discs and reduce the campfire patch. Separate fair layers by ground contact and light the midway at night.
- [x] Use eight recruitable residents on bike and waterfront routes. Clear market swimmers, move eagle flights to the ridge and take two western vessels beyond the old clip. Add vehicle and facade lighting and reflections.
- [x] Both TypeScript projects and 268 tests in 20 suites passed, including 1,000 seat centres and gate approaches. Browser hull checks found no contacts in 11,520 fleet and 2,760 coastal samples. Inspected selected Chrome day, night, rain and motion frames. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor.jpg and outdoor.zip.
- [ ] Physical touch input, live office handoffs and exhaustive overlap coverage remain unverified. Inner basin routes remain local loops.

### Western ferry channel and spectator controls
- [x] Open a continuous channel from the inner basin to western waters. Carry the lighthouse walk and farm cycleway across two raised decks. Keep bridge supports outside the ferry lanes and draw hulls and wakes under the decks.
- [x] Both TypeScript projects and 149 tests in eight focused suites passed. Chrome checked 13,848 fleet and 2,760 coastal samples without groundings. Inspected approach, transit and night views. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/channel.zip and channel.jpg.
- [x] Chrome demo desktop and emulated touch selected seats 1, 326, 750 and 1000 and cleared the reservation. Staged at the stadium entrance with two demo players.
- [ ] Physical phones and live office sessions remain unverified. Only the through ferry uses the new channel. Other local boats retain local routes.

### Harbor departures and the walk from HQ
- [x] Give all eight harbor vessels sea access. Stagger the six through departures on a 216-second timetable. Separate the market tug from the jet ski, order channel markers and vessels by water contact, and reflect cabin and navigation lights.
- [x] Both TypeScript projects and 164 tests across nine focused suites passed. Compared projected hulls at 30 Hz for the full timetable against each other and the entire ski envelope. Chrome sampled 49,410 harbor and 2,760 coastal positions without groundings. Inspected crossings, market, basin and quay by day and night.
- [x] Accelerated desktop Chrome demo followed the pedestrian route from HQ (1488,800) to the stadium gate (6592,-184). Selected seats 1, 326, 750 and 1000 and exited. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/voyages.jpg and voyages.zip.
- [ ] Physical phones and live office sessions remain unverified. Marina display craft and the separate passenger shuttle are outside the eight-vessel harbor schedule.

### Marina departures and island boarding
- [x] Staggered eight southern departures to open water and back, and sixteen local trips inside the sheltered airport basins between launch passes. Adjusted the eastern bank, reverse wakes and docking lines. Retained passenger schedules and gangway endpoints on the curved shuttle trips.
- [x] 101 focused tests across eight suites and client/server type checks passed. Browser fleet check reported zero contacts across 68,079 sampled poses. Two demo passengers boarded and landed in each direction. Inspected day and night captures including the outer rescue turn. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/marina.jpg and marina.zip.
- [ ] Physical devices and live office sessions remain unverified.

### Stadium exhibition play
- [x] Vary automatic attacks and keeper movement on the city clock. Resolve goal, save, post and wide relative to the painted goal. Show possession and shot result on the scoreboard. Office-agent sessions retain their own match rules.
- [x] 29 stadium tests passed including 60 exhibition attacks, possession boundaries and score changes. Client and server type checks passed. Inspected Chrome day and night frames for goal, post and save in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/matchplay.jpg.

### Stadium office matches and solo practice
- [x] Share exhibition attack, shot, save and score logic with solo and paired visits. Keep support runners and keepers local. Only the participating office strikers own agent identities and follow positions.
- [x] 30 stadium tests passed including 240 solo and paired shot cases, with both arrival orders. Client and server type checks passed. Desktop Chrome demo at the gate selected and released seats 1, 326, 750 and 1000, then selected both strikers by their field positions. Inspected both agent panels in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/office-match.jpg. No live office session used.

### Ridge seating, fires and memorial paths
- [x] Paint 16 bench bays in the approach stroke and remove the separate stone pads and midway cutouts. Reuse the valley paving. Render both outdoor fires in one pass per fire. Keep the public promenade visible through both memorial axes, anchor lamps to the verge and clip ripples to the pool.
- [x] 108 tests across eight focused suites and both TypeScript projects passed. The added test checks all 16 bench anchors against reservations and trail endpoints. Reviewed Chrome day, night and rain samples. Comparison and 24 captures with logs in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/estate.jpg and estate.zip. No live office session or physical device check.

### Following outdoor residents
- [x] Add the eight recruitable outdoor residents to the map search and Follow control. Keep them out of the office roster and outing commands. Use the seated and walking rider anchors for pins. Preserve the bike clock through pause and leave room for the open city profile while following.
- [x] 80 tests across six suites and client/server type checks passed. Desktop Chrome demo searched and followed all eight residents. Verified exposed click targets and profile names for Ayla, Tess and Bruno after the initial run found the profile blocking Tess. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/crew.jpg and crew.zip. Hiring and physical phones were not exercised in this check.

### Residential and parked vehicle lighting
- [x] Use the residential sprite threshold for the mirror crop and constrain reflection length to the approach. Derive doorway spill from solar elevation. Draw stationary parking rows with the traffic renderer while reserving the active bays.
- [x] Seven focused suites passed 112 tests. After removing a duplicate test import, parkingPlan passed 23 tests and client/server type checks passed. Captured 54 frames across six views. Inspected selected morning and afternoon shadow pairs, rain, night and mixed traffic frames. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/sunlight.jpg and sunlight.zip.

### Waterfront and campus lighting
- Replaced fixed ground shading at three commercial wings, three campus fronts, six beach shops and three marina buildings. Sample only above the sill and clip the marina pass to each deck. Allocate the mirror on first visible use.
- 170 tests passed across eight focused suites. Both TypeScript checks passed. Captured 81 frames and inspected selected views of all nine locations. Local comparisons and PNG archive under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/frontlight.{jpg,zip}.

### Reading court and café paving
- Removed individual floor patches under shelves, pots and café seating. Kept the central approach between the flower beds. Included the reading court in the paving union after the first capture exposed internal curb lines.
- 68 focused checks passed before the final curb adjustment. Both TypeScript projects passed after the adjustment. Compared rendered shelf outlines before and after the union and reviewed both café squares. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/courtyard.jpg.

### Market depth and small outdoor structures
- Unified the 12 quay stalls, 12 beach counters and four farm stalls on depth-sorted layers. The shell, moving valance and pendants now use the same local transform. Project their alpha masks and those of the kiosks, rail shelters, garden pavilions and public square elevations onto the ground. Reflections sample the art above the sill in rain.
- Replaced the disconnected pocket park paving, quay decking and individual reading pads with shared sidewalk stone. Inspected selected frames from all 12 atlas views, then recaptured the quay and clock terrace after correcting the remaining floor seams. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/shelters.jpg and shelters.zip.
- 204 tests across ten focused suites passed before the final paving adjustment. Both TypeScript projects passed after it. Atlas captures cover the street artwork, not live pedestrian crossings or tray input.

### Market controls and pedestrian depth
- Shared the 28 counter anchors between the renderer and map controls, including four farm stalls. Moved baskets into the stand, reserved pointer hits for trays and added keyboard framing and selection reset. Followed walkers use the stall silhouette.
- 204 focused tests and client/server type checks passed. In Chrome demo, scripts/check-city-markets.cjs exercised mouse, simulated touch and reset on one counter per market at 1.5× and 2.09×, keyboard activation and four live walking routes. A separate depth fixture placed the visitor directly behind and in front of one quay stall. Inspected both poses, all four walks and all three basket captures. Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/marketwalk.{jpg,zip}.

### Café terraces and followed walker visibility
- Moved 17 courtyard settings and two patio tables from the ground texture to street layers. The campus seats, flower beds and path lamps now leave both approaches clear. Added projected masks for upright homes, passages, campus buildings and ground-pitched street structures. The bell uses its current swing when tracing the followed visitor.
- 206 focused tests passed across ten suites. Both TypeScript projects passed. The first Chrome run showed lamps against chairs and a missing trace on the moving bell. Rechecked the terrace by day and night and the bell from both sides after corrections.
- Reproduce the eight controlled pairs and the live eastbound crossing with scripts/check-city-markets.cjs --courts. The poses test visual depth independently of route planning. Local captures under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/courtdepth.

### Outdoor seating and reading gardens
- Removed five oversized painted copies of usable benches on the marina island and quay. Standard and wide benches retain their original reservation geometry and vector paint at street zoom. Shared furniture silhouettes drive contact shadows, rain reflections and visibility of the followed walker.
- Moved selected campus, theatre, public garden and waterfront furniture, plantings and reading lights out of the pavement. The first captures showed the shelf canopy across the books and the café trees in front of seating. Moved the canopy up and set the trees farther inside the planted bays.
- 221 tests passed in 13 focused suites before the final artwork alignment. Chrome demo verification with scripts/check-city-markets.cjs --gardens covers controlled front and rear poses, the live reading walk and three seat buttons. Atlas views use scripts/capture-city-atlas.cjs. Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/gardendepth.
- After alignment both TypeScript projects passed. The Chrome demo visitor finished at (3408,604) and took seats 111, 101 and 100 at their exact anchors. Inspected both sides of all four fixtures, the three seated poses and the day and night views of the campus gardens.

### Fairground and residential pedestrian depth
- Split the carousel, ring toss and two transfer directions into separate layers. Sample each attraction's current silhouette only where it intersects the followed walker. Move the seven fair flower boxes into street depth. Keep the two transfer lines six plan units either side of the main path between boarding areas.
- Separated cottage fences, terrace gates, benches and planters from ground paint. Use the same wind shear and trunk pivot for planted street sprites and the followed walker mask. The sun and rain pass uses the resting foliage silhouette.
- The initial 15 focused suites passed 255 tests. The live fair walk then exposed a shared lane. After separating the two directions, 46 checks in the three affected suites passed, including 1,440 samples of the 48-second circuit. Both TypeScript projects passed. The spacing check excludes boarding ends.
- Final Chrome demo run of scripts/check-city-markets.cjs --fair reached all three walking destinations and seated the visitor at bench 16. Reviewed seven pose pairs, three walks, the seat and selected day, night and rain frames. Nearby characters still overlap in screen space near the swings. Local captures under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/fairdepth.

### Fair promenade and boarding deck
- Six units of separation left riders inside a passing visitor's projected silhouette. Moved the public route to y=-16, with transfer traffic on the timber deck at y=-38 and a rear return route. Kept the gate connections and moved flowers and lighting out of the street sightline.
- Sampled 1,440 instants across a 48-second ride cycle for clearance on the public stretch. Checked routing in both directions and lamp placement. The final three focused suites passed 61 checks and both TypeScript projects passed.
- Chrome ran scripts/check-city-markets.cjs --fair through all three walks and bench 16. Compared the old overlap against the new swing crossing and inspected day and night views from scripts/capture-city-atlas.cjs. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/boardwalk.zip and adjacent boardwalk.jpg and crossing.jpg. Boarding gates were not exhaustively checked for crowding.

### Stadium, chapel and fair exterior batch
- Matched the curved roofs to the track centres, aligned the straight canopy with its twenty bays and added the press gallery, flags and seating chevrons. Retained all 1,000 seat anchors. Added paired castle bays and chapel belfries with independent canvas headroom. Removed the hedge touching the roof.
- Moved swing loading back from the promenade, with different approaches for arrivals and departures. Reused the moving seat pose for a 48-second clearance check. Repositioned the benches and added a striped pavilion, rotating wheel trusses and an arched marquee. No interior changes.
- Nine focused suites passed 197 checks, including seat and route coverage. Both TypeScript projects and the production client build passed. Chrome ran scripts/check-city-markets.cjs --fair through three walks and bench 16 before the last viewing bench adjustment. Reviewed day, night and transfer images from scripts/capture-city-atlas.cjs after adjustment.
- Local port 4747 was serving main-dEEwi-f9.js from Dec 29. Staged the client at a554a030, copied assets before switching index.html and verified the served index and all 85 bundle files byte for byte. Chrome demo loaded main-Drg1VpQy.js without page errors. Existing voicebridge server left running. Captures and previous client under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/districts with adjacent districts-day.jpg and districts-night.jpg comparisons. This is local client evidence only.

### Stadium scoreboard and shot alignment
- Moved the match display off the running lanes into five central press bays on each side of the centre line. Kept event text inside the clock slot. Added cross-cut turf and stand shading. Shared the 7.32 m goal opening between the match and renderer and added inward rebounds on post contact.
- Nine focused suites passed 214 tests, including both goal directions and all 1,000 seat centres. Both TypeScript projects passed. After moving the inner flags clear of the north lamps, rebuilt the client and inspected new day and night frames from scripts/capture-city-atlas.cjs. Local comparison in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/pressbox.jpg. The index and 85 bundle files served at port 4747 matched the staged client for 2840045e.

### Track workouts and waterfront
- Four local runners use the city character renderer, with separate lanes and continuous pacing. Lane marks follow measured 400 m paths. These are ambient athletes without office identities. The football roster and selectable seats are unchanged.
- Shared the projected waterline between the main fleet and south harbor. Added launch hardtops, timber decks, individual hull colours and moving club lights. Wakes follow recent club positions through turns.
- Eight focused suites passed 167 checks, including all stagger distances, repeated laps and fleet clearances. Both TypeScript projects and the production client build passed. Inspected selected stadium and marina views, including boat turns and nighttime lighting from scripts/capture-city-atlas.cjs. Local comparison in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/trackwater.jpg. Verified the served index and all 85 bundle files at port 4747 against the staged client for 7cba214d.

### Stadium runner profiles and follow
- Linked Liora, Nils, Petra and Dax to the local resident roster. Search, follow, click targets and rendering use the same track positions even when the stadium starts outside the viewport. The follow caption reports lane, lap and speed.
- Eight focused suites passed 133 checks, including lap crossings and removal during replay or after hiring. Both TypeScript projects, locale checks and client and server builds passed. Chrome demo via scripts/check-city-outdoor.cjs verified search and follow for 12 outdoor residents and profile clicks for all four runners. See ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/runners.jpg.
- The local client served the staged index and all 85 bundle files byte for byte. Browser checks used mocked data with API requests blocked. No live hire or service restart was performed.

### Stadium supporters
- Home and away groups use the same seat positions and facing directions as the visitor. Groups react in sequence after goals and saves, with a clear area around the chosen seat. They are ambient characters and do not hold reservations or office identities.
- The stadium and resident suites passed 52 tests including visitor clearance across all 1,000 seats. Client TypeScript and production build passed. Inspected selected day and night renders from scripts/capture-city-atlas.cjs at the bowl and both stands. See ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/crowd.jpg. Verified the staged index and all 85 assets against port 4747.

### Stadium exhibition formations
- Two 4-3-3 sides play during exhibitions and paired games. Supporting players are simulated, leaving the two office striker slots intact. Solo drills retain two wide outlets and an opposing keeper. Short passes and crosses now arrive at the visible receiver.
- Both focused suites passed 54 tests. Sampled one hour of exhibition positions at 50 ms intervals with no pair of foot anchors closer than 20 world units. Client TypeScript and production build passed. Inspected selected day and night frames from scripts/capture-city-atlas.cjs. Local before/after and play comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/teams.jpg. The served index and all 85 assets matched the staging build on port 4747.

### Stadium football profiles
- Appended two local resident elevens after the track roster. Offscreen lookup, profile clicks, follow captions and kit rendering use the same positions and identities. Office players keep their striker roles. Replaced residents warm up behind the goals. Hired residents leave the local cast and anonymous players fill their slots.
- Four suites passed 70 tests including substitution, replay, recruitment and offscreen anchors. Client and server type checks and builds passed, along with 4,960 strings per locale. Port 4747 served the staged index and all 85 assets. No live hiring or server restart.
- Chrome demo checks in scripts/check-city-outdoor.cjs exercised search, follow and profile clicks across 22 players in resumed runs, with API requests blocked. Local comparison in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/squads.jpg.

### Stadium substitutions and kickoff
- Player paths now start at the current position when the roster changes, even mid-transfer. Net clearance uses the painted goal geometry. Sprite rendering and follow anchors share positions. A countdown precedes the exhibition restart after the last office player leaves.
- Two focused suites passed 59 tests including four transfers sampled at 60 Hz, interrupted arrivals and offscreen anchors. Client type check and production build passed. Inspected selected mock day and night frames from scripts/capture-city-atlas.cjs in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/switches.jpg. Verified the served index and all 85 assets on port 4747. No live agent reassignment.

### Stadium floodlights and concourse
- Reduced the night tint inside the oval and on the display. Moved floodlight pools below the players and derived their shadows from the four mast positions. Added glazed lobby and press lighting, aisle markers and recessed walkway lights clear of the scoreboard.
- Client type check, production build and 92 focused tests across five suites passed. Inspected selected night views from scripts/capture-city-atlas.cjs. Local comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/floodlit.jpg with earlier and current midfield shots on the lower row. The local index and 85 assets at port 4747 matched the staged build.

### Outdoor court and swim lighting
- Shared stadium player shadows with tennis, basketball and football. Lit six playing surfaces and seven score or timing displays separately. Anchored tennis panels above the court edge and moved pool lighting beneath swimmers and lane ropes.
- Eleven focused suites passed 135 tests. Client type check and production build passed. Inspected selected mock views from scripts/capture-city-atlas.cjs and compared earlier night captures (left) with new ones (right) in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/courtLights.jpg. The served index and all 85 assets on port 4747 matched the staged build.

### Fairground lighting and visitor depth
- Removed the second blanket bulb pass. The carousel, swings, ring toss, marquee and wheel now draw their fixtures locally. Moving cabin cutouts keep the grass between spokes dark. A separate ground layer keeps the boarding lights beneath visitors.
- Six focused suites passed 60 tests. Type check and production client build passed. Inspected selected day transfers, rain and night captures from scripts/capture-city-atlas.cjs. Earlier night view above current in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/fairGlow.jpg. Served index and all 85 assets on port 4747 matched the build.
- The animation check initially sampled the old cable car location. Anchored the sample to liftBase and reran scripts/check-city-animation-frames.cjs. All 33 views changed over time and repeated without drift.

### Bay riders, pier fishing and yacht windows
- Moved the jet ski to continuous curved turns with a projected seat and two trailing foam ribbons. The pier resident casts, reels in and releases a fish. Kept existing resident IDs and marine schedules. Both yacht decks use single-pane glazing with projected end walls and reflections below the gangway.
- Seven focused suites passed 106 tests including fleet separation, rider tracking and the new motion checks. Type check and client build passed. Inspected selected mock day/night turns, market pools, tug passage, fishing and boarding in scripts/capture-city-atlas.cjs. Earlier captures left and new right in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/bayVisitors.jpg (different fishing phases). Day and night berth turns in berth.jpg alongside it. Local index and 85 assets on port 4747 matched the build.

### Bicycle direction and road lighting
- Shared the wheelbase, saddle and handlebar projection across local cyclists and the player. The pedestrian transfer keeps both feet on the pavement. Matched traffic shadows and beams to cached vehicle bearings and kept signals, passenger seats and wheel phase in wet reflections.
- Nine focused suites passed 102 tests. Client type check and production build passed. Inspected selected resident views from scripts/capture-city-atlas.cjs in all four riding directions and two walking orientations. Corrected the arm positions after the first capture. Day and rainy night pairs in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/riders.jpg. Local index and 85 assets on port 4747 matched the build. No live player route exercised.

### Player bicycle trips
- Saved bike mode with the remaining player itinerary. Each lane edge consumes its own travel time. The player pushes the bicycle on walking links, pedals by distance and carries the visitor marker at the saddle.
- Eight focused suites passed 104 tests. Client type check and production build passed. In an isolated desktop Chrome demo, scripts/check-city-bike-trip.cjs selected Farm from the directory at the north end of the lane, reloaded mid-ride, observed the walking link and remount, and verified the final position and cleared trip. Captures in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/playerBike.jpg. Local index and 85 assets on port 4747 matched the staged build.

### Live stadium seating plan
- Added a north-up miniature in the seat chooser. The active match supplies the player locations, ball, score and clock. Map tools, Shift-click and touch open the picker. Direct desktop clicks still select individual seats. Arrow keys move between seats and Page Up/Down change sections.
- Replaced nearest-section-centre picking after a boundary failure on the bends. All 1,000 seat positions resolve to their own sections. Reload restores only reservations ending at the public gate.
- 87 tests across six focused suites, client type check and production build passed. scripts/check-city-spectator.cjs exercised four seats, exit and reload at #326 in desktop and phone-emulated Chrome with staged mock spectators. Desktop also checked both strikers and keyboard navigation. After adjusting grid width, opened the locally served picker and clicked section 14 in Chrome. Index and 85 assets matched. See ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/stadiumMap/served.png and resumed.png.

### Castle and cemetery courtyards
- Replaced dry-land water glows with light at candles, glass and mosaic inlays. Sorted five courtyard features at their bases, outside the bench approaches. The sundial receives the city hour. Added moving koi, lily pads, and shaded embers at the two outdoor fire rings.
- Seven focused suites passed 87 tests. Type check and client build passed. Inspected nine day/night pairs from CITY_CAMPUS=west CITY_VIEWS=grounds,moonPool,starCourt,sunCourt,vigilCourt,roseCourt,firepit,woodsFire,lanternWalk node scripts/capture-city-atlas.cjs. Review sheet in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/estateArt.jpg. Local index and 85 assets matched the build.

### Estate fishing bay and market water
- Derived the fishing platform and resident location from the estate boardwalk. Kept the walkway open, put lamps opposite the rod and rescue rings, and added a splash on release. The first review exposed a competing lamp and fish crowding at the turns. Reused the pier lights and spaced both shoals by distance on rounded circuits.
- Ten focused suites passed 139 tests including projected fleet clearance through the 216-second tide, pool bounds, fish spacing and resident anchors. Type check and production build passed. Local index and 85 assets matched. Inspected selected day/night frames of the catch, both pools, jet ski, shuttle and shipping lanes. See ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/pierLife.jpg. First two rows compare prior and current captures. No change to sailing routes.

### Alpine channel and timber spans
- 790fd02a shares the cascade profile between water, banks and tree clearance. Summit snow uses the rock seed and crest. Four horizontal spans gained braced supports and three downstream wakes carry moving reflections.
- 108 tests passed across eight focused suites. Client type check and production build passed. Compared west atlas views in daylight and at night (12 locations). Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/summitComparison.jpg shows earlier daylight, new daylight and new night for eight locations. The atlas uses simulated sessions. The served index and all 85 assets on port 4747 matched the staged build.

### Mountain verges and trail junctions
- Shared the trail width groups between rendering and planting masks, bounded bend offsets and pinned branch endpoints after inspecting the high saddle. Kept navigation coordinates unchanged. Added 15 planting drifts with sprite and deck clearance.
- 115 focused tests passed in 11 suites, client types and production build passed. West atlas with simulated sessions captured 16 locations by day and night. Local sheets at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/mountainPaths.jpg and mountainNight.jpg. Checked the high fork, terrace, saddle, delta, lift and bridge approach again after the junction correction. Served index and assets on port 4747 matched the staged build.

### Farm, lagoon and marina seating
- Eight delta and six marina bench approaches now share gravel with their trails. The paired marker lights use the street glow pass after the night wash. Navigation and seat reservations are unchanged.
- 144 focused tests passed across 10 suites. Client types, atlas syntax and production build passed. Local comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/seatComparison.jpg (previous day, current day, current night) covers all 14 sites with simulated sessions. The served index and all 85 assets on port 4747 matched the staged build.

### Firefly Woods and fairground
- The outdoor forest excursion and its stone path now share gate, aisle and bench anchors. Fire layers sort at the front stones and share pulsing light. The fair return splits behind the central posts. Five benches have guide lights, and boarding decks share geometry with rain highlights. The projected wheel uses actual cabin positions.
- Client types and production build passed. 168 tests in 12 focused suites passed, including a 48 s fair circuit at 30 Hz, forest visit and sampled redirects. Captured 14 locations in simulated sessions. Reviewed day/night and selected motion and rain frames. Local comparison in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/fairComparison.jpg shows earlier day, new day and new night. Index and all 85 assets on port 4747 matched the staged output.

### Orchard and valley approaches
- Replaced seven paving stamps with connected stone paths. The orchard bend continues onto both gravel exits. The short fork by the fire meets the sidewalk flush. Both valley benches now have paved crossbars. Added wind-aware planting along the southern walk and varied the orchard groves. Seat reservations and simulation paths are unchanged.
- 243 focused tests passed across 15 suites. Client types and production build passed. Captured 14 locations in simulated sessions by day and night, inspected selected rain and snow frames, then recaptured the fork, bend and lane after correcting the fork cap. Local comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/orchComparison.jpg shows earlier day, current day and current night. Verified the index and 85 assets served on port 4747 against the build.

### Midway arrivals and cottage gates
- Fair links use the promenade junction instead of the wheel seat. Moved the bench in front of the ring toss one grid cell south, carried the deck across the queue and put the marker artwork above the timber. Both fence panels at each of eight cottages carry lanterns.
- 259 focused tests passed across 16 suites, including round trips between the arrival point, wheel bench and village. Client type check and production build passed. Captured 12 simulated locations by day and night and inspected the wet boarding deck. Local comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/deckComparison.jpg shows earlier day, current day and current night. Served index and all 85 assets on port 4747 matched the build.

### Creek crossings and Firefly cascade
- Both crossings share lamp and post positions. Eight lights per deck use the city night pass. Reflections follow downstream water outside the rail bounds. Three creek seats have marker lights and both birdwatching bays have flowering hedges. The cascade uses tapered ledges and foam offset by the river bend. Routes and seat coordinates are unchanged.
- 260 tests in 16 focused suites passed, including lamp alignment and reflection containment. Client type check and production build passed. Reviewed 13 simulated day and night views and the rainy creek bend. Earlier day, current day and current night are in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/creekComparison.jpg. Local index and 85 assets on port 4747 matched the staged output.

### Ferry landings, working quay and lighthouse lookout
- Both landing guides follow the gangway state. The hinged ramp uses continuous panels between the fixed pier and the moving deck. Recessed warnings on both freight dividers follow cart positions. Extended the lookout rail and added two lanterns and broken reflections. Sailing times, passenger routes and seat coordinates are unchanged.
- 275 tests passed across 18 focused suites. Client types and production build passed. Captured 16 simulated locations and inspected both docks on arrival, turn and departure after revising the ramp. Local comparison in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/quayComparison.jpg shows earlier day, current day and current night. Index and all 85 assets served on port 4747 matched the staged build.

### Marina and produce market crossing
- The shared boardwalk network now connects the marina directly to the market aisle. A planted divider replaces the narrow water slot. The two pool ledges carry four light fittings with night reflections.
- 297 focused tests across 22 suites passed after correcting the single-pier route assumption and rerunning both routing suites (41 tests). Checked both directions and excluded divider cells. TypeScript and the client production build passed. Local port 4747 matched the staged index and all 85 bundle files.
- Reviewed day and night atlas captures for 14 west waterfront views. Comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/marComparison.jpg shows earlier day, current day and current night. No whole-city release verification.

### East market and farm approach
- The east quay now meets both paved aisles. Timber starts at the bank. The farm ramp spans both walking columns, with hedges outside the edging and six light posts across the two entrances. The life ring faces the pool clear of the flag.
- 305 tests in 23 focused suites passed. After trim and ring adjustments, 90 tests in five affected suites, TypeScript and the client build passed. Local port 4747 matched the staged index and all 85 assets.
- Reviewed close-ups of the east pier and farm approach by day and night. Earlier day, current day and current night at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/farmComparison.jpg. Local evidence only.

### Farm market and mill orchards
- Linked the northern trail and mill walk to four grid-aligned stall positions. The deck faces a separate through path. Eleven fruit trees use the same crown and fruit artwork as the city orchards. Animated wing shadows stay on the mill walls. The planted cycle divider stops before the walking transfer.
- The initial 25 focused suites passed 339 tests. The new lamp spacing check caught two more crowded positions near the west mill. Removed the redundant lamps. Final five affected suites passed 68 tests, TypeScript and the client build passed. Local port 4747 matched the index and all 85 assets.
- Reviewed the west atlas by day and night. Comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/orchComparison.jpg shows earlier day, current day and current night. No release verdict.

### Lagoon crossings and villa approach
- Added two timber spans and three walking columns per crossing. The minimap shows one deck per span. Adjusted islets, reeds, hedges, lamps and gull flight to clear the paths. Added two reservable benches with paired entrances.
- Fixed the browser probe that missed the current sprite draw call. Local desktop demo with 20 visitors on ten benches passed seating, release, separation and reverse booking. Each pair kept at least 16 world pixels of separation during measured departure frames. This was a staged demo, not live office activity.
- 342 focused tests passed across 25 suites, including full-lap duck clearance and direct crossings in both directions. TypeScript and the client build passed. Port 4747 matched the staged index and all 85 assets.
- Earlier day, current day and night views at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/lagComparison.jpg and seated pairs at lagSeats.jpg in the same folder. No release verdict.

### Garden crossing and yacht club
- Connected the two garden paths around a planted court, with a south spur to the bank. Checked every new walking segment and the eastbound shortcut. Added framed glass reflections, planting and threshold lighting at the club.
- Reviewed day and night renders and moved the planters ahead of the veranda shadow. Earlier day, current day and night at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/gardComparison.jpg. Full frontage in gardNew/clubSteps-day.png alongside the comparison.
- 356 tests passed across 26 focused suites. Client type check and production build passed. Port 4747 served the staged index and all 85 assets byte for byte. No release verdict.

### Marina pier lighting and fleet depth
- Aligned the mooring lines with the rail posts and fitted 24 lanterns and eight rescue rings clear of the walking lanes. Reflections, lines and wakes draw before the eight depth-sorted vessels. Navigation lights follow the shared hull projection.
- Inspected close-ups by day, night, rain and alternate motion frames. Earlier night, current night and day at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/marComparison.jpg.
- 357 tests passed across 26 focused suites including a simulated departure cycle and fixture clearance. TypeScript and the client build passed. Port 4747 matched the staged index and all 85 assets. No release verdict.

### Lighthouse gardens and cape
- Linked the resort promenade and quay directly to the lighthouse through the garden gate. Added a shoreline loop, fourteen lanterns, three fruit beds and a low planted windbreak. Updated the lighthouse roof and moving lens.
- Adjusted the east junction after the pathfinder cut the corner. Checked routes in both directions through the garden, each loop segment against its centreline, lamp clearance and the sampled shoreline margin.
- Reviewed daytime and night renders. Earlier day, current day and night at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/capeComparison.jpg.
- 408 tests passed across 27 focused suites. TypeScript and the client build passed. Port 4747 matched the staged index and all 85 assets. No release verdict.

### South beach matches and market access
- Kept the four automated volleyball matches and scoreboards running after dark with separate clocks, net floodlights, court exposure and player shadows. Moved the two inner sunbed runners and adjusted the courtside spectator to clear the chairs. Match participants still use the existing simulated player sprites.
- Added café pendant lights, planted borders and eight side access points shared by rendering and walking. Checked both directions from the side streets to the outer chairs. Separated the outer lamps, planters and fence ends after reviewing the close-ups.
- Final checks passed with 418 tests across 29 focused suites, TypeScript and the client build. The local server on port 4747 matched the staged index and all 85 assets.
- Desktop atlas comparisons in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/ include strandComparison.jpg (previous night, current night, day) and cafeComparison.jpg (previous day, current day, night). No release verdict.

### South Beach doubles roster
- Supersedes the anonymous player limitation above. All four automatic doubles games now use named local residents, with distinct kits and one selectable spectator each. The same rally positions drive sprites and camera targets even when a court is offscreen. Hired residents and replay use anonymous stand-ins. No office sessions are generated.
- 487 tests passed across 32 focused suites, plus TypeScript and client and server builds. In the Chromium demo, scripts/check-city-outdoor.cjs starting at index 34 searched for, followed and opened profiles for all 20 new residents. Compared day and night views in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/vbComparison.jpg (previous day, current day, current night). Profile captures are in vbNew/visitors alongside the comparison.
- Local port 4747 served the staged client index and 85 matching bundle files. The running backend was left in place. Its updated recruitment roster requires the next service restart. No live hiring or release verification.

### Tennis residents and court scores
- Six local residents share one match snapshot between drawing and tracking on three courts. Their kits follow scoreboard colors through end changes. Anonymous substitutes take their places after hiring or during replay. The net now draws between the two sides. Trails sample the current stroke and bounce rings stay on the landing point.
- Follow displays sets, games, points and a serve indicator for tennis, and the current score for the South Beach doubles roster.
- Passed 495 focused tests across 33 suites, TypeScript, client and server builds. In the Chromium demo, scripts/check-city-outdoor.cjs starting at index 54 verified search, tracking, unobstructed clicks and profile opening for all six players. Reviewed day and night views in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/tennisComparison.jpg and follow captures in tennisNew/visitors.
- Port 4747 matched the staged client index and 85 assets. Running backend left uninterrupted. New server recruitment entries take effect at next restart. No live hiring or release verification.

### School games and paired heats
- Follow lists the two current local teammates per court, both local racers and the five pool visitors. Offscreen searches start at the venue and acquire rendered positions. Locker breaks, live occupancy, replay and hiring suppress unavailable slots. School kits match the board. Follow shows the game score or lane clock. Added turn and finish ripples and a second local competitor, Selma. Solo races retain a pace sprite. Opposing school teams remain simulated.
- Passed 533 tests across 37 focused suites, TypeScript and both builds. Chromium demo search, tracking, hit testing and profile opening passed for Jo, Luis, Nia, Selma, Luna, Nova, Rio, Leo and Skye starting at index 60. A separate single-session demo verified Pia and Kai. Compared court and pool views at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/schoolComparison.jpg (previous day, current day, current night). Browser captures in schoolNew/visitors and schoolNew/hoops.
- Local client index and 85 assets matched port 4747. Running backend left uninterrupted. Server roster updates await restart. No live hiring or release verdict.

### School opponents and goalkeepers
- Added two basketball rivals, two football outfielders and both keepers to the local roster. Fixed role slots preserve assignments during hiring. Follow shows the score and excludes inactive slots during breaks and free throws. The existing stand-ins cover vacancies without presenting them as residents.
- Active player bounds now participate in street caption layout. The first browser pass showed a pedestrian label over the south keeper. Rechecked both keepers after the change with clear labels, although the passing crowd differed.
- 548 tests passed across 38 focused suites. TypeScript, client and server builds passed. The Chromium demo checked all six profiles, then both keepers again. Inspected day, night, save and goal frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/rivalsComparison.jpg (previous day, current day, current night), opponents/visitors and opponents/labels.
- Port 4747 served the staged index and all 85 assets. Running server left uninterrupted. Recruitment roster updates need the next restart. No live hiring or release verdict.

### Resort doubles and waterfront singles
- Added two resort doubles partners and a spectator to the cast. Follow now covers eight resort visitors and both table players. The visitor pair keeps its identities while leaving the match, with substitutes taking over. Moved the spectator clear of the chair, raised the board and grounded jump shadows.
- Exterior table tennis varies the rally length and tempo, switches service every two points and every point after deuce, and requires eleven points with a two-point lead. Follow shows the current score. Interior play retains its original timing.
- Passed 550 tests across 38 focused suites, TypeScript, client and server builds. Chromium demo verified search, tracking, hit targets and profile opening for Bea, Sam, Orla, Cruz, Nami, Tara, Marc, Rhea, Alba and Max. Reviewed daytime, night and post-match frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/resortComparison.jpg and resortNew/visitors.
- Local client index and 85 assets matched port 4747. Running backend left uninterrupted. Server roster updates await restart. No live hiring or release verdict.

### Stadium goal geometry and match reactions
- Projected mesh and posts use the match goal dimensions. Shots into the net displace nearby strands and settle before kickoff. Added rotating ball markings, staggered scorer-side jumps, a new diving pivot and animated corner flags. No change to seat IDs or match timing.
- Checked TypeScript and the client build. 83 tests passed across five focused suites including 60 shot sequences. Inspected both goals, a save and the corner in Chromium day and night frames. The first pass exposed an open near panel. Added its mesh and recaptured at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/netComparison.jpg. Local port 4747 matched the staged index and bundle. No release verdict.

### Stadium entrance, supporters and chair focus
- 345 decorative fans use projected spacing across straight and curved rows. Visitor clearance still takes precedence. Added team scarves, staggered hops, seat arms, reflective door panes and evening light on seating and signage. The miniature now shows the track and targets individual chair numbers before confirmation.
- 103 focused tests across six suites passed, including all 1,000 miniature centres. TypeScript and the client build passed. Chromium desktop and emulated phone checked focus, changing seats, leaving and reload. Demo checks stage the visitor at the gate. Compared previous day, current day and night in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/standsReview.jpg. Picker evidence in standsNew and standsNew/phone. Port 4747 matched the staged index and 85 assets. No release verdict.

### Fairground visitors and ring toss
- Added eleven local visitors, with ride positions driving Follow and profile targets across the wheel, transfer paths, swings, carousel and ring toss. Anonymous substitutes cover hired or replay slots. The outdoor stall alternates eight throws per game. Its lamps and Follow share a clock-derived score. Kept interior timing unchanged.
- 215 tests across 12 focused suites passed, including a 48-second circuit at 30 Hz. TypeScript and both builds passed. Chromium demo followed and opened all eleven profiles. Reviewed day and night frames, moved the score above the stall and occluded misses behind the counter. Rechecked Oona, Zia and Suki. Adjusted release depth after seeing a ring over a head and recaptured the throw. The ten ride tests and client build passed again.
- Evidence at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/fairCast.jpg and fairCast/{visitors,recheck,ringRelease-moving-day.png}. Port 4747 matched the staged index and 85 assets. Running backend left uninterrupted. Recruitment roster changes await restart. No live hiring or release verdict.

### Airport marina and strait sailing
- Extended the launch circuit down the strait and back above the pedestrian bridge. The launch slows into bends, sheds foam from earlier stern positions and uses the fleet water pass. Added two pairs of illuminated markers and aligned the navigation lights with the bow.
- Replaced stale quay canopy coordinates with the boarding stop list. Updated the Chromium artwork check for current stall layers, fixed lighting fixtures, shared roof profiles and moving craft. Verified open channel visibility and deck masking in both directions.
- 138 tests passed in nine focused suites. TypeScript, client build and Chromium checks passed (43 stop silhouettes, 66 home doors, 162 effect layers). Reviewed day and night frames of the western bridge, both river lanes and the southern turn at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/strait.jpg and shelter art in straitNew/art.png. Local client index and 85 assets matched port 4747. No release verdict.

### Airport club crews
- Paired rentals keep their shared departure schedule and slip. Independent stroke phases, lateral motion and individual stern trails separate them underway. Sailing and rescue crews appear during trips. Alternating rescue lamps and their night glow share the same phase. These are ambient sprites without visitor profiles.
- Inspected close-ups, corrected paddle shafts crossing caps, and shortened the inner blades. Day and night evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/clubCrew/comparison.jpg. Chromium street-art checks, 139 focused tests in nine suites, TypeScript and the client build passed. Port 4747 matched the index and 85 staged assets. No release verdict.

### Airport marina visitor tracking
- Eight paddlers, eight sailors and four rescue skippers now share local visitor profiles with the outdoor directory. Boat and seat transforms anchor the click targets even while docked. Replay and hired visitors use anonymous replacements.
- 165 tests in eleven focused suites passed, including sampling each trip at 30 Hz. TypeScript, both builds and street-art checks passed. Chromium demo recorded Follow and profile frames for all 20 names. Reviewed day/night close-ups and sample profile captures at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/clubVisitors/{comparison,profiles}.jpg. Local port 4747 matched the staged index and 86 bundle files.
- Running backend left intact. New recruitment entries need a server restart. Live hiring and release verification remain open.

### Sail Harbor helms
- Eight local skippers share the hull position, heading and swell with Follow. The launches use raised steering stations. Sailboats hoist and lower their sails on approach and return. Replay and hired slots use anonymous replacements.
- Passed 166 focused tests in 12 suites, both builds and TypeScript. Chromium opened all eight profiles. Inspection exposed a mast crossing the helmsman and a folded sail artifact. Moved the seat, rolled canvas onto the boom, and interpolated course tangents after the offset seat exceeded the movement bound. Rechecked 12 tests in three suites, client build, types and Remi and Silas profiles. Reviewed both market pools and day/night decks at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/soundVisitors/comparison.jpg. Local index and bundle matched port 4747. Running backend unchanged. Recruitment needs restart. No live hiring or release verdict.

### Estate shuttle and coastal yacht
- Added two selectable local skippers with the seated character renderer shared by Sail Harbor. Follow uses the flybridge position and hull heave. Passenger timing and both deck seats remain unchanged. Smoothed coastal headings and turns, glazed the angled cabin corners and clipped running-light reflections to the water. Both moving spans carry lights at the free ends.
- Passed 167 tests across 12 focused suites, TypeScript and both builds. Chromium opened Nela, Boris and Remi profiles. Fixed the pilot drawing order relative to the mast, gave the bridge captures unique names and rechecked 43 tests, types and the client build. Reviewed both passages and the shuttle in daylight and at night. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/yachtVisitors/{comparison,profiles}.jpg. Local port 4747 matched the index and 86 assets. Running backend unchanged. Recruitment entries require restart. No live hiring or release verdict.

### Western harbor skippers
- Eight selectable skippers follow the position of their steering stations. Follow continues under both trusses while the hidden skipper yields clicks to pedestrians. The tugs and ferries have raised helms and drifting exhaust. Bridge lamps reflect in the channel.
- Passed 168 tests in 12 focused suites, TypeScript and both builds. Chromium checked all eight profiles and Follow. The fleet sweep reported no hits or missing vessels. Reviewed daylight and night captures at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/fleetVisitors/comparison.jpg and bridges.jpg. A gull crosses a ferry silhouette and nearby vessels can partially obscure each other in projection. Local port 4747 matched the index and 86 assets. Running backend unchanged. Recruitment entries require restart. No live hiring or release verdict.

### Western harbor clearance
- Separated the freight turn, sailing circuit and opposing through lanes. Painted wakes under the coast, then hulls and crews above the shore and below the trusses. The bridge approach mask also suppresses hidden click targets. Moved both flocks outside the shipping lanes and included the shore flock in atlas captures.
- Passed 174 focused tests across 14 suites, TypeScript and the client build. Sampled projected vessel bounds at 30 Hz over 216 seconds. Chromium reported no groundings or missing art across 50,268 fleet samples plus the coastal, sound and club sweeps. Reviewed before-after.jpg, comparison.jpg, coast.jpg and profiles.jpg in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/harborClearance. The index and 86 assets matched port 4747.
- The 700 ms Follow check twice missed Aline after Ludo. An instrumented retry centred her. Replaced that sleep with two centred animation frames within three seconds, retaining the 90 px limit. All eight passed in original order with errors of 10–22 px. No camera change or guarantee of 700 ms settling. No release verdict.

### Market basin and fishing berth
- Separated Tess’s lap from the ferry cabins and moved Vito’s turn clear of the rider at independent phases. Anchored spray to previous stern positions and projected the headlight along the bow. Lowered Bruno’s rod grip and added a seat lantern and illuminated float.
- Passed 175 focused tests in 14 suites, typecheck and client build. Chromium fleet sweep reported no contacts or missing art in 50,372 fleet samples. Verified Follow and profile selection for Tess, Bruno and Vito. Reviewed turns, casts, releases and the market passage in daylight and at night in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/bayLight. Local index and 86 assets matched port 4747. No release verdict.

### Outdoor midway lighting and carousel
- Anchored sliding poles to the canopy, gave alternate horses pedestal mounts, and raised the cable above the left eave. Added a layered platform, brass fittings, saddle details and animated flag. The ring toss illuminates the successful peg. Swing fixtures, marquee and wet paving share the city light cycle.
- 217 focused tests passed across 16 suites. Chromium completed the fair, cottages and terraces walks and bench 16. The selected player remains visible as a translucent silhouette when behind the sign. After the final pedestal and cable adjustments, rechecked 82 tests, types and the client build and inspected day, night and rain frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/fairAfterDark/{comparison,fair,walk}.jpg. Local index and 86 assets matched port 4747. No release verdict.

### Service vehicle lighting
- Shared traffic shadows, night beams and compressed rain reflections with dispatch and hospital vehicles at their existing bay scale. Emergency flashes follow the mirrored roof bars. The roadside car and its shadow fade together.
- Checked both bar positions over 64 headings per emergency model. Client build, type checks and 195 tests across 16 focused files passed. Reviewed 36 Chromium frames across ambulanceLight, fireRunLight, depotRunLight and responseLight. Day, night and wet-night comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/streetLight/comparison.jpg. Local index and 86 bundle files matched port 4747. No release verdict.

### Stadium exterior and concourse
- Replaced the fixed bowl shadow with solar projection outside the plinth. The four mast shadows reverse direction across the day. The south arcade shares its painted ticket windows and entrance with a rain-only reflection cache.
- Client build, TypeScript and 290 tests in 21 focused files passed. Reviewed 38 Chromium frames covering the entrance, east bays, mast, bend and press gallery. Morning, afternoon and rainy night comparison at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/stadiumGlass/comparison.jpg. Local index and 86 assets matched port 4747. No release verdict.

### Outdoor sports district
- Solar shadows now follow athletes on the track, stadium pitch, tennis courts, school courts and beach volleyball courts. Hard courts reflect players in rain. Reworked tennis lighting, net projection, stadium press glazing, moving pool highlights and ladder shadows. Existing simulation and interior routes unchanged.
- Type checks and client build passed. 330 of 331 focused tests passed on the first run. Corrected the new floating-point scale assertion to 12 decimal places and all seven sportLighting tests passed on retry. Reviewed 90 Chromium captures across ten views in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/sportsDistrict/{comparison,weather}.jpg. Local index and 86 bundle files matched port 4747. No release verdict.

### Airport, helicopter and harbor lighting
- Moved seven jets out of cached terrain. Added runway and taxiway lighting, service details, projected silhouettes and wet pavement highlights. Aligned rescue and police searchlights to the nose during turns. Western harbor, Sail Harbor and the marina launch share directional sun and rail glints.
- Client build, types and 311 focused tests passed. Reviewed 117 initial Chromium captures. The stand 02 wing crossed the dome, prompting an aircraft scale derived from apron clearance, revised stand signage and connected pavement. Rechecked types, client build and 54 focused tests. Inspected approach, stop, departure and taxiway frames. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/airHarbor/{clearance,comparison,weather}.jpg. Local index and 86 bundle files matched port 4747. No release verdict.

### Valley, hillside and coastal tree clearance
- Unified the worker and direct forest renderers. Measured moving crowns and shadow extents from sprite anchors. Reserved planting space around residential plots, parking, lake, tram decks, memorial and ferry approaches. Kept shared interior trail junctions on their original navigation vertices and textured gravel shoulders.
- Client build, TypeScript and 389 focused tests passed. Replaced detached oval shadows after the first visual review with projected profiles traced from the tree atlas. Rechecked build, types and 14 focused tests. Inspected 90 final Chromium frames across ten views in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/ridgeVerge/{comparison,weather}.jpg. Overview at scale 0.48 and below retains its baked canopy. Local index and 86 bundle files matched port 4747. No release verdict.

### Live camera and activity bursts
- Continuous gesture previews used to renew a 110 ms deadline indefinitely. Bound preview reuse to 67 ms from the last raster, keep the visible simulation cadence during gestures and reuse a surrounding static terrain window without caching actors, traffic or weather. Skip hidden caption layout while transforming the map.
- Removed synchronous feed row exit measurements, delayed collapsed history rendering until reopening, batched toast scrolling and reserved the extra city canvas effect for alerts. Kept the history limit, ticker, notices and actions.
- Profiled the served production client with scripts/profile-city-camera.cjs in headless Chrome at 1440 × 910, 60 demo sessions, speed 1, seed 2 and hour 13. Median of three per-run mean browser frame intervals in ms before → after: idle 68.2 → 35.3, zoom 52.8 → 29.2, drag 73.0 → 35.7. Median per-run p95: idle 183.4 → 66.6, zoom 133.3 → 66.7, drag 199.9 → 66.7. Camera gestures include the short settling period. Live canvas clears rose from roughly 4 to 19 per second during the drag benchmark. Individual stalls still reached 117 ms. Hardware and session workload affect results.
- Client build, TypeScript, 327 tests in 24 focused files and three instrumented camera rounds passed. Reviewed settled screenshot. Local index, arcade controls and 86 bundle files matched port 4747. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/cameraMotion/ (old.log, after.log, old.json, final.json, settled.png). No release verdict.

### Camera refresh and activity scroll
- Retained gesture state between camera paints, skipped offscreen rail art while preserving simulation and signals, cached platform text and avoided hover measurements during drag. Replaced the extra city notification animation canvas with CSS. The activity feed anchors new events at the bottom and respects browsing history until resumed.
- Headless Chrome at 1440×910 with 60 demo sessions, speed 1, seed 2 and hour 13. Median of three mean browser frame intervals against 9f3318ff improved from 35.3 to 32.2 ms idle, 29.2 to 25.6 ms zooming and 35.7 to 32.0 ms dragging. Median drag p95 remained near 66 ms. Estimated drag paints rose from 18.9 to 19.6 per second. Browser frames and canvas paints are distinct. Spikes remain.
- Typecheck, client build and 339 focused tests across 28 files passed. Checked toast expiry and browser feed pause, scroll retention and resume. Reviewed the settled city and contact sheet of 32 rail captures including platforms and portals. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/cameraThroughput/ (old.log, after.log, final.json, settled.png, rail.jpg). Local client index, arcade controls and 86 assets matched port 4747. No release verdict.

### Map layout work and HQ touch
- Skip disconnected arcade canvases, retire previously mounted alert effects on overview entry, defer covered office viewport reads, reuse bounded score tiles and defer hidden resident hit geometry during gestures. Added canvas redraw gaps to the camera benchmark separately from browser frame intervals.
- The mobile HQ check exposed a missed hold at island scale. Resolve the physical touch against the projected lot even when an adjacent marker receives the event. The cold startup exceeded 20 seconds, so allow up to 90 seconds for initial load only. The original interaction timings and assertions remain. At 430×900, hold, pan, pinch, cancellation and HQ tap passed with about 60 px crown clearance. Reviewed the four screenshots.
- TypeScript, client build and 136 focused tests across 14 files passed. Arcade checks at 1182 and 390 px passed before the overview notification cleanup. Verified 89 staged files against port 4747 including the index, effect scripts and bundles.
- Headless Chrome on Ryzen 7 5700X at 1440×910, 60 demo sessions, speed 1, seed 2, hour 13. Against 52b5766b, median of three mean browser frame intervals in ms changed from 32.0 to 27.8 dragging, 25.6 to 24.2 zooming and 32.2 to 34.9 idle. Median p95 drag fell from 66.5 to 50.1 ms. Estimated drag paints rose from 19.6 to 21.4 per second. Worst canvas gap during pan was 96.6 ms. Idle regression and redraw stalls remain open. Verified feed pause and resume and inspected the settled frame. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/cameraLayout/ (old.log, first/, after.log, final.json, settled.png, touch.jpg, hq.log). No release verdict.

### City camera and panel invalidation
- Chrome invalidation tracking attributed 42 whole-root invalidations to two team visibility selectors triggered by unrelated status changes. Drive visibility from the existing team sheet and room state instead. In separate one-round timeline captures, UpdateLayoutTree events covering more than 2,000 elements went from 35 to zero and cumulative style time from 1,325 to 768 ms. These are trace totals, not per-frame timings.
- Keep the gesture state across successive wheel samples while refreshing the map after at most 46 ms of preview reuse, subject to browser scheduling. Added CAMERA_TRACE and CHECK_PANELS modes to scripts/profile-city-camera.cjs. The panel test opens People, resizes to 740 px, closes with Escape, visits the prison and returns to the city to check that both sidebars restore.
- Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/cameraTrace/ includes trace.json, invalid.json, next.json, old.log, panels.log, after.log and settled.png. Baseline a280c97c, headless Chrome 1440×910, 60 demo sessions, speed 1, seed 2 and hour 13. Browser and canvas metrics are medians across three rounds. Timelines run separately from the benchmark.
- After also stepping waiting shadow animation, median p95 canvas redraw gaps in ms fell from 61.3 to 50.2 idle, 85.0 to 54.6 zooming and 85.6 to 55.9 dragging. Worst drag gap fell from 96.6 to 64.0 ms. Estimated live map paints per second rose from 21.4 to 25.0 dragging and 21.8 to 25.6 zooming. Mean browser callback intervals improved idle (34.9 to 32.6 ms) but increased during zoom (24.2 to 25.4) and drag (27.8 to 30.2). This does not establish smooth 60 fps or resolve all stalls.
- TypeScript, 161 focused tests, client build, feed and responsive sidebar navigation passed. Reviewed settled camera screenshot. All 89 checked local files matched the served build on port 4747.

### Destination compositing and camera input
- Inspected Chrome layers on the map. The initial desktop sample had 179 layers including 49 accelerated 72×20 destination canvases and dozens of overlapping layers. Convert the same daylight and season artwork to static images. Keep the route controls and district headings mounted while filtering, and update route labels in place on travel mode changes.
- Reworked the row grid to give destination names and department summaries distinct lines. The first screenshot exposed permission alerts blocking route controls. The desktop overview now reserves the measured stack height in the right rail and caps the scrollable alerts at 24% of viewport height or 212 px. Narrow layouts retain their overlay behavior.
- Camera benchmark against 372090e7 on headless Chrome at 1440×910, 60 demo sessions, speed 1, seed 2 and hour 13. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/cameraLayers/ includes old.log, first.log, after.log, final.json, settled.png and directory.png. Layer counts are snapshots and vary with active alerts.
- Final settled layer sample was 92. Median of three mean browser callback intervals improved idle (32.6 to 26.5 ms), zoom (25.4 to 22.9 ms) and drag (30.2 to 28.6 ms). Median p95 canvas redraw gaps changed from 50.2 to 51.9 ms idle, 54.6 to 58.1 ms zoom and 55.9 to 55.8 ms drag. Worst drag gap was 62.1 ms. Browser scheduling improved while redraw delays remain.
- TypeScript, production client build and 163 tests across 16 files passed. All 89 checked files matched port 4747. Checked 49 decoded previews, mixed-case search, walk and bike labels, control reuse, alert bounds, feed and sheet restoration in Chrome. Inspected the destination screenshot with permission alerts below the controls.

### Live terrain and camera registration
- Reuse the first viewport-sized terrain raster during a zoom. Expand for pan on a same-scale miss. Preserve the site grid dimensions during live refreshes and apply the inverse transform to the canvas. Share map bounds across wheel and pinch events until settle, resize or ancestor scroll.
- Headless Chrome, 1440×910, 60 demo sessions, speed 1, seed 2, hour 13. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/cameraTerrain/. Instrumented before.log and post.log sampled 32 scale transitions before and after the terrain change. Second-frame hits rose from 0 to 32. Median cache construction dropped from 7.7 to 5.05 ms.
- old.log and after.log compare three runs against 708cd87e. Median mean callback time changed from 22.9 to 20.0 ms zoom and 28.6 to 26.7 ms pan. Median p95 canvas gaps changed from 58.1 to 51.7 ms zoom and 55.8 to 57.1 ms pan. Worst pan gap increased from 62.1 to 71.5 ms. Drag stalls remain open.
- Production build, typecheck, 165 tests in 17 files and 89 served file comparisons passed. CHECK_GRID=1 measured canvas bounds and grid origin within 0.001 CSS px over 22 frames. Feed, directory and panel checks passed. Inspected original.png and settled.png around Town Square. Touch hardware and other browsers remain unverified.

### City startup and terrain regeneration
- Compared the HQ frame loop and the outdoor map. HQ skips covered viewport measurements and separates simulation steps from drawing. City startup performed repeated geometric clearance tests for static plants, sampled 52 reflection bands directly from the live mountain canvas and rebuilt eastern scenery during navigation. HQ and simulation code remain unchanged.
- Index static foliage exclusions with conservative coarse masks, retaining native canvas tests near edges. Generate eastern planting positions in world coordinates. Yield at row boundaries, fixing unreachable or sparse checkpoints. Copy only the reflected ridge rectangle before sampling. The camera reuses overlapping terrain in both directions. Eastern ground uses a 3984×3264 navigation cache (about 50 MiB RGBA) and repaints street detail at rest.
- Headless Chrome 1440×910, demo 60 sessions, seed 2, speed 1, hour 13, fresh browser contexts. Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/. In cameraPan/cold.log the map became visible in 22.01 s with a 3198 ms longest main-thread task. After planting changes cameraStart/warm.log showed 11.10 s and 2205 ms. After ridge and district changes cameraStart/prepared.log showed 9.03 s and 444 ms. Single profiled samples for startup, distinct from frame timings. Long tasks remain.
- cameraStart/east.log and ready.log include isolated static and water ground passes at scales 0.1, 0.2, 0.3, 0.5, 1, 1.5, 2 and 2.1. At scale 0.3 after the planting changes the three eastern views took 84, 75 and 105 ms. With the prepared navigation cache they took 8, 10 and 29 ms. First full overview still took 212 ms. These are ground costs, not total frame times.
- Chrome and WebKit CITY_RAIL runs passed the fixed-clock pan reversal and eastern preview restoration comparisons. Inspected cameraStart/{chromium,webkit}/settled-*.png and the mountain and airport captures. No device or full-city frame-rate guarantee.
- cameraLive/old.log and after.log compare 46 and 30 ms preview intervals, median of three trials. Zoom paints/s rose from 25.1 to 30.0 and drag from 25.4 to 27.7. Median p95 drag paint gap dropped from 60.2 to 54.1 ms. Mean browser callback interval during drag worsened from 28.5 to 32.0 ms. One trial had a 103.5 ms idle gap and a 101 ms zoom gap. The first run terminated early, so only the full repeat is reported. Target registration stayed within 0.001 CSS pixels. Panel, directory, feed, production build, typecheck, 172 focused tests and 89 served-file comparisons passed. No claim of parity with HQ.

### Outdoor map frame budget and low-end rendering
- The expanded city targeted 30 Hz and held camera previews for 30 ms. It now targets 60 Hz with a 14 ms preview threshold. Under sustained slow frames the exterior raster steps to 87.5% and then 75% per axis, with slower recovery. This trades detail for fewer pixels. CSS targets and the simulation stay at world scale. No change to HQ, classic pacing, quiet mode cadence or the number of animated actors.
- Reuse visible layers at a fixed camera, skip unchanged visitor controls, resolve each local group once per pass and omit distant sprite draws while retaining activity and tracking. Share the camera matrix for street projections, skip zero-alpha lighting composites and bound transit searches in blocks of 16 actual route samples.
- Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/camera60/ including old.log, after.log, final.json, settled.png and slow.log. Chrome demo 60 sessions, hour 13, seed 2, 1440×910. Estimated median canvas redraws/s over three trials (clear count divided by the product of browser frame count and mean interval in seconds) rose from 29.3 to 40.2 stationary, 30.0 to 49.0 zooming and 27.7 to 41.2 dragging. Median p95 drag paint gap fell from 54.1 to 41.5 ms. Worst drag gap was 72.3 ms. These are redraws requested by the game, not confirmed display presentations.
- Production build, typecheck, 212 tests across 22 focused files and 89 served-file comparisons passed. Inspected the settled map. Feed, panel and directory probes passed. At 531×635 backing for 708×846 CSS pixels the worst measured grid offset was below 0.001 CSS pixels.
- With Chrome CPU_RATE=2 after loading, median redraws/s were 11.7 stationary, 17.0 zooming and 11.3 dragging. The worst drag interval reached 303.2 ms. Grid registration still passed. The earlier intermediate build (slow1.log) had roughly 14 redraws/s while dragging. The low-end target remains open. Browser throttling on a shared host does not establish physical low-end PC performance.

### Character studio, outdoor redraws and local gear
- The agent drawer and local visitor now share section controls, style menus, rotation, a walk preview and RGB/HEX entry. Eight sections gained 20 variants each on the existing character rig. Tests compare rendered pixels across four views on one reference appearance. Individual combinations may obscure details. Online World uses its original base styles and schema.
- The player bag holds the original ribbon whip and 20 dyeable cosmetic items. Selection and colors persist separately in demo and local storage. Item gestures preview in the bag and play on right-click. Earned companions stay in the local inventory.
- Outdoor rendering caches appearances, reuses roster entries and reads the selected visitor once per crowd pass. No simulation or animation budget reductions. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studio/ includes studio.png, bag.png, mobile.png, visitor.log, old.log and after.log. Chrome demo 60 sessions, three trials, median estimated canvas redraws/s before → after were 40.2 → 44.5 stationary, 49.0 → 50.0 zooming and 41.2 → 40.9 dragging. Profile taken before the final bag-only preview. Variation on this host precludes a sustained 60 FPS claim. Low-end hardware remains unverified.
- Client and server built, typecheck and translations passed, 404 tests passed across 31 focused files, 89 served assets matched. Visitor reload, room entry, movement and Escape passed. Inspected desktop and 360px editor and bag captures. The active Office backend was left running to protect live terminals. New project-agent style persistence needs the rebuilt backend loaded on restart.

### PixelFX gear casts and city labels
- Each of the 20 non-ribbon items now casts a separate PixelFX effect. The original ribbon remains selectable. The bag and map use the same timed sheets. The cache holds up to three sheets at once. Light follows the dye, impacts leave temporary fissures and debris, and the 20 synthesized sounds obey the social sound settings. No buildings, agent records or navigation data are damaged.
- Source paths, MIT attribution and pinned revision are in client/public/assets/city-notices.txt. Generate the 30-frame transparent sheets with scripts/render-city-spells.mjs and the pinned PixelFX checkout. scripts/check-city-spells.cjs checks multiple decoded frames per item and map playback via Use and right-click.
- Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/framePass/ includes spells.png, bag.png, casts.log, visitor.log, audio.log, trace.json, compare.json and after.log. Chrome offline audio rendered all 20 voices with nonzero peaks below 1. No physical speaker test. Builds, typecheck, three language checks, 423 focused tests and 109 served-file comparisons passed.
- A trace exposed forced style work at the name label font assignment. Detached cached text removed that call site. Single traced runs before and after spent 764 and 608 ms total in style updates and had 50.5 and 45.1 ms p95 drag paint gaps. Three-trial Chrome redraw medians against the previous session were 44.5 → 43.2 stationary, 50.0 → 49.3 zooming, 40.9 → 34.5 dragging. No demonstrated sustained FPS gain. The 60 FPS and physical low-end targets remain open.

### Drag reversal, visibility and text rendering
- Six alternating Chrome samples on the same demo page gave median drag frame intervals of 27.9 ms with cached name bitmaps and 24.0 ms with direct text. Kept detached measurement and direct text. Skip distant plates and particles, animate beacons only for visible caption states and reuse the camera projection. Drag capture now follows the final five pixels back to origin.
- Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/dragLayers/ includes ab.log, old.log, after.log, slow/after.log, visitor.log, casts.log and settled.png. Inspected the settled downtown view. Three-trial Chrome medians in the 60-session demo at a3745d10 were 46.8 stationary, 50.9 zoom and 42.8 drag redraws/s versus 43.2, 49.3 and 34.5 last session. Median p95 drag paint gap was 39.7 ms. The camera now retraces the final step, so the two sessions cover slightly different positions.
- With 2× CPU throttling after startup the medians were 19.3, 21.8 and 15.8 redraws/s. Worst drag gap was 128.7 ms. Both runs passed the new reversal check and measured less than 0.001 CSS pixels of grid offset. No sustained 60 FPS or physical low-end hardware claim.
- 424 focused tests passed plus the feed, directory, visitor and spell probes. The subsequent dialogue fitting cache in fe5d1d92 reuses string widths independently of speaker position and obstructions. Its 21 targeted tests, typecheck, translations, client/server builds and 109 served-file checks passed. Camera numbers predate this last change.

### City visitor, wardrobe and indoor actions
- Added 20 finishes per local style category across eight categories. Covered 40 additions per category with four-direction sprite signatures and parser checks. Existing World projection and historical gear IDs remain unchanged.
- Added six optional animated companions and four PixelFX wands. Right Ctrl targets a nearby visible character or casts forward. Right-click aims and Shift + right-click retains room menus. These are local visual reactions with no commands sent to sessions.
- Restoring a saved floor position now clears visitor elevator hiding state. HQ receives the city visitor when entered from the tower. Indoor controls and equipment are torn down on return to the city.
- Local Chrome evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/indoorActions/ includes bag.png, hotel.png, hall.png, tower.png, visitor.log and casts.log. The probes covered 24 animated spells, saved gear and pet, map controls, hotel reentry, City Hall, HQ and walking. The subsequent cast anchoring adjustment was checked separately. No production service restart or live agent mutations.
- 438 focused tests, TypeScript, translations, client/server builds and 113 served-file comparisons passed. The first moving probe triggered on proximity to any character and missed the reaction. The final pass.cjs waited for the intended desk worker and recorded a reply while the visitor was moving (pass.log, hit.png). This does not establish a hit for every moving encounter.

### Painted action targets and companion reactions
- HQ and venues pick using the same pose offsets as the displayed sprites. Aimed misses cannot silently retarget. City and activity-floor effects keep their original endpoints as the actors move. Equipment returns when casting ends, independently of dialogue.
- Added Mochi, Bolt, Basil and Coral after the six existing pet IDs. Companions respond to each cast using its clock and honor reduced motion.
- 469 focused tests passed including an isolated PUT and snapshot round trip for all eight expanded project character categories. The live Office process was left running to protect existing sessions. TypeScript, locale coverage, builds and 113 served-file comparisons passed.
- Chrome evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/paintedActions/ includes pass.log and hit.png for a moving Right Ctrl interaction with a demo shell worker, visitor.log and tower.png for persisted Coral and indoor controls, and casts.log and bag.png for 24 animated spells.

### Local quick sets and indoor gear
- B opens the local bag on a focused city surface. Number keys 1–4 recall an occupied slot. Each slot snapshots the item, dye and companion. A cast keeps its original effect and cooldown even if a different item is selected. Demo and local storage stay separate.
- Added a player sprite to the preview and shared the bag with HQ, venue and activity walkers. The outdoor map can be disposed without keeping its use callback attached to the HQ visitor.
- TypeScript, 470 focused tests, locale coverage and both builds passed. Compared 113 staged files against localhost. The backend build is on disk only.
- Chrome verified saved slot recall after reload, changing gear in City Hall and HQ, focus restoration, both action inputs, movement and 24 spell previews. Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/quickSets/ includes sets.png, visitor.log, pass.log and casts.log.
- Follow-up at 8ed180ee added a bag button in venues and HQ, with a separate scrolling area between the preview and footer. Chrome exercised both buttons, switching and casting, plus last-item clearance at 1240×800, 390×844 and 800×390. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/gearLayout/ includes layout.log, visitor.log, hall.png, tower.png, 390.png and 800.png. 21 focused follow-up tests, locale checks, TypeScript, builds and 113 served-file comparisons passed.

### 2027-01-01 — Visitor companions and equipment (0aa03360)
- Redrew all ten bag pets. One scene-local follower handles turns, movement and reduced motion. The map already corrects pitch at the actor. Native rooms now draw equipment with the visitor sprite at its painted feet, before foreground objects.
- 472 focused tests in 37 files passed after correcting the drawing mock and signed-zero assertion. TypeScript, locale coverage and client/server builds passed. Compared 113 staged files against localhost. The live backend was left running.
- Chrome verified 24 spell previews, map input, saved sets, visitor movement and both casting inputs in the hotel, City Hall and HQ. The separate HQ probe recorded an agent reply. Inspected the bag, ten-pet motion sheet and three venue captures in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/petMotion. No exhaustive furniture collision or device throughput claim.

### 2027-01-01 — Companion collection and gear search (c0322065)
- Added six companions, item category and spell search, an equipped walking preview and default phoenix rendering in rooms. Relic collection and spending remain in the map. Scenes receive only the earned plume state on entry.
- 472 focused tests passed. TypeScript, both builds, three locale inventories and 113 served-file comparisons passed. Chrome checked filters, all 24 spell previews, bag use and right-click. Two interrupted browser runs were retried individually. The standalone visitor run passed saved sets, room entry, movement and actions through hotel, hall and HQ.
- Inspected the new pet sheet, bag, blue phoenix in HQ using an isolated mock save and 390×844 / 844×390 layouts in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/petPack. Server built on disk only.

### 2027-01-01 — Moving casts (5cd68172)
- Split handheld animation at the visitor's feet from fixed spell release and target coordinates. The ribbon follows the caster. Ten impact materials cover 24 clips. Only stone impacts draw cracks. Outdoor flinches use spell contact timing and indoor spells no longer trigger early whip tears.
- 474 focused tests in 38 files, typecheck, locale inventories and both builds passed. Compared 113 staged files against localhost. Chrome exercised movement, gear switching, right Ctrl and right-click through the hotel, hall and HQ, 24 spell previews and a pixel-stable reduced-motion preview. Inspected room captures and the static earth-spike frame in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/castMotion. Server build on disk only.

### 2027-01-01 — Right-click only (f2ee9f17)
- Supersedes earlier Right Ctrl and bag Use controls. Only right-click casts. Bag close and quick-set changes do not fire, Shift + right-click retains room actions, and changing scenes drops a lingering effect. No extra action button.
- 476 focused tests, TypeScript, locale checks and both builds passed. Chrome checked inactive Right Ctrl and working right-click on the map, hotel, City Hall and HQ, plus 24 previews, reduced motion and non-casting bag close. 113 staged files matched localhost. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/rightClickOnly.

### 2027-01-01 — City camera and crowd rendering (f85a0d9a)
- Reused screen-space rows for label collisions, retaining the original first-hit order across 2,000 comparison queries. Reused the most recent sprite per appearance and skipped unchanged clamped camera gestures. Completed drags no longer suppress the next right-click.
- 478 focused tests in 39 files, typecheck, translation inventories and both builds passed. 113 staged files matched localhost. Chrome exercised 24 previews, drag then right-click, reduced motion, visitor movement and right-click-only casting through hotel, City Hall and HQ.
- Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/spriteCost includes before/after profile logs, CPU profiles and settled screenshots. With 60 mock sessions the three round means averaged 22.9 → 21.4 ms idle, 20.2 → 19.5 ms zoom and 28.9 → 26.6 ms pan. Panning reached a 66.6 ms frame after changes. These browser samples do not establish sustained 60 FPS or low-end hardware performance.

### 2027-01-01 — Refresh cache and character studio
- e25441fb and 69e1bdd6 cache public terrain rasters between production reloads. A 60-session Chromium demo went from roughly 9.7–10.1 seconds to 1.89 and 1.69 seconds warm, 2.09 with the profiler active. The cold start remained 8.61 seconds. One second remains open. Distant regions can show lower resolution until live terrain returns. The profile observed the terrain-ready mark with no page errors.
- d7688db4 shares weapon art across cards, hands and casts, updates pet and outfit detail and adds ten cap variants. 2ae1e151 and 015c2ad2 add paged style comparisons and preview unsaved outfits in the bag. The connected World editor keeps its restricted catalogue. Saving equipment remains independent of saving an outfit.
- Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/refreshKit includes studio and kit captures at 390, 844 and 1440 pixels wide, duck.png, after/log and the Chrome CPU profile. The 39 focused suites passed 478 tests, typecheck and translation checks passed, both targets built and 113 staged files matched the local HTTP responses.
- Chrome verified gallery paging and selection, all ten new cap renders, 42 distinct inventory cards, 24 animated spells, reduced motion, visitor persistence, movement and room entry. The first desktop capture exposed overflowing name and gear controls. The corrected layout passed the added width check.

### 2027-01-01 — Character studio, movement and terrain reload

- 99799932 and b770e2e8 keep native detail across the core boundary and stream cached terrain. The 60-session Chrome demo recorded 9.465 s cold and 2.140, 1.946 and 1.973 s warm to ready. Zoom drew three cached tiles. Full terrain finishes later. Uncached regions can still use the coarse preview.
- ac2b5323 and f1337a6c render isolated samples for all eight categories and preserve saved IDs. Updated hair shapes, eye and garment construction, shading and planted-foot height. Run, seated breathing, tears and footfalls have pose-specific motion. Occupied stalls use private foot poses and a flush, with no change to needs. Occupied stalls still need in-game visual review.
- Client and server built, type and translation checks passed, 478 focused tests passed across 39 files. Chrome covered studio and bag layouts, 24 spells, right-click, reduced motion and visitor persistence and movement. A separate simulation run passed 166/167. The café crossing assertion at sim.test.ts:241 also failed before the character changes at 99799932. No assertion was relaxed. The running voice service was left uninterrupted.
- Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioArt includes sheet.jpg, styles.png, poses.png, wide.png, final/log, baseline.log, test.log, visitor.log and casts.log.

### 2027-01-01 — Wardrobe silhouettes, stride cycle and first visit

- 0a93a21b and be9336c7 change the eight editor categories and equipped sprites. Custom fringes, irises and jaw profiles own their pixels. Shoes, collars, hems, face markings and accessories use shaped profiles. Existing saved keys remain valid. Variant families still share base patterns.
- b1abd913 coordinates eight-frame movement with distance, stair transitions, previews and sports. Live stall, chair and coffee states bypass the empty lounge cache. scripts/check-city-stall.cjs exercises the hotel renderer through open, occupied, flush and open states with controlled inputs.
- 2b54d349 includes a 1.11 MiB first-visit island WebP. Regenerate with scripts/bake-city-preview.cjs from the production demo when island geography changes. The 60-session Chrome run reached ready in 2.871 seconds cold versus 9.465 previously. Warm times varied from 1.970 to 3.157 seconds. Three detail tiles drawn during zoom. Live terrain restored without page errors. Outlying areas initially use the lower-resolution preview. The one-second target remains open.
- Client/server builds, typecheck, translation checks and 484 focused tests passed. Browser checks covered 24 spells, studio and bag layouts, right-click and reduced motion. Inspected local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioMotion including sheet.jpg, styles.png, poses.png, stall.png, cold.png and wide.png. These checks cover representative outfits and pixel uniqueness, not all combinations. The separate café crossing failure remains outside this run.

### 2027-01-01 — Character fitting and facial expressions

- 53f4d48c ties indoor walking to movement and uses running poses for Shift movement. Street props share the smaller planting probe with exact edge checks. The local 60-session profile recorded 4.782 s cold and 4.274, 3.731 and 4.609 s warm, slower than the previous run. Readback samples accounted for 128/4213 versus 81/1980 in the previous profile. Retained the shared probe for the smaller raster allocation. No measured startup improvement. Full terrain restored without page errors.
- 3f8543b0, 77a4a6d5 and be236deb add non-saving try-on, preview actions and posed garment details. Chrome checked hover reversion, selection, all five poses, room travel and persistence. Local captures and logs are in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioFit.
- 2c2e60b0 and e8f8d512 separate the skin silhouette from expression and eyewear. Shared front and side composition keeps mouths visible through beards and preserves the selected iris under clear frames. scripts/face-sheet.ts renders 64 representative views. Before and after with identical appearances are in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioFace/compare.png. Left is before, right is after. Each grid shows idle, blink, talk, laugh, sulk, left idle, left talk and right idle. The full outfit cross-product has not been inspected.
- 486 tests across 40 focused files passed after face composition changes. The final iris correction and added regression passed 74 checks across the two affected suites. Client and server built, type checking passed and all three translations covered 5042 strings. The separate café crossing failure remains outside this run.

### 2027-01-01 — Eyewear and street outline work

- 9f36123d and 18c22bd7 keep brows stable through blinks and reflections on clear frames. The first regression run exposed a protruding profile lash on sharp and bold eyes. After the fix, 95 checks passed across four focused files including front and both profile views across the eye catalogue. Client build and typecheck passed.
- 50f06584 traces street coverage directly from RGBA and uses running sums for the two curb filters. Focused fixtures cover coverage thresholds, tile edges, holes, diagonal contacts and numerical agreement with the previous smoothing.
- Inspected the sprite sheet and Chrome editor under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioLids. A local Chrome demo with 60 mock sessions reached visible map readiness in 2.682 s cold and 1.986 and 1.734 s on reload. No page errors were logged. The sample does not isolate the effect of the street change or establish frame rate.

### 2027-01-01 — Hair silhouettes and movement

- e3f2f783 gives the 40 studio cuts ownership of both hair layers. Loose hair follows the shoulder line from behind and tied hair trails the stride. Caps and beanies leave the selected cut visible below their edges. Existing outfit compatibility rules still apply.
- Inspected before.png and after.png from scripts/hair-sheet.ts in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioHair. Each cut appears facing front, left and away, running right, wearing a cap and seated in a beanie. The sheet includes combinations restricted in the normal editor to check rendering fallback.
- Client build, typecheck and 77 focused checks passed. Chrome checked eight tabs and selected four cuts without page errors. Inspected long_1.png in the same folder. Coverage does not establish every outfit combination or frame rate.

### 2027-01-01 — Wardrobe construction and seated footwear

- de22ca0d separates the front, back and side panels of studio tops. 59251f3f changes waist seams, shoe shapes, gallery sizing and toe-tap depth order. The first directional test caught the trim covering a loafer buckle. a6be400b reserves the hardware pixels, adds rear tabs and removes the lanyard from standalone top samples.
- The client build, type checking and 96 focused checks in four files passed. Chrome selected jacket_3, pants_6 and loafer_2 in the mock city without page errors. Inspected the shoe editor and outfit sheets in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioCloth. scripts/outfit-sheet.ts pairs 40 tops, bottoms and shoes across five poses or directions plus three gallery samples per row entry. These are representative combinations.

### 2027-01-01 — Facial features and earwear

- 3d864dde updates individual cheek designs, preserves moustaches above speech and projects facial hair around the jaw in profile. fa818452 separates earring and headphone shapes, adjusts cap fittings and defines eyelid patterns. af0087b9 checks the raised head anchor. b40c697b moves highlights outward and adjusts contrast with skin tone.
- scripts/traits-sheet.ts renders 170 choices in front, talking profile and laughing views. Local captures are in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioTraits. Inspected before.png, large.png and Chrome editor captures, then compared the final highlight correction in contrast.png. The sheet samples one base outfit.
- Final client build, type checking and 97 tests in four focused files passed. Mock Chrome selected buzz, paint_3, round_4, mustache_4, headphones_6 and earrings_8 without page errors. Tested anchor preservation with individual features, not the entire cross-product.

### 2027-01-01 — Combined outfits and portrait bounds

- 9ad2d654 uses the full sprite width for portraits, fits the UI boxes and gives cards independent DOM canvases. 1187fca3 fits seasonal headwear without another cap or bow underneath and keeps tips inside the run cycle. Before and after from scripts/layer-sheet.ts are in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioLayers.
- 2b5e3ae8 adds scripts/check-outfit-pairs.ts. Covered 59,409 allowed style pairs across eight categories in 3,820 outfits. Checked selected iris and speaking mouth pixels across 11,460 seated talking frames. Sunglasses intentionally hide eyes. Each outfit uses one seasonal state. This does not cover every full combination, dye or animation.
- Client build, type check and 99 tests across four focused files passed. Inspected before.png and after.png. Chrome found 65 avatar images. A temporary comparison panel rendered eight browser portraits in the four UI sizes, all within their containers (avatars.png).

### Held objects and gestures
- c3185083 adjusts arm paths, cup and paddle grips, snack placement and side-view carry depth. Compared 128 frames per sheet against 8aa218b1 with scripts/action-sheet.ts in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioActions (before.png and after.png). One glasses outfit, four directions and two frames per action/item pair.
- Type checks, staged client build and 101 focused tests in four files passed. Checks include iris visibility, cup height and box placement. Full in-game outfit and pose coverage remains open.

### Social poses and grooming
- 5aa9c1e4 keeps the comb and wrist outside the lenses, positions lipstick at the mouth, moves the finger fan inside the sprite and updates phone and controller art. Compared 96 frames per sheet against 637da9c8 using scripts/action-sheet.ts --social in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioSocial (before.png and after.png). Sheets use one outfit with glasses.
- Type checks, staged client build and 103 focused tests across four files passed. The iris test covers additional gestures and grooming. No full simulation or performance verdict.

### Face and accessory readability
- c321d950 separates the clear lens aperture from brows, revises the nose, lids, lips, beard and stubble and gives hats, bows and earwear new silhouettes. Existing IDs and sprite size retained.
- Compared scripts/face-sheet.ts and scripts/traits-sheet.ts renders against 51425a97 and inspected scripts/studio-sheet.ts accessory portraits. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioDetail (before.png, after.png, editor.png, native.png). These are renderer outputs, not live browser captures.
- 105 focused tests passed including unique output across 58 accessory choices and unobstructed clear lenses. scripts/check-outfit-pairs.ts passed 59,409 style pairs in 3,820 outfits across 11,460 seated talking frames. Type checks and staged client build passed. Some fine differences remain subtle at native size.

### Eye and facial hair silhouettes
- 20a74600 replaces stacked lash modifiers and shared jaw depths with 40 eye and 40 facial hair patterns. Compared scripts/studio-sheet.ts portraits to 50b1f8b6 and inspected scripts/traits-sheet.ts --motion samples under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioFeatures (before.png, after.png, motion.png).
- Corrected earlier lens test coverage. Talk ignores blink. Idle now exercises open and closed eyes. The art file passed all 69 checks on rerun after correcting the test pose. The other three focused files passed 38 checks. Type check, client build and scripts/check-outfit-pairs.ts passed (11,460 talk frames). Rendered samples do not cover every game zoom or lighting state.

### Skin detail orientation
- 0bce5c2f fits 40 cheek patterns to the jaw and preserves the original facing direction when composing one-sided details. Compared scripts/traits-sheet.ts --cheeks and scripts/studio-sheet.ts outputs with 15419d26 in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioCheeks (before.png, after.png, after-editor.png). These are sprite sheets. Hair, facial hair and frames can naturally cover parts of a mark.
- 109 focused checks passed including all 40 patterns in four directions and speech with glasses and a goatee. Type checks, staged build and scripts/check-outfit-pairs.ts passed (11,460 talk frames).

### Character studio comparisons
- 4741d97f adds Front, Left, Right and Detail to the local facial galleries in client/src/ui/appearance-fields.ts. Enabled portraits use the current outfit. Unavailable options retain an isolated preview. The full model keeps independent rotation.
- 117 focused tests across five suites, type checks and staged client build passed. Local Chrome at 127.0.0.1:4747 showed no horizontal gallery overflow at 1280×840 or 390×844 across five facial categories. Verified changing views preserved the eye selection. Initial browser closed during the last screenshot. A fresh phone viewport run passed.
- Browser captures in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioReadability include beforeeyes.png, aftereyes.png, afteracc.png, afterleft.png and mobile.png. No physical device or performance verdict.

### Outfit comparisons
- e60d9f1d shares the garment renderer with all seven base tops. 64b24c6f adds front, profile and rear wardrobe comparisons and keeps isolated Detail cards. Visible outfit cards use the main preview pose timer.
- 118 focused tests, type checks, staged build and scripts/check-outfit-pairs.ts passed. Local Chrome checked the three clothing tabs at 1280×840 and 390×844, selection retention, horizontal overflow, walk/run/sit pose changes and return to stand. Captures under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioWear include beforetops.png, aftertops.png, aftershoes.png and mobile.png. The phone viewport requires vertical scrolling. No physical device or frame-rate verdict.

### Footwear and gait
- eabb3793 anchors upper, tread and accents to the same sole, draws seated shoes after lap trim and adds the side view to Detail. Compared 132 samples per sheet from scripts/footwear-sheet.ts against 82c27858. Reviewed the local Chrome editor with boots selected and in Detail. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioFootwork (before.png, after.png, afterseat.png, afterdetail.png).
- Fixed the two initial seated garment failures. Both affected suites passed on rerun (95 tests). The other three focused files passed 26 tests. Checked all 41 footwear options in front and both seated profiles for distinct output and heel contact during taps. Type checks and client build passed. Rear seated feet remain hidden behind the chair.

### Bottoms and seated cuts
- 17d65d90 ties seams and cuffs to the moving leg, carries skirt folds through the stride and gives each garment family its own seated shape. Compared 16 styles in 12 poses/views each before and after with scripts/footwear-sheet.ts --bottoms. Reviewed Detail and a seated profile in the local Chrome editor. The shirt and boots still obscure much of the seated garment at thumbnail size.
- Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioBottoms (before.png, after.png, afterdetail.png, afterseat.png). All 122 focused tests passed, including family comparisons for 14 triples with boots. Type checks and staged client build passed. scripts/check-outfit-pairs.ts rendered 11,460 frames. No full release matrix.

### Clear frames, headphones and earrings
- 676c4efc redrew 27 accessories. Compared 81 samples per sheet from scripts/accessory-sheet.ts with 27119c47 and inspected the local Chrome editor in walking profile. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioFrames (before.png, after.png, afterwalk.png).
- Fixed duplicate pixel footprints for headphones and earrings found by the new same-dye comparison. All 123 focused tests passed, including eye clearance during blinks. Type checks and client build passed. scripts/check-outfit-pairs.ts rendered 11,460 frames. Small rim differences remain subtle at map scale. No release matrix.

### Speech, laughter and crying
- 63ade992 draws the mouth after fringe and facial hair, lights both laugh frames and positions the wiping hand below the lens. Compared 88 portraits per sheet via scripts/face-sheet.ts --expressions. Inspected Cry in the live editor. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioExpressions (before.png, after.png, aftercry.png).
- The new profile tear check found a sleeve overlap. Shifted the shoulder and verified both profiles. All 79 art tests passed after corrections. The other four focused files passed 46 tests in the batch. Type checks and client build passed. Editor eye cards show the open eye while the main preview cries. No release matrix.

### Jaw and eyewear correction
- 6c86aec4 adds a chin below the lips, narrows the inner rim, adjusts the fringe dye and shapes the two reported facial hair combinations. scripts/face-sheet.ts now includes the entire character. Compared both reported combinations in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioExpressions (fullbefore-pair.png and fullafter-pair.png).
- 125 focused tests and type checks passed. After final mouth adjustments the 79 art tests, client build and 11,460-frame outfit check passed again. Fine facial details remain small at native resolution.

### Eye and fringe pass
- 30433fdf revises the 40 eye patterns and default eye, keeps the inner lower corner clear and changes the two reported hair and facial hair combinations. Compared scripts/face-sheet.ts --expressions at native scale and enlarged. Checked the walking profile in the editor. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioEyes (base-pair.png, after-pair.png, native.png, afterwalk.png).
- Fixed duplicate eye artwork and a shared front glasses outline found by tests. The final focused rerun passed 100 art and gear tests. The other three files passed 26 tests in the batch. Type checks, client build and 11,460 frames via scripts/check-outfit-pairs.ts passed. Some options remain difficult to distinguish in small profile thumbnails. No release matrix.

### Eye comparisons and model rotation
- bfa0c8ce pairs the equipped portrait with a fixed front eye sample without accessories. The angle selector turns the model too. When rotating the model away, facial options use Detail because the eyes are hidden.
- Checked the local Chrome editor at 1280×840 and 390×844. No horizontal overflow in either gallery. The phone dialog still scrolls vertically. Local captures in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioGallery (afterleft.png, aftermobile.png, afterdetail.png).
- All 127 focused tests passed, including distinct strips for all 41 eye styles with and without sunglasses. Type checks and client build passed. No full release matrix.

### Facial hair profiles and isolated item comparisons
- 90e9266d gives 40 facial hair options independent side patterns. 58ac8cba shows cheek, beard and accessory samples beside equipped portraits on phones and below them on desktop.
- Compared scripts/traits-sheet.ts before and after. Checked the local Chrome editor at 1280×840 and 390×844, including mobile scroll and page changes. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioDetails (before.png, after.png, afterbeard.png, afteritems.png, afterscroll.png). The mobile panel still requires vertical scrolling.
- 129 focused tests, type checks, the client build and 11,460 frames via scripts/check-outfit-pairs.ts passed. After revising inset height and mobile layout, reran the 83 art tests and client build successfully. No release matrix.

### Wet Pixels and hairstyle turns
- scripts/build-wet-pixels.py bakes 378 frames across nine cues with the source pinned in THIRD_PARTY_NOTICES.md. One lazy atlas supplies campfires, waterfall bubbles, fireflies, equipment, 24 spell reactions and companion casts. Existing simulation timing and interior layouts are unchanged.
- Inspected before and after hair sheets from scripts/hair-sheet.ts, all nine clips in Chrome, four Gear Bag casts with Bolt and the running rear gallery at 1280×840 and 390×844. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/studioHairTurn/ (before.png, after.png, effects.png, bag.png, afterrear.png, aftermobile.png).
- 133 focused tests passed, both TypeScript projects and client build passed. scripts/check-outfit-pairs.ts covered 11,460 frames. No full matrix, outdoor scene-by-scene review or performance verdict.

### Street weather, bay surface and agent expressions
- scripts/build-wet-pixels.py now generates 542 frames. Chrome at street zoom sampled the 40 rain, 60 snow and 64 autumn frames. Checked market fish, the angler and the jet ski in separate restored views. The dock terrain still appeared soft at high zoom in the captures.
- client/src/ui/town/seaSurface.ts replaces the scallop pattern with looping crests and world-space sun glints. Rain contacts sit beneath vehicles. Ground details are skipped at overview and with fewer particles.
- Compared scripts/face-sheet.ts renders for eight outfits, expressions and profiles. Inspected the eye gallery in Chrome. The final beard taper was rechecked on the sprite sheet. Local evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/wetStreets/ (compare.png, expressions.png, aftereyes.png, water.png, rain.png, snow.png, leaves.png).
- 166 focused tests passed across 13 files, including high-contrast iris, wave wrap and lane contact checks. Both TypeScript projects, client build and 11,460 frames from scripts/check-outfit-pairs.ts passed. No full release or FPS verdict.

### 2027-01-02 · Market pools and estate pier on reload
- The startup crop excluded the native docks. The coast now draws over the island preview wherever visible. Market and fishing inlets exclude the magnified backdrop so water, bank contours and shadows stay separate. The small market tile uses the delta meadow, paths and hedges on demand and is dropped when surrounding terrain is ready.
- Added shared timber joints and grain, Wet Pixels piling bubbles and short lamp reflections inside the pools. No interior, navigation or agent scale edits.
- Chrome on 4747, four fresh contexts at zoom 25. Inspected market and fishing pier before and after the terrain-ready mark, the jet ski and night lighting. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/nativePier/ (compare.png, angler-compare.png, views.png). Other districts still load progressively.
- 157 focused tests passed across 14 files. Both TypeScript projects and client build passed. No island-wide performance or release verdict.

### 2027-01-02 · Face and earwear readability
- Adjusted the shared sprite renderer for brow and pupil contrast, nose clearance, cheek pigments, optical bridges, headphone shells and pendant swing. Preserved the 24 × 34 rig and saved parts. Eye comparison portraits hide eyewear while the live preview retains it.
- 108 focused tests passed across art, gear and appearance movement, including optical bridge and walking cheek checks. The outfit sweep covered 59,409 pairs across 11,460 frames. Client build and TypeScript checks passed.
- Inspected before/after sprite strips and the local Chrome editor on port 4747. Captures in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/facePass/ (comparison.png, finaleyes.png, finalprofile.png, finalitems.png). The sweep checks anchors, not individual aesthetic approval of every combination.

### 2027-01-02 · Expression previews and street reactions
- Added Talk and Laugh previews and synchronized expression frames in the comparison grid. Changed chin, smile and tear movement on the shared rig. Street walkers, residents and outdoor hosts use a contact clock and the normal sprite depth order. Ribbon impacts use Wet Pixels beside the face. The full-screen street tear pass was removed. Interior action handlers were unchanged.
- Inspected the local Chrome editor on 4747. All eight visible eye portraits changed at pose start and on the next sampled frame for speech, laughter and crying. Checked front, profile and seated impact timing in an isolated Chrome render using the actual atlas and character modules. Live city targeting and every occluder combination were not exercised.
- Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/expressions2/ (after.png, livesulk.png, impact.png). 140 focused tests passed, 11,460 outfit frames checked, client and server type checks, translations and client build passed. After final impact alignment, six focused tests and client build passed again.

### 2027-01-02 · Street contact and bench selection
- The outdoor ribbon and Wet Pixels burst share the moving shoulder anchor and render at pedestrian depth. Kept the general strike for empty ground and activity actors outside the street rig. Spells track a visible target during flight. Bench activities preserve the seat flag through reading, drinking and recoil. Selection uses the same seat drop.
- Chrome on 4747 with mock city data, right-click on moving visitor Eden. Inspected contact and withdrawal before and after, with all 15 impact cells sampled on the final run. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/liveHit/live.png (old left, new right).
- 142 focused tests passed across seven files, both TypeScript projects and client build passed, outfit sweep checked 11,460 frames. Seated geometry and overlap selection were checked in tests. No live bench, spell flight or exhaustive foreground verification.

### 2027-01-02 · Optical frames, jaw and street impacts
- Refit nine clear frames and sunglasses. Default and variant facial hair share the same jaw anchors. Checked the rendered front/profile sheet and the walking editor preview on 4747. No saved appearance changed.
- Street spell flight tracks the first contact frame. Compared a stone impact on moving Eden and seated Eva in the mock city. Custom activity rigs and other spell sheets have no live confirmation in this pass.
- Local evidence under ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/spellSeats/ includes pair.png (before above after), finalwalk.png and compare.png (before left). Seven focused suites passed 145 tests including talking jaw comparisons, 11,460 outfit frames checked, client build and both TypeScript projects passed.

### 2027-01-02 · Roster portraits and expression fit
- Shared artwork for all agents. Connected moustache curls, shaded stubble, cleared the fringe above eyewear and used native portrait resolutions. Medium roster portraits now occupy 48px instead of 36px. Saved appearances unchanged.
- Inspected all 12 live roster images, plus the saved Mira card and editor on 4747. Evidence in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/spellSeats/ (roster-final.png, verifiedCard.png, verifiedPreview.png). No individual editor review for the other 11.
- Checked all 45 facial-hair choices with 9 clear frames in three views at walk contact and standing blink. Fixed a test crop that missed the one-row shift of tall hair. Final art rerun 86 passed, six other focused suites 61 passed, 11,460 outfit frames checked. Client build and both TypeScript projects passed.

### 2027-01-02 · Optical frames in motion
- Shared rig and cache now honor blinks during walk, run, sit, type and talk. Preserved authored half-lids and hid lash motion at the hinges. The default half-lid keeps the selected iris dye.
- Run node_modules/.bin/tsx scripts/check-face-combinations.ts to compare bare eyes with 54 hairstyles × 45 facial-hair choices × 10 optical frames. Passed 24,300 triples and 160,380 renders including bare controls. Front and both profiles checked for each triple. Other features and 28 pose frames rotated across the sweep, not exhaustively crossed.
- Inspected 72 sample sprites in ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/wardrobe-motion/poses.png. Seven focused suites passed 147 tests, 11,460 outfit frames passed, TypeScript and client build passed.

### 2027-01-02 · Headwear fit in motion
- Fitted novelty caps, separate edge-on headphone shells, directional bows and swinging pendants in the shared character and studio renderer.
- Run node_modules/.bin/tsx scripts/check-headwear-fit.ts for the run sweep. All 2,254 permitted non-optical combinations including bare controls passed in four directions and eight frames (72,128 renders). Checks cover head outline clearance and visible iris anchors. Inspected sample sheets at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/accessory-fit/pair.png (before above after).
- Seven focused suites passed 147 tests, 11,460 outfit frames checked, client build and TypeScript passed. Other poses were not exhaustively crossed.

### 2027-01-02 · Worker appearance, cabinet dialogs and contact reactions
- Worker overrides use the profile-qualified seat in NameStore. Reset restores the latest source roster. Older running hosts keep edits in this browser until saved with the updated server. No user service restart.
- Shared portrait optics now use the display grid. Hip, arm, handheld and headphone overlap checks cover 2,794 allowed pairs in four directions and 20 poses (447,040 rendered sprites including controls, rotating actions). The face sweep covered 24,300 triples and 160,380 renders. Outfit sweep covered 11,460 frames.
- In an isolated Chrome profile Mira's changed avatar matched after reload. HTTP and disk reload fixtures passed. Inspected the new frame, studio and bag at ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/pose-fit/ (verified.png, studio-390.png, kit-390.png and desktop views).
- 191 focused client and 26 focused server tests passed. TypeScript and both builds passed. Chrome checked the two dialogs at three viewport sizes, 24 spell previews, a right-click cast after panning and reduced motion. Impact motion checked with pose tests. No end-to-end assertion of a live worker falling in every venue. Simple rooms use text and effects only.

### 2027-01-02 · Room contact and worker refresh
- Restarted the city Node process under a transient user unit. The bridge stayed active. The live snapshot returned 12 agents including 10 workers with the server override capability. Browser-only edits remain visible until saved to the server.
- Room effects now use actor identities and the transform at draw time in workrooms, lounges, performances, galleries, trails, sports, cafés and aquatics. Aiming follows the actor to contact. Seated and swimming actors recoil without falling.
- TypeScript, client build, three locale inventories and 101 focused tests passed. Chrome visitor walkthrough passed in hotel, hall and HQ, including right-click and ignored Right Ctrl. Inspected ~/Projects/Qubit-City-Review/map-audit/verges/outdoor/contact/proof.png from an isolated canvas using the real room walker and guest sprite. One right-click produced a fall, reply and recovery. No live worker was edited. Individual reactions in every venue were not visually verified.

### 2027-01-02 · Activity reactions and eyewear
- Separated equipped timing from the previous cast in rooms and workspaces. Routed zoo visitors, table tennis, outdoor players, beach squads, track runners and stadium kits through the actor reaction painter. The map retains its own targeting and reduced motion rules.
- Shared the fine eyewear renderer across detail cards, isolated samples and resting bag previews. Visitor saves retain the randomized base look. Older saves fall back to the local seed.
- Client build, TypeScript, all three translation inventories and 212 tests across 19 files passed. Chrome visitor smoke passed with mock data on port 4747. Inspected nine frames and sampled outdoor impact poses in the isolated renderer sheet at Qubit-City-Review/map-audit/verges/outdoor/contact/activities/sheet.png. Individual live matches and real worker edits were not exercised.

### 2027-01-02 · Rider contact and crew portraits
- Set street contact before the first terrain pass. Project each recipient through the current camera before drawing a cast behind the rider. Retain the last painted targets during camera movement. Added fair, cyclist, fishing, jet ski, skipper and marina crew reactions and vest-centred picking for top-down boats.
- Mounted roster, speaker and profile portraits now refresh from the live agent index without replacing the panel. Bounded the portrait URL cache and fixed feed invalidation for look and kind.
- Passed 312 tests in 30 files, TypeScript, client build and three translation inventories. Chrome visitor walkthrough passed with mock data on port 4747. A separate Chrome fixture checked two portrait sizes, input focus and draft retention, plus 15 seated and rotating actor poses. Evidence in Qubit-City-Review/map-audit/verges/outdoor/contact/crew/crew.png. No live worker writes or exhaustive route checks.

### 2027-01-02 · Worker save, reload and reset
- Clear frames use the finer portrait raster at close zoom in the main street and room actor passes. The preview cache separates eyelid, costume, held item and seating variants. Sprite dimensions, feet and collision bounds are unchanged.
- The worker reset response includes only the original portrait fields alongside the success flag. A server edit supersedes a legacy browser look. The store merges appearance fields without replacing active work status.
- 413 tests across 32 files passed, including HTTP, model persistence, browser store and sprite tests. TypeScript, three locale inventories, client and server builds passed. The server bundle is 2.6 MB.
- Chrome exercised the actual character editor and HTTP handler with a temporary worker on loopback. Changed glasses, saved, reloaded and reset with no event stream. Saved and reloaded captures matched byte for byte, as did initial and restored captures. Evidence in Qubit-City-Review/map-audit/verges/outdoor/contact/worker (before, after, reload, reset PNGs and chrome.log). No live worker writes. Restarted the city service only and verified 12 agents including 10 editable workers on port 4747.

### 2027-01-02 · Jaw and collar alignment
- Removed the duplicate two-row skin extension below the head template. Tapered the final front and profile rows while retaining independent beard artwork, speech and foot anchors.
- Secondary streets read the saved visitor profile. Street windows use the current agent seed. Shared close-up character drawing now covers secondary streets, windows, metro, spectators and additional venue views.
- Compared four looks across six poses in Chrome using the actual sprite renderer. Evidence in Qubit-City-Review/map-audit/verges/outdoor/contact/jaw/compare.png. 356 tests in 34 files, TypeScript, locale checks and client build passed. Confirmed the local city serves the rebuilt index. The comparison is a controlled sprite sheet, not a live city capture.

### 2027-01-02 · Facial hair and glasses in motion
- Short bristles follow the jaw in front and profile. Removed the extra lip and skin strip that erased beard centres. Magnified rims stop above whiskers and preserve pixels painted over the face by subsequent pose layers.
- Inspected before.png and after.png in Qubit-City-Review/map-audit/verges/outdoor/contact/jaw/face using Chrome sprite captures across seven looks and eight pose/frame combinations. This isolates character rendering from live city lighting.
- 358 tests passed across 34 files including new collar and rim coverage. TypeScript, locale checks and client build passed. Confirmed the local city serves the rebuilt index.

### 2027-01-02 · Beard silhouettes in motion
- Reshaped front and profile beard and goatee patterns, shortened the tips as heads dip and softened the corners of resting mouths. Kept existing customization IDs.
- Compared 56 rendered views in cuts.png and trimmed.png under Qubit-City-Review/map-audit/verges/outdoor/contact/jaw/face. citynight.png records the rebuilt city with browser time set to night. Close facial comparisons use controlled sprite captures because city spectators appear at a distance.
- 359 tests passed across 34 files, including chest clearance during seated and sleeping frames. TypeScript, locale checks and client build passed. Confirmed port 4747 serves the rebuilt index.

### 2027-01-02 · Clear frames across portrait sizes
- Reserved the full centre eye column between the magnified rims. Lift the aperture before restoring foreground layers and leave native nose pixels open. Checked all nine frame styles in four avatar sizes using the UI component and CSS in Chrome (Qubit-City-Review/map-audit/verges/outdoor/contact/jaw/face/panel.png).
- Added pupil and blink coverage across four magnifications and three views. The gear test caught native bridge interference under curls during iteration. After repair 360 tests passed in 34 files. TypeScript, locale checks and the client build passed. Confirmed port 4747 serves the rebuilt index.

### 2027-01-02 · Outdoor furniture and visitor seating
- Linked outdoor seat positions, facing, depth and reservations to street layers and the park and sports projections. Added café aisles, kept airport approaches outside the terminal and restricted the visitor edit target near seats to its visible marker. Existing station and stadium controls keep their own behavior.
- In the seeded demo, scripts/check-city-furniture.cjs found 113 additional targets with 151 reachable positions. Desktop clicks and emulated phone taps sampled café, reading, street, terminal, garden and sideline locations with keyboard release. The harness sets the camera and starting location. The route audit covers all new positions, not pointer input on every seat.
- Local evidence in ~/Projects/Qubit-City-Review/map-audit/seating/ includes routes.json, 28.png, 27-touch.png, 2.png, 89.png and 101.png. Type checks, translations, client build and 383 tests across 25 focused town files passed.

### 2027-01-02 · Pool seating and outdoor reservations
- Shared the two banks of six pool chairs across art, picking and pedestrian routing. Visitors face the lanes. Errand detours check storefront and forest reservations before approaching. Seat targets show walking and seated states without painting over the player.
- In the seeded city demo, scripts/check-city-furniture.cjs checked 125 shared furniture targets and 163 positions for paths and DOM hit coverage at street scale on desktop and emulated mobile. The grid probe centres each target independently. Full arrivals, transparent targets and keyboard releases were sampled at both pool banks and the café on desktop and one pool seat on mobile. Evidence in ~/Projects/Qubit-City-Review/map-audit/seating/ includes pool, pooltouch, 113.png, 124.png and 117-touch.png. This count excludes legacy seating and stadium controls.
- Passed 385 focused tests across 25 files, type checks, translation checks and client build. Local port 4747 served the staged index.
