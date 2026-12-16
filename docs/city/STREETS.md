# Full city review · 13 December 2026

Street review plan from December 13. For current controls and captures see the [field guide](../README.md).

[City controls and panels](streets/dashboard.jpg) · [Follow an idle agent](streets/follow.jpg)

In the harbor view, Follow lists idle foreground sessions. Choose a name to track the agent. Overview, manual panning and street navigation release the camera. The list clears when agents resume work. The first pair leaving together can share a court and the next pair a pitch. These are local visual activities and do not schedule tasks or change provider state. Roof planes use the existing Canvas renderer. Roads and entrances constrain lot sizes.

[Expanded coast](streets/coast.jpg) · [Gardens](streets/gardens.jpg) · [Farm](streets/eastfarm.jpg) · [HQ street](streets/hq.jpg)

The captures below predate the eastern farm move. The street study and city share drawing functions. They still have separate scene controllers. The farm route uses both mountain crossings. Avoid adding an automatic shortcut through the hairpin.

[Overview](streets/wholemap.png) · [All 41 street views](streets/sites.jpg) · [Waterfront](streets/marinazm.png) · [Station](streets/stationzm.png) · [Police](streets/policezm.png) · [Pitch](streets/footballzm.png) · [Court](streets/courtzm.png) · [Farm](streets/farmzm.png)

These are demo captures from Chromium. Art and motion come from the client code. The client never loads these captures. Open the root page or Map for the full overview. Select any destination directly, or use Destinations. HQ street opens the detailed block. Full map goes back. The tower still opens the management workspace.

## Findings and repairs

| Observation | Cause and change | Regression check |
| --- | --- | --- |
| Two bends and a crossing occupied the same waterfront junction | The western and eastern vehicle circuits both painted their turns. Draw each shared street once. Put crossings on the straight approaches and keep opposing fleets on different sides. | Compare nearby parallel centerlines and sample lane-offset car positions against asphalt. |
| Oncoming traffic clipped on turns | Cache the bearing between two points along each offset lane. Round six inside corners without adding center stripes. Space eleven cars around the civic route to stagger its two passes through the junction. | Compare oriented vehicle bodies across shared streets and over each fleet cycle. |
| Benches in the marina lane and near the pool curb | Move both onto the sidewalk. Snap a third bench to the walking grid. Connect the tower entrance to the pier via a zebra crossing. | Test routes to all benches and the marina. Check bench anchors against the curb width. |
| Extra roads cut through the studio, farm, football field, pool and prison | The former test covered traffic routes alone. Reposition or remove side streets, align lot sizes and include connectors in the audit. | Sample road and rail strokes across every lot. |
| Precinct bend ran into the nightlife approach | Rework the police junction and give Neon Alley more clearance. | Check parallel pavement, including bends in the same path. |
| Adjacent buildings shared edges of their art | Center checks missed four overlaps involving the cabaret, cinema, arcade, bank, square, castle and cemetery. | Compare every pair of full footprint rectangles. |
| A route crossed the river and pavement extended over the bay | Route the river away from the forest entrance. Clip paving to land. Use a bridge on the north road and wooden decks for the marina and beach. | Check the walkable grid against the coast, stream and explicit boardwalk spans. |
| Marina appeared pasted onto the sea | The outdoor scene repainted water at a separate scale. Let animated tide show through the entire harbor. Separate pier and boat lanes. | Review the shoreline at overview and street zoom. |
| Trains vanished in open ground | Use four portal mouths and clip the trains at their lips. Remove orphan fringe tracks and roads. | Inspect both lines at street zoom. |
| Goals clipped, farm too small, zoom sometimes blank | Fit the full height of the playing surface, enlarge the northern sites and adjust farm actors. Prevent focus from scrolling the map container independently of the camera. | Focus the sports fields, farm, marina, cave and tower after zooming. Assert zero scroll displacement. |

## Evidence and limits

Run the following from the standalone checkout with CHROMIUM_PATH pointing to Chromium and the built client on port 4747.

- `node scripts/check-city-geography.cjs` sampled ten road paths, three sets of turning bays and two railway paths, 3,229 walking cells and 41 locations. It also checked the crossings and bench anchors. No sampled conflicts remained. Sampling cannot prove every vehicle pair is separated at every instant.
- `node scripts/check-city-traffic.cjs` checked six swept vehicle and rail routes against the lots. It also checked the actual cached vehicle centers against the road surface and compared 28 × 10 body envelopes at discrete lane samples. This excludes shadows, pedestrians, trains and the separate HQ block from pairwise checks.
- `node_modules/.bin/vitest run client/src/ui/town/` passed 24 tests in eight files.
- `node scripts/check-city-map.cjs` exercised the demo at 1440 × 900, 390 × 844 and 844 × 390. Each pass reached 41 destinations and 72 activities with zero page errors and zero POST requests. Repeated after the eastern extension and reception fix. The last façade changes were checked with a separate 41-site capture.
- `node scripts/check-office-block.cjs` exercised the separate HQ street and its return to the city.
- Before the expansion, three headless 1440 × 940 runs of 60 synthetic wheel events each measured 0.1 ms p95 dispatch and 33.4 ms p95 frame interval. Worst interval was 83.4 ms. Profile scene painting and the long frame before claiming smooth scrolling.

## Eastern expansion and visual review

The playable map grew from 2,760 to 3,240 world units wide. The three eastern rest stops are part of the walking graph. Foliage, snow, fish, waterfalls and harbor vessels use the scene clock. The surrounding ocean is scenery. Classic mode retains a separate backdrop.

The street views exposed repeated signs and façades. Give the three nightlife buildings separate signs, and distinguish the station, depot, prison and fire station. The main walking sprites now share a scale. Sports and outdoor actors use the street scale at normal zoom. The overview keeps a minimum size for walking agents. Check the transition at extreme zoom levels.

The traffic check now also tests the classic neighborhood against all three central islands with the largest rendered vehicle rectangle in both directions. It does not test collisions between classic vehicles. The hotel route test checks the straight crossing to the exchange. The initial street review found pedestrians on the police approach. The revised path follows the sidewalk with three transverse crossings. The geometry check rejects lane walking on those approaches between y=224 and y=288. Check the rest of the pedestrian network before claiming lane separation.

## Next acceptance work

- [ ] Give each venue a distinct walkable floor plan. Compare [hospital](streets/roomhospital.png) and [cave](streets/roomcave.png). Both have working break areas, different furnishings and local presentations. They still share the same circulation and three-desk arrangement.
- [ ] Carry agent identity across the street, door, room and return journey. Preserve projects and drafts. Add door, seat and interaction reservations.
- [ ] Validate live crosswalk yielding, curb contact, pedestrian routes and the exact positions of rail platforms. Test all seasons and camera scales.
- [ ] Review remaining static scenery in the old neighborhood and the sports actors at overview scale. Check boat wakes, shoreline seams, canopy clearance, sound levels, muted categories and reduced motion on real devices.
- [ ] Replace repeated generic building silhouettes with individual street elevations, room lighting and entrance animations. Keep structure and path anchors fixed.

### Studio and laboratory · 14 December 2026

The eastern studio keeps its tiled wind catcher and adds a terracotta facade, broadcast mast and animated meters. The lab has a sloped glass roof and separate window bays. Neither entrance moved. The meters are decorative. Run `node scripts/check-city-facades.cjs` to check both moving roofs independently of street props and verify occupant changes and clearing at 34 buildings in daylight and darkness. The broader elevation review remains open. Keyboard focus and district visits now account for the floating Activity panel. In the 1440 × 910 Chromium demo the focused studio and lab targets cleared its top edge by 80 and 100 CSS pixels respectively.
