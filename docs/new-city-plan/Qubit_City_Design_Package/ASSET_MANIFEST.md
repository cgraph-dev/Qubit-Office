# Asset manifest

All image paths below are relative to this package root. Each image has a Markdown sidecar with the exact same basename.

| Image file | Sidecar | Classification | Intended use |
|---|---|---|---|
| `images/CITY_MAP_OVERVIEW.webp` | `images/CITY_MAP_OVERVIEW.md` | Original user-provided map screenshot | Source of truth for current map layout and audit |
| `images/SPRITE_SHEET_01_STYLIZED_FLOORS_VEGETATION.png` | `images/SPRITE_SHEET_01_STYLIZED_FLOORS_VEGETATION.md` | Generated asset sheet | Earlier stylized floor/vegetation reference |
| `images/SPRITE_SHEET_02_REALISTIC_FLOORS_VEGETATION.png` | `images/SPRITE_SHEET_02_REALISTIC_FLOORS_VEGETATION.md` | Generated asset sheet | More realistic, 3D-inspired floor/vegetation reference |
| `images/CITY_LAYOUT_CONCEPT_REFERENCE.png` | `images/CITY_LAYOUT_CONCEPT_REFERENCE.md` | Generated concept image | Broad city-layout and visual inspiration only |

## AI-agent image resolution rule
When a document references an image, use the exact relative path and filename shown. Do not substitute similarly named files. The matching sidecar is the metadata/caption for that image. If a referenced image is missing, report it as missing instead of guessing.
