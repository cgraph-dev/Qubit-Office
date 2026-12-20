# Qubit City Production Atlas Pack

This package gathers the newly generated visual atlas references and the stable asset naming catalog for Qubit City.

## Included
- `atlases/`: generated category overview images, each with a matching same-basename Markdown sidecar.
- `SPRITE_ASSET_CATALOG.md`: stable asset IDs and suggested export names.
- `asset_catalog.json`: machine-readable planned asset inventory, when available.
- `AI_AGENT_GUIDE.md`: handoff instructions for coding/asset agents.
- `ASSET_MANIFEST.md`: index of all included atlas images.

## Important production limitation
The generated images are composed category-overview illustrations. They contain labels, panels, and assets at mixed scales. They are not yet hundreds of individually isolated transparent PNG sprites or clean uniform-grid sprite sheets. They should be treated as visual references, not dropped directly into a game engine or automatically sliced without manual validation.

The next production step is to generate isolated transparent sprites by category, define exact canvas sizes and pivots, validate road connection masks and building footprints, and export a machine-readable atlas manifest.
