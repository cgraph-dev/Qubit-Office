# City renderer implementation

The City now uses a layered presentation renderer. `LayeredRenderer` owns the
target surface and post-processing passes, while the world renderer supplies a
scene pass for simulation, hit testing and room geometry. This keeps the world
contract stable while replacing the single direct-to-screen composition path.

## Layers

- `client/src/world/render/lighting.ts` owns daylight, night tint and local lamp levels.
- `client/src/world/render/renderer.ts` owns map and interior compositing, room FX, glows, weather hooks and frame timing.
- `client/src/world/render/layeredRenderer.ts` is the active presentation entry
  point. It renders an offscreen scene, then applies the grade, bloom, vignette
  and reduced-motion-aware scanline passes before the UI overlay.
- `client/src/world/render/interiorArt.ts` owns room architecture, windows, furniture finishes and room-specific decoration.
- `client/src/world/render/venueHorizon.ts` owns venue horizons and environmental scenery.
- `client/src/world/city/scene.ts` owns map entities, building effects, work signals and speech projection.
- `client/src/ui/town/venueWorld.ts` connects room entry, scene stages, visitors and agent focus.

## Acceptance instrumentation

`scripts/check-city-frame-budget.cjs` measures the map and interior frame budget. `scripts/check-city-floor.mjs` verifies every public venue has an integrated room stage. Reduced motion is read by the renderer before time-based effects are drawn.

## Upgrade rule

New effects belong in a reusable renderer layer or room-art module. A room-specific effect must not bypass collision, speech projection, reduced motion or the existing camera. A new asset set needs a visual capture and a focused frame-budget result. A future 3D engine can replace the scene pass behind this same presentation contract.
