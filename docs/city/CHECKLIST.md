# Qubit Office city • implementation checklist

**Updated 2026-12-12** · [Design](GDD.md) · [Block study](atlas.html)

[Business rooms and continuous operations](BUSINESS.md) · Separate workstream for assigned desks, planning, supervision and worker reliability.

**Next work is B1–B5, then C1–C5.** First make it possible to leave the existing Office, cross a moving street, meet another agent for coffee and return to the same desk. Build one complete walk before filling in more blocks. Each row needs its own evidence. The list is independent of the standalone Office qualification and the main Qubit checklist.

## A · Starting point

- [x] A1 Inspect local rendering, online World, traffic, social groups, character poses and room selection. Record the boundaries in the design notes.
- [x] A2 Build the offline atlas. Check every one of its 20 blocks and 80 room descriptions at 375 and 1340 pixels in Chromium.
- [x] A3 Add a separate map control and lazy local preview with Downtown, Wildlands and Beyond. Exercise all nine scene actions at 390 and 1440 pixels in simulated Office.
- [x] A4 Use idle character appearance, local visitor fallback and real selection API. Compare the returned agent ID with the displayed mock agent. Exercise Escape and reopening. Test the live preview separately.
- [x] A5 Attribute the three MIT code adaptations. Test animation timing and ghost loop, typecheck, client production build and translation coverage. These checks cover the preview only.

Evidence for A1–A5 is in commits 6e9f4ff and 2de9924. The root page now opens a 24-location overview. Select any landmark to enter its workrooms. Map in the top bar reopens the overview. Continuous walkable streets, deep rooms and coordinated activities remain open. No external VFX art is bundled.

## B · Connected downtown

- [ ] B1 Add typed place, floor, portal, prop, lane and activity definitions under client/src/world/town. Use stable IDs and migration tests. Report unreachable destinations and duplicate IDs at build time.
- [ ] B2 Author an HQ block, café, basketball court and fountain square. Mark entrances, side paths, benches, crossings, parking and camera bounds. Make a route back from each.
- [ ] B3 Render continuous street tiles, animated shop windows, painted signs, trees, curb shadows and foreground masks with the existing camera. Snap at integral zoom and check seams while panning.
- [ ] B4 Combine an entrance graph with local WalkGrid routes. Handle full tables, closed doors, an occupied lift and a cut-off path. No walking through walls, water or moving cars.
- [ ] B5 Add pinch, zoom, drag, click-to-walk, keyboard navigation, minimap, follow and instantly return to work. A map jump changes the camera only.

## C · Enterable buildings and agents

- [ ] C1 Share one set of bounds for painting and hit testing. Highlight doors and props on hover, focus and touch. Provide accessible names and a list of reachable destinations.
- [ ] C2 Open a cutaway floor on building selection. Support stairs, roof, basement, lift and back stack. Restore the exact street camera, selection and keyboard focus.
- [ ] C3 Make the HQ interior point to real project floors, agent panels, provider choice and terminal. Select each supported provider without altering its session or starting a job.
- [ ] C4 Use one visual location per agent. A waiting approval or active task immediately overrides leisure. Release occupied objects on disconnect, dismissal, status change, replay and scene disposal.
- [ ] C5 Run the whole downtown walk. Reserve seats, meet, order, carry drinks, toast, chat and return. Interrupt before and after each handoff and cover solo fallback.

## D · Agent life

- [ ] D1 Add daily local schedules weighted by available time, interests and past companions. Let users disable leisure, pin an agent to HQ or follow a trip. Separate fictional residents visually from real agents.
- [ ] D2 Extend the current pose library with carrying, turning, climbing, waving back, passing, catching, jumping, patting, pointing and dancing. Inspect all directions, custom outfits, foot contact and prop occlusion.
- [ ] D3 Coordinate pairs and crowds with reserved positions, shared beats, waiting limits and mutual cancellation. Test passing an object exactly once and continuing after a partner leaves.
- [ ] D4 Add linked stories. A baker fills a cart, a rider delivers to the café and friends share lunch. A museum map points to the cave and a crystal lights the observatory.
- [ ] D5 Allow local invitations, greetings, photo poses and group visits. Keep simulated conversation distinct from real messages. Leave actual model calls, payments and approvals in existing Office controls.

## E · Roads and transit

- [ ] E1 Draw front, rear, side and corner poses for compact cars, sedans, taxis, pickups, buses, bikes and delivery vans. Add doors, brake lights, indicators, headlights and distance-based wheels.
- [ ] E2 Schedule intersections, yield to pedestrians and reserve turns. Stress-test blocked crossings, a stopped bus, opposing traffic and deadlock recovery.
- [ ] E3 Make parking bays, chargers, gas station, workshop, tow yard and car wash functional stops. Keep drivers and vehicles paired through entry and exit.
- [ ] E4 Add bus, tram and rail transfers. Show route, next stop and occupancy. Animate queuing, boarding, seating and alighting. Provide a walking alternative.
- [ ] E5 Add emergency lanes, ferry piers, airport and rooftop pads. Test ambulance unloading, fire truck departure, helicopter shadow, train arrival and boat docking.

## F · Everyday city

- [ ] F1 Civic centre. City Hall directory, council chamber, clock tower and archive. Add courthouse, post office, bank and library with staffed desks, parcel sorting and reading tables.
- [ ] F2 Residential. Apartments, hotel, laundry roof, gardens, playground, treehouse and cabins. Animate swings, slide, watering, clotheslines, doorbells and mail.
- [ ] F3 Shopping. Market aisles, coolers, checkout, bakery, flower shop, fish counter, restaurant kitchen, food trucks, garage sale and barbershop. Animate restocking and serving.
- [ ] F4 Health and safety. Hospital reception, ward, staff room and roof. Police dispatch, station garage, firehouse drills and prison visiting room, office and yard. Keep these fictional events independent of agent permissions.
- [ ] F5 Culture. Classrooms, science lab, museum galleries, cinema, theatre, rehearsal studio, gallery and planetarium. Add school bell, projection, stage cues and applause.
- [ ] F6 Industry. Sort packages, load trains, repair bikes, operate cranes, process recycling and light a power grid. Include warehouses, port and workshops with pedestrian routes.

## G · Recreation and nature

- [ ] G1 Basketball. Add dribbling, a pass, catch, shot arc, rim contact, net, miss, rebound and bench reactions to the preview. Animate solo and team play.
- [ ] G2 Add football, volleyball, tennis, gym, skating, swimming, arcade and bowling. Give each a distinct contact frame and a spectator spot.
- [ ] G3 Zoo and aquarium. Add keeper paths, penguin feeding, aviary, habitats, viewing tunnel and animal rest cycles. Test barriers and animal reactions.
- [ ] G4 Forest, waterfall, orchard, farm and mountain. Add bridges, wildlife trails, campsite, pond, lookout, fishing and seasonal harvest.
- [ ] G5 Coast. Link the marina, lighthouse, beach, village, ferris wheel and boardwalk. Animate gulls, buoy drift, waves, sandcastles and a last ferry.

## H · Fantasy woven into the city

- [ ] H1 At dusk reveal a cemetery path from the city gardens. Light candles, ring chapel bells, greet a ghost and follow it to a crypt. Provide a daylight route too.
- [ ] H2 Haunted castle. Portraits turn, a book opens a staircase, chandeliers sway and a ballroom wakes. Link the library, vault, tower and roof.
- [ ] H3 Caves. Walk behind a waterfall, follow lanterns, strike crystal notes and redirect a light beam. Connect mine carts and an underground lake to the forest.
- [ ] H4 Dungeon. Add rotating mirrors, pressure plates, retractable gates, moving bridges and a treasure chamber. Guarantee a solo solution, reset and easy exit at each stage.
- [ ] H5 Add a moonlit bazaar, magical greenhouse, floating observatory and dragon sanctuary. Tie discoveries to decorative souvenirs and new routes. Never lock Office controls behind game progress.

## I · Interface, artwork and VFX

- [ ] I1 Compare live Qubit dashboard spacing, typography, focus rings, dark and light palettes with Office. Map shared visual tokens locally so standalone installs have no dashboard dependency.
- [ ] I2 Add a compact game HUD with clock, weather, location, recent destinations and searchable agent portrait rail. Keep provider usage, alerts, model and terminal controls legible during play.
- [ ] I3 Replace preview buttons with map hit targets and a collapsible location drawer. Keep text navigation, breadcrumbs and a keyboard shortcut to return. Test narrow phones and screen readers.
- [ ] I4 Build original art sheets using the reference silhouettes, directional shading, roof lines, paving, tiled wards, wood interiors, shelf clutter and night windows. Compare daytime, dusk and night at native size.
- [ ] I5 Add an effects manifest and local preview bench. Record source, author, license, credit, frame size, count, rate, pivot, blend, layer, trigger, loop, intensity and quiet alternative. Reject invalid or oversized sheets safely.
- [ ] I6 Attach owner-provided effects to named events such as cup.steam, ball.rim, water.splash, portal.open and ghost.appear. Review anticipation, contact, recovery and cleanup frame by frame. Keep large flares away from text.
- [ ] I7 Expand subtle button feedback, ambient sound and optional music. Persist mute, reduced motion and effects density. Honor OS preferences, no forced camera shake or rapid flashes.

## J · Qualification

- [ ] J1 Automate entrance/exit reachability and visual smoke tests for every destination, interaction, avatar orientation and camera scale. Save failing seed, route and screenshot.
- [ ] J2 Exercise empty, crowded and disconnected offices. Check navigation with Qubit, Codex and Claude independently as available. Verify no synthetic World traffic, spend, task launches or session switching.
- [ ] J3 Test reload during travel, save upgrades, historic replay and going offline. Verify exact session identity, pending approvals and uninterrupted background work.
- [ ] J4 Benchmark against the same machine before the change. Measure frame times, memory, hidden-tab CPU and repeated scene switches. Cache terrain, cull unseen actors and stop timers after exit.
- [ ] J5 Run focused tests after each system, then release checks on the final integrated build. Review desktop and phone captures, keyboard-only, reduced motion, locales, credits and asset packaging. Record remaining failures independently of the original Office release.

## Execution rules

Work in order through C. After that, D and E can progress independently against the same route fixtures. Start F–H once the relevant movement and activity primitives exist. Apply I and J throughout. Prefer extending one working destination over adding empty façades. Each completed row should name the implementation commit and the test, screenshot or observed route that supports it.
