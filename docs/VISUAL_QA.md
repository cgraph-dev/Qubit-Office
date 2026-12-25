# Commercial benchmark and lighting review

Work branch `city/commercial-benchmark-dec25`, recoverable commercial baseline `f42735cd`, runtime build `5d9f2ce1`. Scope is the production Canvas renderer and demo sessions. No authenticated provider actions.

## Evidence

Local capture directory `~/Projects/Qubit-City-Review/commercial-dec25/`. Images remain outside the repository. Use CHROMIUM_PATH pointing to Chromium, the built client on 127.0.0.1 port 4747 and a fresh CITY_FRAMES output directory per capture.

|Artifact|Observation and limits|
|---|---|
|comparison.jpg|Left baseline and right initial commercial pass. The four roofs and entrances differ. The layout remains recognizable.|
|gallery/compact.png and final/compact.png|Four gallery levels crowded the northern curb. Three levels leave a strip of paving. The two planting rails stay attached.|
|districts.jpg and areas.jpg|See design/VISUAL_QUALITY_CHECKLIST.md for per-frame findings.|
|final/|37 fixed views via scripts/capture-city-atlas.cjs including overview, 17 positions at 0.7 and 1.65, compact HQ and an emissive diagnostic. This harness omits live UI and full ambient grading.|
|lights.jpg|Left main-rgFh8Abr with duplicate floating ornaments, right main-CUMWfZD9 with only attached trim. Rain at 23h. Occupants differ between captures.|
|rain-trim/|Four real camera pans, pointer entries, interior renders and returns on the final build. Visitor names can still approach the doors.|
|quiet/venues/ and rooms.jpg|49 venue captures from the preceding build. Four representative interiors inspected. The run was interrupted after capture, so no suite pass claimed.|
|sky-final/|Clear, rain and snow at 23h. 32 combinations each of labels, feed, motion, sparse mode and finder. This run spanned a rebuild. No assertion of final build coverage across all combinations.|

## Commands and outcomes

- `npm run build`, `npm run typecheck` and `npm run i18n:check` passed. Locale counts 4958 each in English, Spanish and French. Build reports configuration import warnings and a 2.6 MB server bundle warning.
- `npx vitest run client/src/ui/town client/src/art/town client/src/world/render client/src/world/city client/src/world/path client/src/world/visit --testTimeout=20000 --maxWorkers=4` passed 752 tests across 124 files. Includes every public gate to and from HQ, cardinal continuity and walkability. Grid accessibility alone cannot prove painted clearance.
- `CITY_HOUR=23 CITY_SKY=rain node scripts/check-commercial-block.cjs` passed on final build. Weather is set through the game preference. Seed 2 and ten mock sessions.
- `CITY_NIGHT=1 node scripts/check-city-frame-budget.cjs` passed on final build with 60 demo sessions at 1440 × 910. Map p95 was 30, 30 and 29 ms. Interior p95 was 21 ms. Peaks reached 54 and 76 ms. The gate is 50.5 ms at p95. Hidden stage stopped and resumed. Heap after collection grew from 19.7 to 26.9 MiB. A short run cannot exclude a leak.
- Earlier daytime benchmark p95 was 16.8, 16.7 and 16.7 ms outside and 33.4 ms inside. Do not compare directly with the night run.
- Earlier focused scripts check-city-follow, check-city-navigation, check-city-traffic, check-city-motion-weather, check-city-dungeon-resume and check-city-recall passed on intermediate builds. These covered follow, keyboard and touch, transit geometry, weather compositions, reload identity and recall. Repeat on the release candidate.

## Open

Awaiting district art review. Remaining risks include the rear HQ sightline, sidewalk clearance against rendered props, full biome and architectural migration, gesture timing, prolonged heap growth, animation ratings, listening tests and live provider parity. No release verdict.

## Forest, HQ and tram follow-up

Evidence directory `/home/trick/Projects/Qubit-City-Review/commercial-dec25`.

- At 18dea04d, `forest-hq.jpg` shows the connected plunge pool and restored HQ sightline in normal play. The deliberate tower inspection still obscures the block behind it. Touch hold, pan, pinch, cancellation and entry passed in Chromium. Sidebar follow, arrival, indoor follow, manual pan, reselection and waiting recall passed. See `htouch`, `touch.jpg` and `hfollow`.
- The atlas produced 89 frames at 960 × 540. Inspect `review.jpg` for 17 locations by daylight, after 550 ms, at night and in sunset rain. Every daylight pair changed, ranging from 15,039 to 270,375 pixels in `motion-delta.txt`. This measures image change across a scene. Individual animations still need review.
- A pine hid the west portal in `pixel-sweep/viaduct.png` despite passing the pixel checks. At 81d705c4, `pixel-after/viaduct.png` shows the track and portal unobstructed. Repeated fixed-time renders at 9808 × 2522 found zero holes and zero changed pixels for each combination of default, Christmas and Halloween with night strength 0, 0.5 and 1. The log `bridge-pixels` includes 1,308 tram samples and 1,332 corner checks.
- Final build and typecheck passed. The server bundle still warns at 2.6 MB. Vitest passed 754 tests across 124 files for town UI and art, rendering, city, path and visit. Logs are `bridge-build`, `bridge-types` and `bridge-tests`. The gesture and atlas runs preceded the last vegetation fix.

## 25 December • Plaza reconstruction, 583cba3a

The height-only study was reverted. Baseline 75380146, benchmark 583cba3a, local Chromium mock sessions, seed 2. Reviewed the fourteen ZIP boards. Compare [target](file:///home/trick/Projects/Qubit-City-Review/clearance/target.jpg), [before](file:///home/trick/Projects/Qubit-City-Review/clearance/old/core-0.7.png), [day](file:///home/trick/Projects/Qubit-City-Review/clearance/paired/core-0.7.png), [rain](file:///home/trick/Projects/Qubit-City-Review/clearance/paired/core-rain.png), [live and overview](file:///home/trick/Projects/Qubit-City-Review/clearance/paired/review.jpg). Fixed plan camera (670,370), zoom 0.7, hour 13, frame time 4. Live captures use the built client at 1800×980 with ten sessions. Source captures omit UI. Evidence root is /home/trick/Projects/Qubit-City-Review/clearance/paired.

- Composition and architecture 7/10, landmark identity 8/10. The normal view now has an asymmetric tower between the hotel and hospital, with the market under the fountain and the exchange across the bend. Moved the detached side bays onto the street wall and rechecked the three joints. Remaining concerns include narrow side wings and road visibility behind crowns. The city overview remains much flatter than board 01 outside the core.
- Glass and brass color 8/10 in the day crop. Night lighting 7/10. Rear lighting needs more checks with concurrent weather. The clock, atom, ticker and market roof differentiate addresses but the window rhythm repeats. Readability 7/10 in the live crop where activity UI can cover the lower frontage. No other category or district certified.
- Built client and server, npm run typecheck and 757 tests across 124 files passed in the town, town art, world render, city, path and visit suites. All surveyed public gate round trips use the production walk grid. Coverage includes sidewalk shelter clearance, cycling routes and commercial reveal zones. The new door width expectation reflects the wider arcade. Replaced the previous Tech Hub and Arcade marquee checks for removed display-case geometry with checks on the active podiums.
- Night demo at 1440×910, 60 sessions, seed 2. See paired/perf and old/perf. Map median 16 ms. Map p95 31/32/30 ms vs 30/30/29 ms before. Interior p95 26 ms vs 20 ms. Heap 19.9 to 27.2 MB, hidden task time 501 ms. No browser errors. One run cannot establish sustained performance.
- Earlier iteration 5378c518 passed check-city-hq-touch and check-city-follow. See clearance/new/touch/hold.png. Touch hold projects far above the lobby. Final mobile coverage and device matrix remain open.
- Repeated the interrupted live test at 23:00 with rain. scripts/check-commercial-block.cjs exited 0 after real pointer entry, venue identity, visible room and return for Exchange, Market, Tech Hub and Arcade. Inspected [all eight views](file:///home/trick/Projects/Qubit-City-Review/clearance/paired/doors.jpg). No page errors. This verifies those four interactions in demo mode.

### Commercial sightlines at 544ce644

Local evidence under [terraces](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/). The [target crop](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/ref.jpg) comes from the owner's ZIP. [Matched comparison](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/comparison.png) shows the prior render, current render and current night view, in that order. These are isolated renderer captures. The crossing north of QX and the lane above FX are visible. [Close views](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/detail.jpg) show the vault, planted terraces and canopies.

- Architecture 7/10, composition 6/10. The stepped wings, vault, arches, roof gardens and bakery now have distinct profiles. Recapture still shows shallow side walls and too much open paving relative to the reference. No district approval.
- Readability 8/10 in [six live focus views](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/keyboard.jpg). In the 1800×980 demo, keyboard focus placed all six hit areas above Activity. The lowest bottom was 685.5 px with Activity starting at 770 px. Manual pan can still place scenery behind the panel.
- Interaction feedback 8/10 for [four entrances](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/rooms.jpg). At 23:00 in rain the walkthrough clicked each public doorway, checked the venue identity and visible interior and returned. No page errors. Other categories unscored.
- npm run build and typecheck passed. Vite reported extensionless imports and esbuild flagged the 2.6 MB server bundle. Live main-D5XWkFVV.js matched the build. Vitest passed 759 tests in 124 files across town UI and art, rendering, city, path and visit. Logs and focus.cjs are in the evidence directory.
- [Portrait touch captures](file:///home/trick/Projects/Qubit-City-Review/clearance/terraces/mobile.jpg) show the overview, hold, pan and office. HQ hold, pan, pinch, cancellation and tap passed. Follow passed sidebar, yard, interior, drag, reselect and waiting recall. The combined shell stopped with 143 during follow and again during profiling. Both checks finished on retry.
- Final isolated night frame probe recorded map p95 29/30/31 ms and interior p95 21 ms. Max 48 ms across the samples. Heap 19.9 to 26.9 MB and hidden task time 467 ms, no page errors. This is a short demo sample. Sustained performance, landscape mobile and exhaustive combinations remain open.

### West plaza and office returns at 79c94f64

Reopened the ZIP with SHA-256 matching the master prompt. Reviewed [all 14 boards](file:///home/trick/Projects/Qubit-City-Review/clearance/blocks/refs.jpg). Board 01 has a deeper ring around the fountain than the prior build. The current [comparison](file:///home/trick/Projects/Qubit-City-Review/clearance/joins/comparison.png) shows 544ce644, current day and current night with the same production renderer camera. The [first iteration](file:///home/trick/Projects/Qubit-City-Review/clearance/blocks/core-0.7.png) exposed triangular gaps and stripes below the return walls. Replaced these with continuous roof decks and recessed glazing. [Overview and detail](file:///home/trick/Projects/Qubit-City-Review/clearance/joins/review.jpg) still show a much wider, less dense island than the target.

- Architecture 8/10 for visible side planes and distinct shop podiums. Composition 7/10 for better framing around the fountain with incomplete traffic sightlines behind the Bank. The narrow tower still occludes part of the street. The geometry test covers the tunnel and fountain approaches and the reveal trigger, not continuous traffic visibility.
- Readability 8/10 for [keyboard framing](file:///home/trick/Projects/Qubit-City-Review/clearance/joins/live.jpg) at 1800×980, seed 2 and 10 demo sessions. All eight targets ended above the Activity panel. Interaction feedback 8/10 for [four rainy-night entries and returns](file:///home/trick/Projects/Qubit-City-Review/clearance/joins/rooms.jpg). Exchange, Market, Tech Hub and Arcade each entered the expected room. [HQ portrait touch](file:///home/trick/Projects/Qubit-City-Review/clearance/joins/mobile.jpg) passed hold, pan, pinch, cancellation and tap. Follow passed sidebar, yard, interior, drag, reselect and waiting recall. Remaining combinations and live providers unverified.
- Production build and typecheck passed. Vite warned about extensionless imports and esbuild flagged the 2.6 MB server bundle. Served main-zYPw_wdB.js matched the build. Vitest passed 760 tests in 124 files across town UI, town art, world rendering, city, paths and visits. Logs in [joins](file:///home/trick/Projects/Qubit-City-Review/clearance/joins/).
- First profile shell stopped with 143. Standalone retry passed with night map p95 30/32/30 ms and interior 25 ms versus 29/30/31 and 21 ms on 544ce644. Peak frame 65 ms. Heap 20.5 to 26.9 MB, hidden task 482 ms. No page errors. Short sample only. Owner requested benchmark revision before rollout.

### Commercial light and materials at 00d50937

The owner scored the prior benchmark 6/10 and requested revision before rollout. [Same camera comparison](file:///home/trick/Projects/Qubit-City-Review/clearance/optics/atrium/comparison.png) shows the starting point, revised daylight and rain. [Morning, night and wider views](file:///home/trick/Projects/Qubit-City-Review/clearance/optics/atrium/review.jpg) show the remaining density gap against [the reference boards](file:///home/trick/Projects/Qubit-City-Review/clearance/blocks/refs.jpg). These scores are internal observations only.

- Composition 7/10. Low copper galleries at cbfd5223 restore the view past the Bank. The district still has broad gaps between groups of buildings.
- Lighting and materials 7/10. At f606a018 stepped shadows respond to sun and cloud cover. The wet pavement samples the storefronts below traffic. The glass uses a stylized skyline, so it cannot reproduce every opposite building. At 00d50937 the brass fanlights and specimen cabinets separate HQ from the Lab at street zoom. The doors still share a silhouette.
- Readability 8/10. [Eight keyboard targets](file:///home/trick/Projects/Qubit-City-Review/clearance/optics/atrium/live.jpg) cleared Activity at 1800×980 with seed 2 and ten demo sessions. Interaction 8/10. [Pointer entries and returns](file:///home/trick/Projects/Qubit-City-Review/clearance/optics/atrium/rooms.jpg) passed for Exchange, Market, Lab and Arcade in night rain and Bank and Café in reduced motion. [Portrait HQ](file:///home/trick/Projects/Qubit-City-Review/clearance/optics/atrium/mobile.jpg) passed hold, pan, pinch, cancellation and tap.
- [Run logs](file:///home/trick/Projects/Qubit-City-Review/clearance/optics/atrium/) include build, types, tests, render, focuslog, doorslog, westlog and touchlog. Production build and typecheck passed. Served main-CYryH8z4.js matched the build. Extensionless import and 2.6 MB server bundle warnings remain. Vitest passed 762 tests in 124 files for town UI and art, world rendering, city, paths and visits.
- Agent follow passed sidebar, yard, interior, drag, reselect and waiting recall. Night frame budget passed twice with no page errors. Map p95 was 27/29/36 ms then 37/34/30 ms compared with 30/32/30 ms previously. Interior p95 was 23 then 19 ms. The 189 ms map peak did not recur on repeat, but map and interior peaks still reached 83 and 101 ms. Heap moved from 20.9 to 27.7 MB then 19.7 to 27.2 MB. Hidden task times were 470 and 504 ms. These short runs leave sustained performance, occasional hitches and hardware coverage open.
