# Qubit City plan review

Reviewed on 2026-12-20.

## Imported sources

The two supplied archives were extracted into this folder without renaming or
flattening their contents.

- `Qubit_City_Design_Package/` came from
  `Qubit_City_Design_Audit_and_Assets.zip`.
- `Qubit_City_Production_Atlas_Pack/` came from
  `Qubit_City_Production_Atlas_Pack.zip`.

The Downloads folder did not contain a file named
`Qubit_City_Production_Atlas_Pack (2).zip`. The available atlas archive was used
and its SHA-256 is recorded below.

| Source | SHA-256 |
| --- | --- |
| `Qubit_City_Design_Audit_and_Assets.zip` | `59475008904646a2a66934bcb8db79afd7034336584cafd05506b3293809b1c9` |
| `Qubit_City_Production_Atlas_Pack.zip` | `121f1a66d222abdfd35cd55738a25efba6918874d04a144c9aaf285b9cf5d1eb` |

The extracted package contains 26 files and is approximately 22 MB.

## What the design audit says

The audit preserves the existing island silhouette and district identity. Its
main recommendation is to make the current city function as a coherent system.
The priority order is:

1. Validate road-node connectivity and access in the editor.
2. Establish primary, collector, local, and pedestrian route classes.
3. Repair airport, station, harbor, island, attraction, emergency, and service access.
4. Add buffers between incompatible land uses.
5. Improve alpine-to-forest transitions, coast variety, elevation cues, and labels.
6. Add new transport, utility, civic, tourism, and resilience systems after the network is stable.

The road audit explicitly treats visual contact as unproven connectivity. It
requires pathfinding, collision, lane direction, turning radius, and live
vehicle tests before road geometry is changed.

## What the masterplan adds

The masterplan keeps the northwest recreation area, west culture cluster, civic
core, downtown, northern alpine zone, airport, eastern mixed-use and
entertainment districts, southern waterfront, south services, and Billionaire
Island. Proposed additions include a transit hub, airport loop, ferry route,
waterfront promenade, utility systems, university, stadium, logistics zone,
mountain visitor center, coastal flood measures, and emergency routes.

District rules call for pedestrian-first plazas, separated freight and visitor
traffic, managed nightlife frontage, farm buffers, a secure prison edge, and
deliberate ferry or bridge treatment for Billionaire Island.

## Asset pack assessment

The production atlas catalog defines 315 stable asset IDs across buildings,
roads, traffic equipment, vehicles, furniture, nature, and themed variants.
The three atlas PNGs are category-overview illustrations. The package itself
states that they are reference-only. They are not isolated transparent sprites,
uniform-grid atlases, or engine-ready exports.

The required production pipeline is therefore:

- isolate one transparent sprite per file;
- preserve a consistent camera, scale, light direction, pivot, and contact shadow;
- define road connection masks and validate all neighbor combinations;
- record footprints, interaction points, collision, seasonal variants, and
  animation states;
- export per-sprite PNGs, sidecar metadata, and a machine-readable manifest;
- validate alpha edges, mipmaps, readability, and engine import.

## Current Qubit City implementation alignment

The current Office source already has a terrain material path, animated grass,
sand and road effects, water specular effects, volumetric tree shading, and a
generated terrain atlas loaded by the harbor preparation path. Those changes
address part of the visual polish section of the audit.

The imported plans do not prove that the following are complete:

- a road-node graph export and pathfinding verification;
- vehicle and pedestrian access tests for every listed destination;
- the proposed district changes and new city systems;
- isolated production sprites from the supplied overview atlases;
- per-sprite metadata, connection masks, and engine approval.

## Actionable next sequence

### P0 — Evidence before geometry

- Inventory the existing road and junction data from source.
- Map each audit destination to its actual entrance, route, and collision data.
- Add a focused editor/test report for false connections, tight turns, single
  access routes, and emergency access.

### P1 — Network and readability

- Establish route classes without flattening the island into a uniform grid.
- Resolve the civic and downtown junction clusters.
- Add explicit airport, station, harbor, beach, market, fire, hospital, and
  island access rules.
- Reduce label overlap and standardize road and sidewalk widths by class.

### P2 — Terrain and public realm

- Layer alpine, foothill, temperate, urban, and coast transitions.
- Improve shoreline variety, promenades, breakwaters, drainage, and flood cues.
- Apply district-specific street furniture and planting while retaining the
  current room interiors.

### P3 — Asset production

- Treat the imported atlas PNGs as art direction references.
- Generate isolated assets by category with metadata and connection masks.
- Validate each asset at full-map and close zoom before replacing live sprites.

## Scope decision

This import and review covers the city map, terrain, roads, lots, landmarks,
and asset pipeline. Interior room redesign is outside this review and was not
changed.

## Ultimate handbook control

`QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md` is now the controlling product
handbook for implementation. Its 83 checklist IDs are mirrored in
`IMPLEMENTATION_STATUS.md`. The strict gate command is
`npm run city:ultimate-check -- --run-gates`.

The initial baseline has two items in progress, A01 and A03. The other 81
items remain `NOT_STARTED`. This is intentional. The handbook requires live
evidence before a phase can be marked complete.

## Source reading order

For future work, read the design package `README.md` and `ASSET_MANIFEST.md`
first, then `CITY_DESIGN_AUDIT.md`, `ROAD_NETWORK_AUDIT.md`, and
`MASTERPLAN_AND_FEATURE_IDEAS.md`. For atlas work, read `README.md`,
`SPRITE_ASSET_CATALOG.md`, the atlas sidecars, and `AI_AGENT_GUIDE.md`.
