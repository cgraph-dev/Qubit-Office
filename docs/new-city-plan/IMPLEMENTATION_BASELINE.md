# Qubit City implementation baseline

Date: 2026-12-22

## Architecture

- The city map is rendered by `client/src/ui/town/harbor.ts` and composed from terrain, coast, district, geography, sidewalk and vehicle modules.
- Building footprints and destination doors are defined in `client/src/ui/town/harbor.ts` and `client/src/ui/town/eastLots.ts`.
- Street centerlines and rail portals are defined in `client/src/ui/town/geography.ts`. Expansion and airport approaches live in `client/src/ui/town/expansion.ts` and `client/src/ui/town/districtGround.ts`.
- Walkability is rasterized from the same centerlines by `client/src/ui/town/pavement.ts` and `client/src/ui/town/harbor.ts`.
- Rendering layers are composed by `client/src/ui/town/coast.ts`, `client/src/ui/town/sidewalks.ts`, `client/src/ui/town/streetMaterials.ts`, terrain modules and the town renderer.
- Street traffic, scheduled buses, fire response and cargo are controlled by `client/src/ui/town/yielding.ts`, `transit.ts`, `dispatch.ts` and `diversions.ts`.
- Rail and tram primitives are defined by `client/src/ui/town/railSchedule.ts`, `journeys.ts`, `rollingStock.ts` and the rail portals in `geography.ts`.
- Room interiors are rendered by the world renderer and venue modules. This pass preserves those interiors.

## Existing evidence before this implementation pass

- Geography scan covered 38 paths, 49 sites and 66 footprints.
- Street checks covered 224 panning frames, 11 asphalt samples and nine landmark doors.
- Existing city captures are stored under `~/Projects/Qubit-City-Review`.
- The masterplan evidence gallery is `~/Projects/Qubit-City-Review/masterplan/index.html`.

## Known baseline limitations

- A distinct through-tram line from central station to airport and beach was not present in the baseline.
- The artwork inventory still contains shared vegetation, animal and structural drawing primitives.
- Sustained long-duration performance and owner visual approval require separate gates.
