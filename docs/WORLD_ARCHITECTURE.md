# Exterior world

harbor.ts owns public lots and movement. expansion.ts overrides older mainland footprints. coast.ts computes planBlocks once from the combined survey, then draws mainland ground and registers eastern and western elevations. districtGround.ts supplies the separate island ground cache. Block plans include the facade base, classification, public approach, side pockets and access category. The category describes intended access, not routing proof.

Navigation uses four plan units per cell. Keep expanded coordinates out of mainland-only raster work. Depth sorting uses doubled foot anchors. Exterior elevations undo the ground pitch. map.ts projects DOM targets from the same public lots and reserves plate bounds for agent dialogue. The classic fallback remains separate.

Threshold lighting compiles the entrance survey when the map opens. thresholdLight.ts projects the sill onto the pavement before people are drawn. weather.ts applies the ambient grade. cityLighting.ts handles emissive windows and fixtures before aircraft. Seasonal trim belongs to frontage.ts. Keep floating UI outside the world paint order.

## Plaza addresses

`client/src/ui/town/commercialPlan.ts` supplies six surveyed lots and the first sidewalk segment from each gate to `harbor.ts`. Preserve the four-unit grid. Track the market bend through `geography.ts` for traffic and painting. Use the same setback and frontage width in `passages.ts` to attach side bays. Keep their window projections out of the walk graph.

`metropolitan.ts` draws upper floors inside the facade cache. The gate sets the sorting anchor. `frontage.ts` can select a shorter cached elevation behind a followed pedestrian. The light mask follows the stepped wings. A permanent skyline and the explicit inspection view have different heights.

At 43c595cd districtRoofs.ts supplies stepped wing profiles to the existing exterior cache. Architecture and eastArt own the lower walls. The cached exterior surfaces share one world registration for running bond and plaza joints. Neither the street walls nor their upper floors add navigation cells.
