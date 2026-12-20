# ROAD NETWORK AUDIT — QUBIT CITY ISLAND

**Primary image:** `images/CITY_MAP_OVERVIEW.webp`  
**Coordinate convention:** normalized image coordinates, x=0% at west edge and x=100% at east edge; y=0% at north edge and y=100% at south edge. These are approximate visual zones, not surveyed coordinates.

## Main diagnosis
The western network is curvilinear, the center is dense and irregular, and the east is more grid-like. Preserve this variation, but make road function visually obvious. A coherent city needs a small number of high-capacity routes, collectors feeding districts, local access streets, and pedestrian-only links.

## Route concept
1. **Primary east–west spine:** west culture/central station → civic core/downtown → eastern mixed-use district → airport access.
2. **North–south airport connector:** airport frontage → northern/civic collector → downtown edge → waterfront.
3. **West leisure loop:** amusement park/park/Firefly Woods → culture district → Zoo/Pool; keep it low-speed and visitor-focused.
4. **East district loop:** farm/gardens/residential → military/industrial → studio/cinema/nightlife; keep service traffic on the back edge.
5. **Waterfront route:** Harbor → Marina → Beach → southern service/visitor areas, with freight and leisure separated.
6. **Offshore link:** ferry from a proper terminal to Billionaire Island; a bridge is a separate engineering choice, not a decorative pier.

## Junction rules
- Prefer a small number of clear intersections over many closely spaced junctions.
- Use roundabouts only where multiple meaningful routes converge and there is enough room.
- Avoid placing a junction immediately at a building entrance.
- Keep driveways and loading bays off the main arterial.
- Avoid sharp S-bends and tiny road fragments.
- Check every intersection for lane direction, turning radius, crossing placement, and pathfinding-node continuity.

## Critical facility access
| Facility | Required access |
|---|---|
| Hospital | Public drop-off + priority ambulance route + service entrance |
| Fire Station | Direct dispatch route with no parking obstruction |
| Police Station | Public entrance + secure vehicle access |
| Airport | Terminal loop + parking + transit + service/taxiway access |
| Central Station | Forecourt + bus/taxi interchange + pedestrian paths |
| Harbor | Freight/service access separated from public promenade |
| Prison | Secure perimeter + controlled service/emergency gate |
| Beach | Visitor drop-off + pedestrian paths + emergency vehicle access |
| Crystal Cave | Visitor forecourt/turnaround; optional second route if feasible |
| Billionaire Island | Ferry terminal or real bridge with appropriate emergency strategy |

## Dead-end classification
**Acceptable:** scenic lookout, cul-de-sac, park path, dock spur, controlled facility driveway, or low-volume local access with a turnaround.  
**Potentially problematic:** only access to a major district, only access to an emergency facility, a road ending at a building with no turnaround, or a disconnected segment that looks connected but has no graph node.

## Editor validation procedure
1. Toggle the road-node/path overlay.
2. Select every endpoint and confirm a valid connected node.
3. Run pathfinding between each pair of major destinations.
4. Test buses, delivery trucks, fire engines, ambulances, and pedestrians separately.
5. Watch for U-turns, route oscillation, blocked turns, and vehicles reversing.
6. Temporarily close one key road and verify that critical services retain access.
7. Check pedestrian crossings at school, station, beach, park, and nightlife.
8. Re-test after each major road edit.

## Do not do
- Do not turn the entire island into a rigid grid.
- Do not add roundabouts to every junction.
- Do not route all trips through the central plaza.
- Do not use a narrow decorative pier as if it were a vehicle bridge.
- Do not put market loading, harbor freight, and beach visitor traffic on the same tiny access road.
