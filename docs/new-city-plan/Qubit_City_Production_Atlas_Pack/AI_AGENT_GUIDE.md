# Qubit City — Production Atlas Handoff for AI Agents

## Read first
1. `README.md`
2. `SPRITE_ASSET_CATALOG.md`
3. `atlases/*.md` sidecars
4. `asset_catalog.json` (if present)

## What is actually included
The `atlases/` directory contains generated visual category-overview images. They are useful for art direction and asset coverage. They are **not** yet individual production-ready sprites or engine-ready uniform-grid atlases.

## Required production pipeline
- Create one isolated sprite per file with transparent background.
- Keep a consistent isometric camera, scale, light direction, and contact-shadow style.
- Buildings: record footprint, entrance edge, anchor/pivot, occlusion height, collision bounds, and service access.
- Roads: create a connection-mask set for straight, curves, T, four-way, roundabout, crossings, bridges, ramps, and transitions. Validate every neighbor combination.
- Furniture/props: define tile footprint, anchor, interaction point, and collision.
- Vegetation: provide size variants and seasonal variants; avoid blocking road/building entrances.
- Vehicles: provide 8-way orientations or a documented heading system; include animation states where needed.
- Animals/people: provide scale, facing directions, idle/walk frames, and interaction bounds.
- Halloween and Christmas: use separate theme variants and keep base-game assets unchanged.
- Export per-sprite PNGs, a machine-readable atlas manifest (JSON), and a sidecar metadata file for each asset.
- Validate alpha edges, sprite bounds, pivots, mipmaps, readability at game zoom, and actual engine import.

## Naming
Use the stable IDs in `SPRITE_ASSET_CATALOG.md`. Export names should be:
`<asset_id>_<variant>_<direction>_<state>.png`
Omit fields that do not apply. Examples:
- `buildings_residential_small_house_base_NE.png`
- `roads_infrastructure_road_curve_left_base.png`
- `vehicles_transport_city_bus_blue_E.png`
- `christmas_christmas_tree_large_lit_idle.png`

## Status labels
Use `reference_only`, `planned`, `generated_unvalidated`, `validated`, and `in_game_approved`. Never mark a sprite as engine-ready until it has been checked in the target game engine.
