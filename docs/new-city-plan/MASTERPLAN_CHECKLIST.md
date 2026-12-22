# Qubit City masterplan verification checklist

This checklist is the release ledger for the requested island and civic redesign. A checked item has implementation evidence and a passing focused gate. An open item is intentionally excluded from completion claims.

## Civic circulation

- [x] One east-west civic avenue is defined as shared geometry in `geography.ts` and rendered in `coast.ts`.
- [x] Civic intersections use merged surfaces and the existing hierarchy instead of adding disconnected road polygons.
- [x] City Hall has a planted pedestrian forecourt.
- [x] Hospital has a dedicated emergency approach, red curb and bay markings.
- [x] Police has a planted roundabout geometry and curb ring.
- [x] Hotel has two parking bays and a bus-stop canopy.
- [x] Sidewalks use merged raster surfaces with smoothed junction boundaries.
- [x] Road and sidewalk layers clear the 224-frame seam audit and 11-sample asphalt audit.

## Island districts and landscape

- [x] Northwest amusement, zoo and recreation parcels are present in the geography and capture set.
- [x] West-central theatre, station, pool and cultural parcels are present in the geography and capture set.
- [x] Center civic destinations are present and covered by the masterplan gallery.
- [x] North airport, mountain and cave parcels are present and covered by captures.
- [x] East residential, entertainment, military and industrial parcels are present and covered by captures.
- [x] South harbor, marina, beach, prison and waterfront parcels are present and covered by captures.
- [x] Snow-to-grass transition has an intermediate mixed band.
- [x] Forest edges include varied trees, clearings and ridge trails.
- [x] Coastal rendering includes promenades, piers, beach and harbor approaches.
- [x] Mountain rendering includes ridge paths, lake and waterfall effects.
- [ ] Full elevation-aware terrain remains open for a future 3D terrain pass.

## Destination programs

- [x] City Hall formal landscaping and entrance plaza.
- [x] Hospital emergency driveway and ambulance bay markings.
- [x] School sports, playground and drop-off geometry.
- [x] Hotel parking, garden and pedestrian approach.
- [x] Airport forecourt, parking, transit stop and public walks.
- [x] Farm fields, barns and agricultural roads.
- [x] Military perimeter and controlled entrance.
- [x] Trailer Park internal streets and community paths.
- [x] Cinema plaza and restaurant-side connections.
- [x] Harbor warehouse, fish-market and customs frontage.
- [x] Prison perimeter and service entrance.
- [x] Zoo visitor entrance and themed enclosures.

## Transit and resilience

- [x] Existing central rail and tram primitives are covered by transfer tests.
- [x] Airport, downtown and suburb walking transfers are checked against real doors.
- [x] Public bus, ambient traffic, fire response and cargo closures participate in atomic planning.
- [x] Cargo closures reject barriers that would strand the private freight apron.
- [x] Bridge and pier routes are included in geography and closure checks.
- [x] Pedestrian pair checks cover 2,352 ordered destination pairs.
- [ ] A new through-tram service connecting central station, airport and beach is not yet implemented as a distinct rail line.
- [ ] Unrestricted closure-aware routing for rail, aircraft and vessels remains outside the street planner.

## Evidence gates

- [x] 185 client test files and 1,903 tests pass.
- [x] Strict type checking passes.
- [x] Production client build passes.
- [x] Geography scan reports 38 paths, 27,442 walking cells, 49 sites and 66 footprints.
- [x] Closure scan reports 19,581 connected centerline cells across 14 closure scenarios.
- [x] Frame budget passes on a clean run with map p95 at or below 33.3 ms and interior p95 at 50.0 ms.
- [x] Day and night evidence is published at `~/Projects/Qubit-City-Review/masterplan/index.html`.
- [ ] One-to-one replacement of every remaining shared vegetation, animal and structural artwork component remains open.
- [ ] Owner visual approval remains open.
