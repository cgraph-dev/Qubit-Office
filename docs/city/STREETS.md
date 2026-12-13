# Full city review · 13 December 2026

[Overview](streets/wholemap.png) · [Waterfront](streets/marinazm.png) · [Station](streets/stationzm.png) · [Police](streets/policezm.png) · [Pitch](streets/footballzm.png) · [Court](streets/courtzm.png) · [Farm](streets/farmzm.png)

These are demo captures from Chromium. Art and motion come from the client code. The client never loads these captures. Open the root page or Map for the full overview. Select any destination directly, or use Destinations. HQ street opens the detailed block. Full map goes back. The tower still opens the management workspace.

## Findings and repairs

| Observation | Cause and change | Regression check |
| --- | --- | --- |
| Two bends and a crossing occupied the same waterfront junction | The western and eastern vehicle circuits both painted their turns. Draw each shared street once. Put crossings on the straight approaches and keep opposing fleets on different sides. | Compare nearby parallel centerlines and sample lane-offset car positions against asphalt. |
| Extra roads cut through the studio, farm, football field, pool and prison | The former test covered traffic routes alone. Reposition or remove side streets, align lot sizes and include connectors in the audit. | Sample road and rail strokes across every lot. |
| Precinct bend ran into the nightlife approach | Rework the police junction and give Neon Alley more clearance. | Check parallel pavement, including bends in the same path. |
| Adjacent buildings shared edges of their art | Center checks missed four overlaps involving the cabaret, cinema, arcade, bank, square, castle and cemetery. | Compare every pair of full footprint rectangles. |
| A route crossed the river and pavement extended over the bay | Route the river away from the forest entrance. Clip paving to land. Use a bridge on the north road and wooden decks for the marina and beach. | Check the walkable grid against the coast, stream and explicit boardwalk spans. |
| Marina appeared pasted onto the sea | The outdoor scene repainted water at a separate scale. Let animated tide show through the entire harbor. Separate pier and boat lanes. | Review the shoreline at overview and street zoom. |
| Trains vanished in open ground | Use four portal mouths and clip the trains at their lips. Remove orphan fringe tracks and roads. | Inspect both lines at street zoom. |
| Goals clipped, farm too small, zoom sometimes blank | Fit the full height of the playing surface, enlarge the northern sites and adjust farm actors. Prevent focus from scrolling the map container independently of the camera. | Focus the sports fields, farm, marina, cave and tower after zooming. Assert zero scroll displacement. |

## Evidence and limits

Run the following from the standalone checkout with CHROMIUM_PATH pointing to Chromium and the built client on port 4747.

- `node scripts/check-city-geography.cjs` sampled ten road paths and two railway paths, 2,599 walking cells and 41 locations. It also checked the crossings and road traffic offsets. No sampled conflicts remained. Sampling cannot prove every vehicle pair is separated at every instant.
- `node scripts/check-city-traffic.cjs` checked six swept vehicle and rail routes against the lots.
- `node_modules/.bin/vitest run client/src/ui/town/` passed 21 tests in eight files.
- `node scripts/check-city-map.cjs` exercised the demo at 1440 × 900, 390 × 844 and 844 × 390. Each pass reached 41 destinations and 72 activities with zero page errors and zero POST requests. This run preceded the final traffic direction adjustment. The later check covered lane offsets and a fresh browser capture.
- `node scripts/check-office-block.cjs` exercised the separate HQ street and its return to the city.
- Three headless 1440 × 940 runs of 60 synthetic wheel events each measured 0.1 ms p95 dispatch and 33.4 ms p95 frame interval. Worst interval was 83.4 ms. Profile scene painting and the long frame before claiming smooth scrolling.

## Next acceptance work

- [ ] Give each venue a distinct walkable floor plan. Compare [hospital](streets/roomhospital.png) and [cave](streets/roomcave.png). Both have working break areas, different furnishings and local presentations. They still share the same circulation and three-desk arrangement.
- [ ] Carry agent identity across the street, door, room and return journey. Preserve projects and drafts. Add door, seat and interaction reservations.
- [ ] Validate vehicle spacing over time, crosswalk yielding, curb contact, pedestrian routes and the exact positions of rail platforms. Test all seasons and camera scales.
- [ ] Extend the wind treatment to distant scenery and the sports backdrop. Check boat wakes, shoreline seams, canopy clearance, sound levels, muted categories and reduced motion on real devices.
- [ ] Replace repeated generic building silhouettes with individual street elevations, room lighting and entrance animations. Keep structure and path anchors fixed.
