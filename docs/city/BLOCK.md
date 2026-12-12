# Qubit City · Office block production test

December 13, 2026. This test takes priority over expanding the harbor. Keep the existing harbor available separately while evaluating the block.

## Audit before construction

1. The previous harbor uses 41 independent rectangles in client/src/ui/town/harbor.ts. A rectangle serves as both a destination and the full picture of a site.
2. coast.ts mixes a cropped nine-building sheet with architecture.ts, existing furniture, smaller façades and separately staged scenes. Their native densities differ.
3. Static imagery is cached on a 3600 × 2400 canvas. map.ts composites traffic, stages, characters and lighting on top. This loses the contact height of baked objects.
4. A 1200 × 800 layout doubles for display space, triples for the cache and divides by four for the walking grid. Independent sprite scaling changes the relative size of a person and a door.
5. The existing A* grid joins authored pavement lines around rectangles. It lacks terrain semantics, prop footprints and a link into the interior floor.
6. Promenade trees and actors share a baseline sort. Buildings, generic decoration and most vegetation do not. Roof projection is conflated with solid ground.
7. Fit-first overview, wheel, pinch, street focus and following use one camera. Venue clicks replace that camera with a stage and use another cast selection.
8. Preserve the existing sprite renderer, appearance seeds, animation clocks, A*, live store, selection, project filter, task controls, sidebar and original office.
9. Replace the harbor composition, arbitrary resizing, automatic cast substitution, opaque terrain cache and independent click rectangles in this test.
10. The references use one character scale, horizontal eaves, readable roof planes, façade depth, paved approaches and intentional open spaces. The harbor varies all of those between sites. More props or tinting cannot correct that.

## Art contract before production

- Use the existing 16 × 16 native tile and 24 × 34 character cell with feet at (12,31). World units are native pixels. One cell represents a standing person's ground space. One camera scale for everything. No resampling per asset.
- Elevated three-quarter view. Screen down is south. Horizontal eaves, parallel verticals and a visible receding roof with a front fascia. Draw top, front and recessed side surfaces explicitly. The station informs the raised entry, the teal hotel informs the window rhythm and the garden reference informs fences and planting. Keep the entry legible without a label.
- Exterior doors at least two tiles wide and 38 pixels tall. Floors 48 pixels high, one to two tiles of façade reveal above the lintel. Walkways at least two tiles wide. Mark stairs and a threshold. Furniture has a floor footprint and a walkable approach. Seats use their own contact points.
- Dark ink #293149, blue slate #495978, warm stone #e9d8b5, brick #ae5850, teal #287678, sky glass #8dc9dc, gold #efb95b. One-pixel outlines. Upper-left light, lower-right shadow in one subdued value. Use limited material clusters, deliberate brick seams, highlights on upper edges and restrained reflections. No noise blanket, gradients, bloom or photographic inserts.
- Reuse the directional character frames and native pose timing. Walk in cardinal directions at a constant world speed, idle on arrival, sit toward the desk. Reserve animation for moving people, door panels, leaves, flow and actual activity. Hide labels by default.
- Indoor walls have caps and front faces. Reuse exterior trim, interior wood and glass. Keep aisles between desks, a separate meeting area and a clear exit. A real session drives each assigned worker. Local pedestrians never represent provider activity.

## Architecture and gate

Build one block with typed cells, object footprints, front-edge sort keys and paired doors. Derive routing, draw positions and interaction tests from this data. Cache only the ground. Sort tall objects and characters together by their feet. Use nearest-neighbor views over one simulation. Retain the management application and let the user leave the test for the existing harbor or real office.

Before expansion capture street, district, overview and interior. Walk the crossing, try a blocked tile, pass behind a tree, enter, approach a desk and exit. Check the same visitor crosses the threshold. Compare the scenes with the references and record visual gaps separately from test results. No other district adopts this layout until review.

## Runtime evidence and visual gaps

The following are application captures from Chromium on December 13 using existing demo sessions. They do not prove a provider ran a task. They are documentation only. Production scenes load no city images.

| Capture | Reference applied | Assessment and next change |
|---|---|---|
| [Street](block/street.png) and [district](block/district.png) | Hotel frontage, civic station, market and town streets | Doors fit the character. The roof, flashing, upper bays, architrave, wall and entry stairs are separate code components. The central pediment needs a more distinctive emblem. Preserve visible roof detail at street scale on short displays. |
| [Overview](block/overview.png) and [tree](block/tree.png) | Residential gardens, playgrounds, curbs, benches, forest pond and waterfall | The same block and paths remain visible. Foliage and roof order pass the pixel probes. Improve the hard pond corners with connected bank and cliff tiles. The road still lacks delivery traffic. Keep these changes within this block. |
| [Interior](block/office.png) and [desks](block/desks.png) | Cubicles, separate meeting room, reception and tiled kitchen | Native Office character, desk, chair and shelving art now share ground scale. The office needs dividers, reception check-in and more legible object cues. Verify a seated worker can always be selected, including during a return walk. |
| [Meeting](block/meeting.png), [coffee](block/coffee.png) and [reading](block/library.png) | Classroom, library, café and service counter | The visitor approaches a chair, coffee counter and bookshelves. These are local poses. Paired conversations, prop return and queue handling remain open. |
| [Portrait](block/portrait.png) and [landscape](block/landscape.png) | Same world on compact screens | Entry and return worked at 390 × 844 and 844 × 390. Landscape crops the roof at close scale. Review framing after pinch support. |

Run from the standalone repository with CHROMIUM_PATH set to Chromium.

    npm run typecheck
    npm run i18n:check
    node_modules/.bin/vitest run client/src/ui/town/block
    node scripts/check-office-block.cjs http://127.0.0.1:4747/
    node scripts/check-city-traffic.cjs
    node scripts/check-city-map.cjs http://127.0.0.1:4747/

Set CITY_SHOTS to a **new temporary directory** for fresh desktop evidence. The block script uses reduced motion to isolate ambient changes during pixel comparisons. It checks a blocked road, each crossing tile, a tree canopy, roof occlusion, blocked footprint, paired doors, a desk approach, seating, coffee, reading, return, following and harbor access. Test normal motion separately. The traffic and city-map checks target the earlier harbor. They provide no evidence for P07 traffic in the block.

### Zoom measurements

In headless Chromium at 1440 × 940 on the local demo, dispatch one synthetic wheel event per animation frame for 60 frames. Reverse zoom every ten frames. Across three runs, the 95th percentile of synchronous event dispatch was 0.5, 0.3 and 0.4 ms. Mean frame intervals were 24.0, 23.4 and 24.0 ms. All three runs had a 33.4 ms 95th percentile frame interval, above the 16.7 ms budget for 60 fps. Profile rendering before adding more scenery. This exercise excludes physical input latency and leaves P10 open.

## Plan review and safeguards

- Defaulting to a distant overview conflicted with the intended game camera. Enter at street level. Frame changes must preserve position and never trigger a journey.
- Runtime sheet imports and individual sprite scaling contradicted the art direction. The block and harbor no longer load the landmark study. Preserve code-generated sprites, native contact points and a single transform. Keep the [full venue register](CHECKLIST.md#k--venue-art-and-interaction-briefs) with the seasonal and VFX briefs. Future sprites need matching drawing code and collision data.
- The old checklist mixed earlier harbor results with proposed world behavior. Keep the evidence scopes separate. No counts transfer automatically.
- The floor test exposed an isolated tile near the shelves. Move the plant into the dead corner and retain the exhaustive reachability check. Reject a map when one accessible cell cannot reach its portal.
- A door used to switch scenes too quickly to observe its arrival. Keep the threshold stop and test its outgoing and incoming tiles. Preserve position on mid-step retargeting.
- The shell covered the indoor header. The browser test now checks the header accepts pointer input. Short landscape screens use the available viewport.
- Desk visuals and room assignments have different lifetimes. Keep the six display positions separate from persistent business ownership. Disconnected and replay sessions must never be replaced with fictional staff.
- The named agent follow mode, agent-to-agent reservations, room migrations, animated turns, touch zoom, extended pan, memory and long-session measurements and full visual review remain open under [P01–P10](CHECKLIST.md#ten-required-capabilities-before-expansion).

Do not replicate the block across the city yet. Bring a crossing, the garden, an indoor meeting and a return to work through the above review before starting a second building.
