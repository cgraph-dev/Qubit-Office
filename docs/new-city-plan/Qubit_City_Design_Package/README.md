# Qubit City Island — Design Review Package

This package contains a visual audit, road-network review, masterplan ideas, QA checklist, and the image references used to identify the map and generated sprite sheets.

## Start here
1. Read `CITY_DESIGN_AUDIT.md` for the complete review.
2. Read `ROAD_NETWORK_AUDIT.md` for route hierarchy and connectivity validation.
3. Read `MASTERPLAN_AND_FEATURE_IDEAS.md` for district planning and additions.
4. Use `IMPLEMENTATION_CHECKLIST.md` to track changes and editor tests.
5. Read `ASSET_MANIFEST.md` before using the images.

## Image naming convention
Every image has a matching Markdown sidecar with the exact same base filename. Example:
- `images/CITY_MAP_OVERVIEW.webp`
- `images/CITY_MAP_OVERVIEW.md`

The sidecar describes what the image is, whether it is an original user map or generated concept/reference art, and how an AI agent should use it. The exact filenames are also repeated in the audit documents so an agent can resolve references without guessing.

## Important source-of-truth rules for AI agents
- `images/CITY_MAP_OVERVIEW.webp` is the user's actual city screenshot and is the source of truth for current layout.
- The sprite sheets are generated visual asset references, not proof of the current in-game art pipeline or tile dimensions.
- `images/CITY_LAYOUT_CONCEPT_REFERENCE.png` is generated inspiration only. Do not treat its layout as the user's existing map.
- Do not infer exact road connectivity from visual contact alone. Verify road nodes/pathfinding in the editor.
- Do not overwrite or replace the original map screenshot.
- Treat all coordinates and location descriptions as approximate visual references.

## Scope and limitation
The review is based on one 2048 × 801 screenshot. It can identify visual risks and planning opportunities, but cannot confirm internal road graph connections, one-way directions, collision, pathfinding, exact elevation, or actual building entrances.
