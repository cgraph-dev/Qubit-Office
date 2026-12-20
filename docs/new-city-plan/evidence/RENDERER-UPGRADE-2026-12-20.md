# Exterior renderer upgrade

Date: 2026-12-20

## Implemented

- The meadow material now uses a 1024px WebGL2-generated tile as its primary
  path. It uses smooth value noise, layered color variation, directional grass
  blades, flowers and a soft directional light gradient.
- The previous atlas crop remains only as a compatibility fallback when WebGL2
  is unavailable. It is no longer the default material.
- The road surface pass was simplified to a continuous anti-aliased bevel. The
  former dashed aggregate bands and repeated grain were removed because they
  produced visible stripes and muddy gradients at close zoom.
- The map Canvas now keeps smoothing enabled in close-up mode. The former
  `image-rendering: pixelated` rule was removed so high-resolution materials
  are not deliberately degraded when zoomed.
- Existing Canvas fallback, paths, hit testing, agents, buildings and rooms are
  unchanged.

## Verification

- `npm run typecheck` passed.
- `npm run build:client` passed.
- `CITY_URL=http://127.0.0.1:4750 CITY_VISUAL_OUT=docs/new-city-plan/evidence/renderer-upgrade CHROMIUM_PATH=/usr/bin/google-chrome node scripts/city-visual-regression.mjs` passed.
- Captures are in `renderer-upgrade/` and the post-smoothing smoke set is in
`renderer-upgrade-v2/`, including `map-closeup.png`.

This is an exterior terrain/material replacement with graceful Canvas fallback.
It is not a full 3D engine replacement. Buildings and interiors still use the
existing Canvas renderer.
