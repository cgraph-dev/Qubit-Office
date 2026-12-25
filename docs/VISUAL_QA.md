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
