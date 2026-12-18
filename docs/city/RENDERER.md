# City renderer implementation

The City keeps its canvas renderer and adds reusable layers around it. This is the supported upgrade path for the current product.

## Layers

- `client/src/world/render/lighting.ts` owns daylight, night tint and local lamp levels.
- `client/src/world/render/renderer.ts` owns map and interior compositing, room FX, glows, weather hooks and frame timing.
- `client/src/world/render/interiorArt.ts` owns room architecture, windows, furniture finishes and room-specific decoration.
- `client/src/world/render/venueHorizon.ts` owns venue horizons and environmental scenery.
- `client/src/world/city/scene.ts` owns map entities, building effects, work signals and speech projection.
- `client/src/ui/town/venueWorld.ts` connects room entry, scene stages, visitors and agent focus.

## Acceptance instrumentation

`scripts/check-city-frame-budget.cjs` measures the map and interior frame budget. `scripts/check-city-floor.mjs` verifies every public venue has an integrated room stage. Reduced motion is read by the renderer before time-based effects are drawn.

## Upgrade rule

New effects belong in a reusable renderer layer or room-art module. A room-specific effect must not bypass collision, speech projection, reduced motion or the existing camera. A new asset set needs a visual capture and a focused frame-budget result.
