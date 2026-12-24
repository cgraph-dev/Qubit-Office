# Ground materials

The catalog in worldStyle.ts defines surface texture, tint, edge family, compatible edges, detail, priority and seed. surfaces.ts projects the HQ floor generator at half scale. Natural patterns share that transform. Cache keys distinguish native mask sampling from scaled painting.

Paint natural ground first, paths and forecourts next, then curb and asphalt. Direct curb-to-shore edges need a promenade or verge. The catalog describes this contract. Hand-authored paths still determine the draw order. A pair mask reaches zero at all four edges regardless of seed. Snow uses a signed distance field with seven elevation bands.
