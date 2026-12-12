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
