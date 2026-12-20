# Qubit City terrain and world asset prompts

These prompts are production briefs for a coherent pixel-art family. They are intentionally
separate from runtime rendering. Each generated source must be normalized to the engine grid,
checked for alpha and seams, and recorded in the asset manifest before shipping.

## Shared lock

Use an orthographic flat-lay or strict 3/4 pixel-art game camera, 16 px world tiles, nearest-neighbour
edges, a restrained 32–64 colour palette, crisp 1 px outline, no text, no labels, no UI, no logo,
no perspective distortion, no baked shadows that change the gameplay light direction, no checkerboard
background, transparent background for props, and a 3×3 repeat preview with invisible seams.
Lighting is warm key from upper left with cool fill from lower right. Preserve a clear silhouette at
native scale and leave 2 px transparent bleed around cut-outs.

## Terrain and surfaces

- **Wild meadow grass** — Orthographic flat lay of a dense wild meadow tile with varied grass blades,
  broad and narrow leaves, dry brown tips, tiny clover and four sparse yellow flowers, layered dark
  soil gaps, subtle height variation, crisp pixel clusters, 96×96 tile, seamless 3×3 repeat.
- **Suburban lawn** — Orthographic pixel-art lawn tile with mown stripes, scattered daisies, small
  clover patches and a few darker damp spots, calm green palette, 96×96 seamless tile.
- **Autumn park** — Leaf-strewn park grass tile with amber, russet and olive blades, five distinct
  leaf silhouettes, soft soil breaks and no repeated stamp pattern, 96×96 seamless tile.
- **Desert sand** — Warm desert sand tile with wind-carved ripples, fine grain, three pebble sizes,
  dry grass tufts and a faint dune crest, ochre and rose palette, 96×96 seamless tile.
- **Snow field** — Blue-white snow tile with wind-sculpted ridges, small exposed stones, shallow
  footprints and crystalline highlights, no large snowflake symbols, 96×96 seamless tile.
- **Mountain rock** — Slate mountain ground tile with angular strata, loose gravel, moss in crevices
  and cool cyan rim glints, orthographic pixel clusters, 96×96 seamless tile.
- **Crystal cavern** — Dark violet cave floor tile with faceted mineral shards, wet stone patches and
  cyan reflective flecks, readable at 16 px, 96×96 seamless tile.
- **Urban paving** — Regal city plaza paving tile with large warm stone slabs, varied seams, repaired
  chips, brass inlay fragments and soft grime in joints, 96×96 seamless tile.
- **Brick street** — Brick street tile with offset masonry, worn crown, rain-darkened joints and
  subtle gold reflections, no perspective, 96×96 seamless tile.
- **Neon street** — Night street tile with charcoal asphalt, magenta and cyan inset lane studs,
  puddle reflections and restrained edge glow, 96×96 seamless tile.
- **Pier decking** — Weathered timber pier tile with long planks, offset joints, metal nails, salt
  stains and turquoise reflected light, 96×96 seamless tile.
- **Pool water** — Clear turquoise pool tile with layered ripples, caustic pixel marks, deep-to-shallow
  bands and three tiny drifting highlights, 96×96 seamless tile.
- **Open sea** — Deep teal sea tile with long wind ripples, foam flecks, alternating wave lengths and
  no obvious grid, 128×128 seamless tile.
- **River edge** — Shallow river-bank tile with rounded stones, reeds, wet mud and a narrow moving-water
  band, 96×96 seamless tile.
- **Road lane** — Top-down asphalt lane segment with clean curb, dashed cream centre markings,
  reflective studs, patched edges and a separate transparent curb overlay, 32×64 tile.
- **Crosswalk** — Top-down pedestrian crossing tile with thick ivory bars, worn corners, raised tactile
  paving and a separate transparent shadow pass, 64×64 tile.

## Trees, plants and props

- **Regal broadleaf tree** — Pixel-art broadleaf tree viewed from above with a sculpted trunk, three
  foliage tiers, jewel-green highlights and a small ground shadow, 48×64 transparent sprite, four
  wind frames with fixed anchor.
- **Autumn maple** — Pixel-art maple tree with copper, scarlet and gold leaves, visible branch structure,
  four wind frames, 48×64 transparent sprite.
- **Snow pine** — Tall alpine pine with layered needles, snow caps, blue shadow clusters and four subtle
  wind frames, 40×72 transparent sprite.
- **Desert palm** — Elegant palm with curved trunk, separate fronds, dry skirt and four wind frames,
  40×64 transparent sprite.
- **Indoor planter** — Regal ceramic planter with species-specific leaves, rim highlight, contact shadow
  and three idle leaf-sway frames, 24×32 transparent sprite.
- **Meadow flower cluster** — Three grass blades and five flowers in a non-repeating cluster, four sway
  frames, 24×24 transparent sprite.
- **Hedge and shrub** — Layered hedge section with irregular silhouette, berries, blossoms and three
  shimmer frames, 32×24 transparent sprite.

## Birds and animals

- **Seabird flock** — Three orthographic gull silhouettes at different scales, two wing beats each,
  fixed baseline, transparent 64×32 sprite sheet.
- **Park bird** — Tiny robin perched on a branch, blink and hop frames, readable at 16 px, transparent
  32×32 sprite sheet.
- **Deer** — Pixel-art deer grazing beside a forest path, idle, walk and alert poses with fixed feet,
  transparent 64×64 sprite sheet.
- **Fox** — Warm russet fox with tail curl, sit, walk and look-back poses, transparent 64×48 sprite
  sheet, no scenery.
- **Mountain goat** — Compact alpine goat with horn silhouette, step and rear-up poses, transparent
  48×48 sprite sheet.
- **Harbour seal** — Blue-grey seal with blink, head-lift and slide poses, transparent 48×40 sprite
  sheet.
- **Small city dog** — Leashed dog with walk, sniff and sit poses, transparent 48×48 sprite sheet.

## Generation and acceptance suffix

Append this to every prompt before generation:

> Keep every frame on one shared canvas with one shared bottom-centre anchor. Do not draw text,
> letters, logos, UI chrome, borders, a fake transparency checkerboard, or duplicated objects.
> Return the exact requested dimensions and frame count. Preserve the same silhouette, outline width,
> palette roles, light direction and pixel scale across the family.
