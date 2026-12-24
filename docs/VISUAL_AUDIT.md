# Exterior audit • 25 December

At c2bf20bf the game renders a Canvas 2D world. The Vite client combines authored streets and parcels with procedural layers. The production view and the isolated renderer require separate checks.

| Boundary | Finding | Change and risk |
| --- | --- | --- |
| art/town/surfaces and ui/town/coast | Promenade pattern size differs from city paving. Local origins reset texture phase. Lot boundaries can interrupt through paving. | Use one HQ grid, world ownership and material compatibility. Preserve water cutouts. |
| geography, coast and roadMarkings | Carriageway, walk envelope and stripe dimensions are independently specified. A wider road can bury a crossing. | Derive strokes from the same profiles as markings. Check access roads separately. |
| harbor, expansion and frontage | Coordinates double at the public API. Lot widths include landscaping. Upright facades require pitch compensation. | Derive lots before projection. Preserve door IDs and agent paths. |
| map and facadeLights | Actors and buildings sort by foot depth. Expanding silhouettes risks hiding agents and shifting illuminated windows. | Preserve base anchors and verify both skyline modes. |
| architecture and forecourt | Authored art shares HQ details but treats frontage depth independently. | Zone lots, reserve circulation and fit details to the remaining space. |
| map camera | Zoom changes smoothing and available label space. | Review close and fit views and test the actual bundle. |

A controlled capture does not exercise pointer handling, runtime state or DOM overlays. Compare it with the running client before accepting any migration.
