# Exterior world

harbor.ts owns public lots and movement. expansion.ts overrides older mainland footprints. coast.ts computes planBlocks once from the combined survey, then draws mainland ground and registers eastern and western elevations. districtGround.ts supplies the separate island ground cache. Block plans include the facade base, classification, public approach, side pockets and access category. The category describes intended access, not routing proof.

Navigation uses four plan units per cell. Keep expanded coordinates out of mainland-only raster work. Depth sorting uses doubled foot anchors. Exterior elevations undo the ground pitch. map.ts projects DOM targets from the same public lots and reserves plate bounds for agent dialogue. The classic fallback remains separate.

Threshold lighting compiles the entrance survey when the map opens. thresholdLight.ts projects the sill onto the pavement before people are drawn. weather.ts applies the ambient grade. cityLighting.ts handles emissive windows and fixtures before aircraft. Seasonal trim belongs to frontage.ts. Keep floating UI outside the world paint order.
