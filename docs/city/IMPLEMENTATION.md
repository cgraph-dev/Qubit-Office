# City work by dependency

Read alongside CHECKLIST.md. Each open numbered requirement appears once here. A source link identifies where to work, never a passing result. Related acceptance journeys, drawings and behaviors share a row so one change can address several requirements. Unnumbered observations stay with their original workstreams. Paths start in client/src/ui/town.

## City movement and occupancy first

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| B1 B4 R13 P01 | `harbor.ts` `excursions.ts` `arrivals.ts` | Trace each entrance to its interior spawn, validate IDs and return to the same desk. |
| P02 D3 R14 | `gateQueue.ts` `yielding.ts` `loungeSeats.ts` | Check simultaneous table, corridor and shelf reservations and cleanup on interruption. |
| B2 C5 K03 | `cafeTrip.ts` `cafeFloor.ts` | Follow the downtown walk, seat handoff and return in both directions. |
| C4 P05 | `presence.ts` `recall.ts` | Observe a live work interruption including the handoff back to HQ. |
| B5 P06 I2 I3 | `map.ts` `wayfinder.ts` | Check search, narrow screens, keyboard return, agent portraits and follow across doors. |
| C1 P03 | `frontage.ts` `map.ts` | Compare reachable object cues with pointer and keyboard hit bounds at each scale. |
| D1 D2 D5 | `outings.ts` `performances.ts` `conversation.ts` | Match schedules to availability, check pose transitions, invitation and greeting responses. |
| D4 R15 R16 | `parcels.ts` `companions.ts` | Trace delivery and receipt, then check relationship updates on shared completion. |
| P04 C2 N4 N6 | `venueWorld.ts` `roomView.ts` `interior.ts` | Finish room traversal and two-person meeting flow across distinct floor plans. |
| C3 K01 | `desks.ts` `skyline.ts` | Check project filtering and agent selection against real Office rooms. |

## Regions and venue details

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M2 B3 | `architecture.ts` `windows.ts` | Compare all nine rooflines, sign clearance, window animation and pavement seams. |
| M3 M6 M7 K23 | `map.ts` `regional.ts` `biomes.ts` | Compare overview and street scale, district connections and outer paths. |
| F1 K10 | `mission.ts` `venueLife.ts` | Review council, dispatch and public services separately. |
| F2 K02 K04 | `residential.ts` `interior.ts` | Distinguish hotel service routes, homes, treehouse and rooftop activities. |
| F3 K11 K15 | `repertoire.ts` `streetLife.ts` | Review shop-specific fixtures, checkout and night district activity. |
| F4 K09 | `rescue.ts` `serviceBay.ts` | Connect patient arrival, staff areas and ward scenes. |
| F5 K05 K06 K07 K08 | `performances.ts` `interior.ts` | Check stage and studio cues, museum fossil gallery and separate learning spaces. |
| F6 K12 K13 | `desks.ts` `parcels.ts` | Compare finance, technology and logistics fixtures and work handoffs. |
| G1 G2 K16 R26 | `sports.ts` `match.ts` | Check possession, scoring, rebounds, spectator alignment and pool clipping. |
| G3 K19 R18 | `zoo.ts` `zooPath.ts` `sightings.ts` | Walk keeper and visitor paths, check feeding, photos and journal entries. |
| G4 K17 | `highlands.ts` `horticulture.ts` | Connect orchard and farm poses to paths and check the waterfall source. |
| G5 K18 R25 | `waterfront.ts` `beach.ts` `fishing.ts` | Compare tide, shore access and quiet fishing feedback. |
| H1 H2 K20 | `yardBreak.ts` `venueLife.ts` | Trace dusk path, cemetery garden and castle stair reveal. |
| H3 H4 K21 R20 R21 | `vaultGallery.ts` `vaultRoute.ts` | Trace puzzle, checkpoint and retreat paths from each chamber. |
| H5 R19 R22 | `sanctuary.ts` `guardianTurns.ts` | Check fantasy locations, second-phase cues and phoenix unlock. |
| R23 R24 | `relics.ts` | Check saved stack migration, cosmetic preview and cancellation. |
| L01 L02 | `interior.ts` `regional.ts` | Review Christmas placement in Office first, then hotel, shops, homes and plaza. |

## Streets, transport and presentation

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M4 P07 E1 E2 K22 R27 | `vehicles.ts` `driving.ts` `signals.ts` | Check turning views, queue clearance and pedestrian priority on the same roads. |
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
