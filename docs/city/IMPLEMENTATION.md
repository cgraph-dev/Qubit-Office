# City work by dependency

Read alongside CHECKLIST.md. Each open numbered requirement appears once here. A source link identifies where to work, never a passing result. Related acceptance journeys, drawings and behaviors share a row so one change can address several requirements. Unnumbered observations stay with their original workstreams. Paths start in client/src/ui/town.

## City movement and occupancy first

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| R13 | `harbor.ts` `excursions.ts` `arrivals.ts` | Trace each entrance to its interior spawn, validate IDs and return to the same desk. |
| P05 | `presence.ts` `recall.ts` | Observe a live work interruption including the handoff back to HQ. |
| I3 | `map.ts` `wayfinder.ts` | Verify spoken names and focus through search, portrait selection, entry and keyboard return with a screen reader. |
| D2 | `outings.ts` `performances.ts` `conversation.ts` | Match schedules to availability, check pose transitions, invitation and greeting responses. |
| C2 N4 N6 | `venueWorld.ts` `roomView.ts` `interior.ts` | Carry session identity and object reservations across distinct floor plans. Let the Office planner own special activities as well as workroom breaks. |
| C3 | `desks.ts` `skyline.ts` | Check project filtering and agent selection against real Office rooms. |

## Regions and venue details

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M6 M7 K23 | `map.ts` `regional.ts` `biomes.ts` | Compare overview and street scale, district connections and outer paths. |
| F1 | `mission.ts` `venueLife.ts` | Separate the postal, library and courthouse facilities from their host buildings. |

## Streets, transport and presentation

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| K22 | `vehicles.ts` `driving.ts` `signals.ts` | Check turning views, queue clearance and pedestrian priority on the same roads. |
| I6 | `weather.ts` `effects.ts` | Check quiet alternatives, event timing and sound controls. |
| I1 I4 | `town.css` `pixel.ts` | Compare dashboard tokens, asset metadata, preview and invalid asset handling. |

## Deferred review and business

| Requirements | Source | Remaining decision or check |
| --- | --- | --- |
| M8 M9 N5 L04 P10 | `projection.ts` `map.ts` | Capture matched street, interior, seasonal and device views after implementation. |
| J1 J2 J3 J4 J5 | `map.ts` `presence.ts` | Run reachability, load, reconnect, migration and timing matrix at workstream freeze. |
| P09 | `business.ts` `companies.ts` | After core Qubit work, check project assignment continuity and cost isolation. |
