# Qubit City • four regions, one city

See the [ridge and farm captures](../README.md) for the alpine cable route and the orchard. In motion, look for the herd on the snow and movement between the trees.

Keep the current map. Change what people see on the walk, with the same camera pitch, sprite scale, entrances, routes, activities and interiors. Keep HQ and the central square recognizable as the shared downtown.

| Region | First street to try | Architecture and life |
| --- | --- | --- |
| Northwest · China and Japan | Firefly Woods → station → theatre | Chinese courtyard walls, grey swept tile roofs and warm lanterns around the theatre. Japanese timber shopfronts, indigo curtains and stone garden paths by the station. Connect them with a riverside walk through maples. |
| Northern mountains · Russia and Siberia | Crystal Cave → ridge → airport | Timber lodges with carved window trim, steep snowy roofs, birch and larch. Let chimney smoke drift above amber windows. Carry the timber detailing into the terminal canopy. |
| Southeast · desert coast | Eastern blocks → night market → island | Sandstone arcades, terracotta parapets, shade sails and dry washes. Date palms and blue tile cluster near water. Keep waterfront access and use the mansion as an oasis villa. |
| Southwest · Europe | Zoo → depot → harbour and marina | Stone garden walls, slate roofs, brick warehouses, wrought iron balconies, striped awnings and warm quay lamps. Animate flags, pond ripples and harbour reflections. |

## Street and interior review

The four districts keep the same entrances and path grid. The school looks onto a lantern courtyard, mountain homes have a tiled stove and snowy pines, the island faces palms at sunset, and the port looks out over a working quay. The harbour crew and warehouse shutters share a clock. The fire station has paired dormers above its bays. The harbour uses its own live dock renderer. The generic façade sheet alone cannot check it.

With the local demo running, set `CITY_SHEET` to an output path prefix and run `node scripts/check-city-districts.cjs`. The check compares the window pixels over time at four venues and saves the interiors and the live harbour for inspection. Use `node scripts/check-city-facades.cjs` for the separate day and night façade check.

## Small rollout

- [x] Compare four coded samples at overview and street level. The station and theatre, airport terminal, eastern awnings and palms, harbour gables and zoo are in place. The paths, lot bounds and interiors are unchanged.
- [x] Add a lantern gate across the Firefly Woods trail, a timber refuge west of Crystal Cave, patterned stone arches on the island, and slate skylights at the garage. Inspect the shore beacon and these landmarks in daylight and after dark. The refuge and beacon are landmarks only.
- [x] Keep the garage fixed through meteor drills. Narrow the market frontage by eight map units and lower the hospital roof to clear the traffic envelopes, retaining both entrance positions.
- [x] Share the snowline and scrub transition between mainland and outer headlands. Add maple and birch stands, thin coastal palms, blend paving back into downtown and use one vertical scale for tree crowns.
- [x] Add regional details to the school, suburb, Homes, café, market, studio, cinema, Striptease and Neon Alley. Limit projected roofs by the next entrance to the north. Keep signs, thresholds and lot bounds in place.
- [x] Review the forest, mountain approaches, eastern blocks and harbour in daylight and night snow, and inspect the new facades in night rain. Run the door-pair, geography and traffic checks. The final Chromium sample at 1440 × 910 measured 17 ms median and 33 ms at the 57th of 60 sorted animation frame intervals for the suburb, forest, eastern nightlife street and port, matching the prior daylight sample. These short samples do not measure performance under sustained load.
- [x] Review the remaining special buildings and private courtyards, agent scale and shadows at street zoom. Check every seat and activity under simultaneous arrivals and compare longer frame traces while scrolling through dense traffic.

## December 14 sample

Reviewed the garage, fire station, castle, cemetery, base, trailer park, island, market on the eastern pier, cargo port and airport at street zoom. The two service buildings now size shutters around their vehicles. The island and campsite have revised walkway turns and activity positions. The path tests sample 501 positions per site against the painted fixture coordinates.

In `node scripts/check-city-crowd.cjs`, 38 idle sessions were eligible in a seeded 60-session demo. Four named visitors sent to the same tech building appeared at 21, 37, 53 and 69 seconds. Across 80 wheel inputs the browser recorded 947 animation frame intervals with a 16.7 ms median, 33.3 ms 95th percentile and 50 ms maximum. These measure browser callbacks, including time between city paints. This sample covers one doorway. Paired seating, simultaneous exits and all-site performance still need review.

## December 14 entrance review

Street views sampled the airport, base, trailer park, island, Iron Borough, Prostitution Street, Drug Market Street, cemetery, castle and zoo. Eastern entrances now derive their walking offsets from the same seven plots used by the renderer. The yard cart stays clear of the second stop and right-hand crate. Geometry checks sample all 49 sites. A four-person line was exercised at the technology office in the browser. The remaining regional check still requires simultaneous use of the other activities and more street-level checks of the special buildings under changing light.

## Garden and farm approaches

The west crossing connects HQ to the garden loop and farm. The east crossing connects the loop to Iron Borough. Moving the garden four map units west exposed the east sidewalk without shrinking the planting area. Both crossings are on the walking grid and drawn by the street renderer. The separate mountain crossing still serves the cave. Browser checks exercised groups at the park, farm, garden and technology office. Additional yards and mixed traffic still need observation.

## December 14 district expansion

- The north ridge has a flower walk and four new benches. Eight cottages share the Suburbs interior and seven terraces share Homes. Run `node scripts/check-city-homes.cjs` to check the hit targets and return path.
- The hospital flight alternates mountain and beach calls. Each 32-second cycle includes a pickup and return to the helipad. This is a timed scene. The aircraft does not dispatch live agents. The airport has a working apron, terminal lights and service vehicles.
- The park now occupies 288 × 104 plus its north walk. The zoo shares its roster with a western annex. The gondola is scenery. A footbridge connects the giraffe walk to four feeding platforms along a western boardwalk. The beach has a juice bar, swimming and an automatic fictional bystander scene with visual cues for shouting.
- The cemetery keeps the chapel clear of both road bends and adds a southern memorial garden. The dungeon covers 88 × 148, including a walk between two shrines and the portal. Redirects use the same walks back to the gate.
- The five routes serve 31 distinct stops with 18 timed vehicles. The road test checks parcel clearance along each timetable lane. Conflicts with moving cross traffic, transfers and crowd queues still need observation.

## Outdoor review on 14 December 2026

- In the local Chromium demo, the zoo gate now frames both ends of the bridge and all four western habitats. The district check focuses the gate in the same frame as the wheel input and checks both hit targets against the viewport. With `CITY_SHEET` set it also captures the cemetery, dungeon and trailer park. The zoom check passed at widths of 1440, 390 and 844 CSS pixels.
- The chapel spirits move beside the path. Roses flank the memorial walk, heather borders the shrine paving and the caravans have raised awnings and firelight. The walking anchors stayed fixed. The street screenshots cover daytime.
- `node scripts/check-city-traffic.cjs` checked the five bus routes against building footprints and sampled opposing lanes by the cemetery. Scheduled and ambient vehicles use the same depth order.
- In `node scripts/check-city-crowd.cjs` the local demo had 38 idle candidates. Four assigned visitors reached the same site. Recalling one of two colleagues in the room left the second in place. During 80 wheel events on the traffic build the median frame interval was 16.7 ms and the 95th percentile was 33.3 ms. This sample predates the final camera and courtyard changes.
- On the shelter build, `CITY_LONG_TRACE=1 node scripts/check-city-crowd.cjs` ran 160 wheel events with 38 idle candidates. The 1,811 frame intervals had a median of 16.7 ms, a 95th percentile of 33.4 ms and a maximum of 66.7 ms. Four visitors reached the same site and simulated recall preserved the other occupant.
- `CITY_NIGHT=1 CITY_SHEET=/tmp/qubit-night node scripts/check-city-districts.cjs` captures the four districts plus the quay, cemetery, dungeon, trailer park, airport, island villa and zoo at 23:00. The airport glow now stays at the terminal. Smaller lights mark the boarding areas, trailer doors, runway and zoo bridge.
- Six passengers queued at each of the 31 stops in the path test. A recall freed a seat and advanced the line. The Chromium demo showed boarding and the waterfront bypass. The geography check covered 5,771 walking cells, 49 sites and 66 footprints. The traffic check covered all five bus routes.
## Outdoor crowds and activity review, 14 December

- Six walkers used each of nine outdoor activities at three update intervals. The beach and table tennis now allow time for the second player to finish crossing the last four cells. Separate counters cycle through the benches at each venue.
- Run `CITY_SHEET=/tmp/qubit node scripts/check-city-activities.cjs` to capture nine views. The browser painted 370 frames, checked projected player positions before and after each partner left and checked seat clearance. The test uses the real renderer with a local fixture roster. It does not measure work transitions from a provider.
- The demo pair check tracked twelve arrivals at the park, farm and garden. The surviving park visitor stayed after the simulated recall. The redirect check walked from the trailer park to the base and back. The idle check observed the zoo visit change from photography to feeding.
- Gate tests cover competing visitors across 40 courtyards, with priority for departures on shared drives. The five benches below the table now have separate approaches. The final geography check covered 19 paths, 5,778 walking cells, 49 sites and 66 footprints. The focused run passed 63 tests across ten files. Type checking and the client build passed with a bundle size warning.
- Passive samples before P05. Two completed 145-second passive observations each saw one visitor, zero transitions to work and zero stale occupants. Another observation lost its browser before completion and was retried. No live task was submitted.
- December 15. A further 145-second passive observation saw eight street sessions, six distinct visitors, no stale occupants and no recalls. The 40-yard simulated recall check passed. Two subsequent isolated café visits switched to live local Qubit work and cleared occupancy in under four seconds each. See P05.

## December 15 street and crowd review

Reviewed the 34 daytime facades including related storefronts, with separate day, dusk and night rendering checks. The prison window test now checks occupancy until recall instead of applying the short office window timer. The landmark capture script covers the overview and 16 locations with labels hidden. The geography check found 19 paths, 6,215 walking cells, 49 sites and 66 footprints. Activity checks compare the rendered scale against a walker across nine sites. Focused arrival checks exercised six simultaneous walkers per activity, paired bench access and 40 yards.

Two long Chromium runs of check-city-crowd.cjs with CITY_LONG_TRACE=1 used 60 sessions and 160 wheel events each. Across 1,468 and 1,623 intervals respectively, median frame time was 16.7 ms and p95 was 50 ms in both runs. Peaks were 100 and 116.7 ms. The long runs show frame drops under load. They do not establish a performance improvement. Simulated interruption preserved the other visitor. A live provider interruption still needs separate evidence.
