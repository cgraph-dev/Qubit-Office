# IMPLEMENTATION AND QA CHECKLIST

Work in this order; check items off only after testing them in the game/editor.

## Phase 1 — Road graph
- [ ] Export or inspect the road-node graph.
- [ ] Find road sprites that touch visually but are not connected in pathfinding.
- [ ] Identify true dead ends and classify each as intentional or accidental.
- [ ] Check all one-way directions and junction priorities.
- [ ] Test vehicle turning radii at the civic core and police loop.
- [ ] Test routes between all major districts.
- [ ] Verify alternate access for hospital, fire station, airport, harbor, and other critical facilities.

## Phase 2 — Road hierarchy and access
- [ ] Mark primary arterial.
- [ ] Mark secondary collectors.
- [ ] Mark local streets.
- [ ] Mark pedestrian/cycle-only routes.
- [ ] Simplify the civic-core junction cluster.
- [ ] Make downtown's Qubit City plaza pedestrian-first.
- [ ] Add airport terminal loop, drop-off, parking, and transit access.
- [ ] Add station forecourt and bus/taxi interchange.
- [ ] Add market loading/service access.
- [ ] Separate harbor freight and visitor circulation.
- [ ] Decide whether Billionaire Island is ferry-only or road-bridge connected.

## Phase 3 — Land use and buildings
- [ ] Add City Hall forecourt.
- [ ] Add hospital ambulance and service access.
- [ ] Add school drop-off and safe crossings.
- [ ] Add hotel arrival court and parking.
- [ ] Add military-base security buffer.
- [ ] Add prison perimeter and controlled gate.
- [ ] Add fire-station dispatch route.
- [ ] Clarify Iron Borough's land-use purpose.
- [ ] Confirm whether the two Zoo labels represent separate entrances/zones.
- [ ] Add parking/loading where required without blocking sidewalks.

## Phase 4 — Terrain and waterfront
- [ ] Build alpine-to-forest transition layers.
- [ ] Add foothills and mixed snow/rock/vegetation.
- [ ] Check road grades and building pads.
- [ ] Add coastal cliffs, coves, seawalls, and beach access where appropriate.
- [ ] Add breakwaters around harbor/marina.
- [ ] Create continuous waterfront walking/cycling route.
- [ ] Check flood exposure and emergency evacuation routes.

## Phase 5 — Missing systems and content
- [ ] Plan tram/light rail.
- [ ] Plan bus terminal and airport shuttle.
- [ ] Plan ferry to Billionaire Island.
- [ ] Add university/research campus.
- [ ] Add stadium/sports complex.
- [ ] Add utility and waste infrastructure.
- [ ] Add logistics/warehouse zone.
- [ ] Add mountain visitor center, trails, and viewpoints.
- [ ] Add waterfront services and tourism features.

## Phase 6 — Final visual QA
- [ ] Standardize road/sidewalk widths by class.
- [ ] Add lane markings, arrows, crosswalks, and stop lines.
- [ ] Standardize streetlight spacing.
- [ ] Reduce label overlap and duplicate labels.
- [ ] Add street furniture, hydrants, bins, bike racks, and bus shelters.
- [ ] Check all sprites/buildings for scale consistency.
- [ ] Check for floating, clipping, z-fighting, or blocked entrances.
- [ ] Review the map at full-map and close zoom.

## Test matrix
Test these vehicle/pedestrian types separately:
- [ ] Passenger car
- [ ] Bus
- [ ] Delivery truck
- [ ] Fire engine
- [ ] Ambulance
- [ ] Police vehicle
- [ ] Pedestrian
- [ ] Bicycle (if supported)

For each type, test access to:
- [ ] Central Station
- [ ] City Hall
- [ ] Hospital
- [ ] Fire Station
- [ ] Airport
- [ ] Harbor
- [ ] Beach
- [ ] Crystal Cave
- [ ] Billionaire Island
