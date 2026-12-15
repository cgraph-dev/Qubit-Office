# City work by dependency

Read alongside CHECKLIST.md. Each open numbered requirement appears once here. A source link identifies where to work, never a passing result. Related acceptance journeys, drawings and behaviors share a row so one change can address several requirements. Unnumbered observations stay with their original workstreams. Paths start in client/src/ui/town.

## City movement and occupancy first

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| B4 R13 | `harbor.ts` `excursions.ts` `arrivals.ts` | Trace each entrance to its interior spawn, validate IDs and return to the same desk. |
| B2 | `cafeTrip.ts` `cafeFloor.ts` | Follow the downtown walk, seat handoff and return in both directions. |
| C4 P05 | `presence.ts` `recall.ts` | Observe a live work interruption including the handoff back to HQ. |
| B5 P06 I2 I3 | `map.ts` `wayfinder.ts` | Check search, narrow screens, keyboard return, agent portraits and follow across doors. |
| C1 | `frontage.ts` `map.ts` | Compare reachable object cues with pointer and keyboard hit bounds at each scale. |
| D1 D2 | `outings.ts` `performances.ts` `conversation.ts` | Match schedules to availability, check pose transitions, invitation and greeting responses. |
| D4 | `parcels.ts` `companions.ts` | Trace delivery and receipt, then check relationship updates on shared completion. |
| C2 N4 N6 | `venueWorld.ts` `roomView.ts` `interior.ts` | Carry session identity and object reservations across distinct floor plans. Let the Office planner own special activities as well as workroom breaks. |
| C3 K01 | `desks.ts` `skyline.ts` | Check project filtering and agent selection against real Office rooms. |

## Regions and venue details

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M3 M6 M7 K23 | `map.ts` `regional.ts` `biomes.ts` | Compare overview and street scale, district connections and outer paths. |
| F1 | `mission.ts` `venueLife.ts` | Separate the postal, library and courthouse facilities from their host buildings. |
| K15 | `repertoire.ts` `streetLife.ts` | Review shop-specific fixtures, checkout and night district activity. |
| G2 K16 | `sports.ts` `match.ts` | Check possession, scoring, rebounds, spectator alignment and pool clipping. |
| G4 K17 | `highlands.ts` `horticulture.ts` | Connect orchard and farm poses to paths and check the waterfall source. |
| G5 K18 | `waterfront.ts` `beach.ts` `fishing.ts` | Compare tide, shore access and quiet fishing feedback. |
| H1 | `yardBreak.ts` `venueLife.ts` | Trace dusk path, cemetery garden and castle stair reveal. |
| H3 | `vaultGallery.ts` `vaultRoute.ts` | Trace puzzle, checkpoint and retreat paths from each chamber. |

## Streets, transport and presentation

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M4 P07 E2 K22 R27 | `vehicles.ts` `driving.ts` `signals.ts` | Check turning views, queue clearance and pedestrian priority on the same roads. |
| E3 E5 | `dispatch.ts` `flight.ts` `yacht.ts` | Finish service stops, dynamic calls, taxiing and transfer timing. |
| E4 M5 K14 | `metro.ts` `transit.ts` `rollingStock.ts` | Follow one transfer through platform gates and compare tunnel perspective. |
| P08 I6 I7 | `weather.ts` `effects.ts` | Check quiet alternatives, event timing and sound controls. |
| I1 I4 I5 L03 | `town.css` `pixel.ts` | Compare dashboard tokens, asset metadata, preview and invalid asset handling. |

## Deferred review and business

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M8 M9 N5 L04 P10 | `projection.ts` `map.ts` | Capture matched street, interior, seasonal and device views after implementation. |
| J1 J2 J3 J4 J5 | `map.ts` `presence.ts` | Run reachability, load, reconnect, migration and timing matrix at workstream freeze. |
| P09 | `business.ts` `companies.ts` | After core Qubit work, check project assignment continuity and cost isolation. |
