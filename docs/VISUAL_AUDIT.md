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

## Repository addendum • commercial benchmark baseline f42735cd

Read against GDD, BLOCK, CHECKLIST and the revised reference pack. Code paths below are under client/src. The Office block study is a separate scene. Its historical captures cannot certify harbor behavior.

| System | Current implementation | Verified issue | Root cause | Proposed fix | Regression |
|---|---|---|---|---|---|
| World grid | art/character/render.ts CHAR_W/H and AX/AY are 24×34 and 12,31. art/town/worldStyle.ts grid uses TILE/2 | 16 native pixels differ from routing step | 2× plan and 4-plan-unit navigation samples | Preserve both conversions | worldStandards |
| Camera | art/town/projection.ts groundPitch 0.86 | elevations can hide rear walks | depth projected differently from height | respect rear limits | close and fit captures |
| Terrain | world/path/grid.ts WalkGrid | only blocked/free/seat | materials live outside routing | keep terrain checks separate | forestWalk, coastalWalk |
| Streets | ui/town/coast.ts streetSurface | paint alone cannot prove connectivity | path union separate from routing | test crossings and gate paths | streets |
| A* | ui/town/harbor.ts trace and routing.find | authored endpoints | four-unit grid | use existing gates | exact return trips |
| Footprints | art/town/blocks.ts planBlocks | parcel extends beyond walls | planting pockets | keep details on walls and flush ground | clearance |
| Depth | ui/town/harbor.ts layers.sort and map.ts foreground | mixed elevation and raw y comparisons | separate traffic and layer lists | keep additions on parent layer | street captures |
| Cache | ui/town/frontage.ts frontage | facade stored separately with two resolutions | overview cost | preserve dynamic windows and independent layer | frame budget |
| Doors | art/town/cityScale.ts entranceScale | 35 native vs minimum 38 | physical scale target | share benchmark adjustment between paint and animation | scale and entry |
| Interiors | world/visit/index.ts createVisitScene and ui/town/map.ts | separate scene lifetimes | store and camera handoff | preserve transitions | venue sweep |
| Identity | ui/town/map.ts crowd, passers and visitor | separate local actors | mixed rendering | preserve IDs | recall |
| Traffic | ui/town/vehicles.ts streetTraffic | independent sort | moving lanes | keep kerbs clear | traffic |
| Weather | world/render/daylight.ts and ui/town/frontage.ts paintWindows | night effects separate | window cutouts | avoid drawing over panes | day and light pass |
| Labels | ui/town/map.ts captions.sort | crowding | priority and viewport | no new DOM labels | live screenshots |
| Touch | ui/town/map.ts pointer handlers | inspection differs by pointer | no hover on touch | retain keyboard and touch | navigation |
| Performance | scripts/check-city-frame-budget.cjs | retained heap increased 20.2 to 28.1 MiB | cause unproven | compare same busy fixture | 60-session profile |

### Historical findings from BLOCK

1. PARTIALLY FIXED. harbor.ts mainland still uses rectangles, but planBlocks and frontage separate gate, setback and image.
2. PARTIALLY FIXED. coast.ts uses procedural layers. frontage.ts still rasterizes separate elevations at selected densities.
3. PARTIALLY FIXED. harbor.ts ground caches coast separately from layers. lotCourts still paints some vegetation onto terrain.
4. PARTIALLY FIXED. cityScale.person is one and projection compensates pitch. Local artwork still has independent transforms.
5. PARTIALLY FIXED. harbor.ts trace, excludeTraffic and WalkGrid keep A* constrained. Terrain and interior floors remain separate.
6. PARTIALLY FIXED. map.ts foreground interleaves vehicles and actors with layers. Ground decorations cannot all occlude independently.
7. PARTIALLY FIXED. map.ts frameDestination shares the map camera. Venue scenes retain separate lifetimes. Session continuity needs regression checks.
8. PARTIALLY FIXED. map.ts separates local visitors from sessions. Door buttons and projected art still have distinct bounds. No change to providers.

## Plaza survey at 583cba3a

- **FIXED** in the surveyed commercial block. Detached display bays retained absolute coordinates after their hosts moved. The bakery, studio and gallery now derive the shared baseline and side joint from the public lot. The clearance test covers each joint, and the walk-cell check covers the display bases.
- **PARTIALLY FIXED** for the skyline. HQ has a permanent stepped silhouette in normal play. The comparison at overview still shows an elongated split between mainland and resort. The regional composition remains open.
- **PRESENT** for secondary sightlines. In normal play, upper stories can hide traffic behind the buildings. Selection and following require separate checks from free camera use.

### Existing exteriors at 43c595cd

- **FIXED** in the desktop airport focus case. The label used the entrance anchor on an unusually wide lot. The new label offset clears the doorway and Enter still opens the terminal.
- **PARTIALLY FIXED** for street-level repetition. Civic columns, glazed airport halls and coastal shop walls have different construction. The repetitive resort spacing and exposed residential pavement remain visible in the [district comparisons](VISUAL_QA.md#existing-exteriors).
