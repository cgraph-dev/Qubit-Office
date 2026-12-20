# Instructions for AI agents consuming this package

1. Read `README.md`, then `ASSET_MANIFEST.md`.
2. Treat `images/CITY_MAP_OVERVIEW.webp` as the only authoritative depiction of the user's current city.
3. Read the matching `images/<EXACT_BASENAME>.md` sidecar before interpreting any image.
4. Use `CITY_DESIGN_AUDIT.md` for broad issues, `ROAD_NETWORK_AUDIT.md` for connectivity, and `MASTERPLAN_AND_FEATURE_IDEAS.md` for proposed additions.
5. Do not claim a road is disconnected or connected with certainty from this screenshot alone. Classify it as a visual concern until the editor/pathfinding graph confirms it.
6. Preserve district identity and irregular coastline. Avoid redesigning the whole city into a uniform grid.
7. When proposing changes, state the target district, problem, recommended change, and validation test.
