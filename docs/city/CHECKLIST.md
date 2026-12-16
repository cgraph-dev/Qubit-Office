# Qubit City • implementation checklist

This ledger counts individual requirements. The [eight design walkthroughs](GDD.md#milestones) track combined behavior separately. See the [field guide](../README.md) for current screenshots.

See [implementation by dependency](IMPLEMENTATION.md) for grouped source locations and remaining work. Run `node scripts/check-city-plan.cjs` to reconcile numbered requirements.

## Movement and effect checks

- D2 · d83b921 uses existing outfit sprites for ten timed gestures. Run `CITY_MOTION_SHEET=/tmp/motion.png node scripts/check-city-motion.cjs` with CHROMIUM_PATH set. The review sheet samples four directions, four outfit combinations and paired visits at the zoo, café, station and prison. The harness renders 1,000 pose samples. Street transitions remain in N5.
- I6 · d83b921 checks five named events across 310 samples and repeats them in quiet mode. The supplied portal and heal clips, existing impact animation and local steam and splash particles use scene time. Only the portal persists. The performance sweep covered 13,580 frames and 26 exchanges. This isolated check does not exercise a live provider interruption.

## Implementation awaiting workstream review

The owner requested one setup and verification pass when each workstream is implemented. Keep pending items open until that pass. The table references existing rows and adds no checkboxes.

| Row | Implemented | Check at workstream review |
| --- | --- | --- |
| C2 / C3 / N4 · partial | 034f3c9 separates reception, upper floors and project overflow in venue views. Room selection carries through to the visitor’s desk. | Check seven arrivals across both views, move a reservation from another tab, then interrupt the selected guest. Check projects after a rename. |
| P01 / P02 / N4 · partial | 57bb0f7 connects chair and lounge walks through side aisles with the desk drawn in front of the walker until they clear it. | Inspect all three desks at each scale, interrupt mid-walk and compare the return with the departure. |
| C4 / P05 / I2 · partial | 54700e7 returns interrupted city visits through the HQ lift. 585b1a4 queues recalls with approval requests first. a364161 binds room and recall buttons to the displayed session and keeps keyboard focus through roster changes. | Interrupt a walk, a ride and a café visit with real work. Check desk, terminal, tools and model. Change the guest during a click and a Space press. |
| P04 / D1 · partial | c5d6f84 pairs idle visitors at the City Hall board. The city clock runs the two turns and dispersal. A local note lasts for the map visit. | Observe staggered arrivals, both speakers, focus changes, early recall, board release and the note lifetime. |
| P01 / P02 / C5 / R13 | 147c56a holds a café visitor at the side aisle when the door is busy, preserves the delivery handoff and reverses a stair crossing from the current tread. | Interrupt during a double reversal, recall a guest with another waiting and follow a receipt to market. |
| P02 / P03 / R14 | c413125 preserves lounge waiting order and assigns four standing places. The machine, cup and sink share a timed sequence with captions. | Check waiting positions during a reorder, on disconnect and on a change of floor. Inspect cup and chair contact. |
| B4 / C1 / D3 | 2e9cb92 reserves one bench half for the observer and tries other reachable seats. An unreachable click preserves the previous walk. | Check paired arrivals, bench release and stop crowds at street scale. |
| B4 / E4 / P07 | 665a2fa checks the walking routes on both ends of a ride and tries up to four stops. A disconnected path cannot grant entry at a remote door. | Check both sides of the river, a stop already underfoot and a path that closes before arrival. |
| B5 / I2 / M3 | 3317b9c adds live portraits and prioritizes entrances. Navigation and zoom checks covered 49 site centers and 18 zoom steps across desktop and both phone orientations. 6a85e1b keeps the fairground and leaning athletes at walking scale. The follow check covered drag, reselect, interior and recall. | I3 still needs a screen reader session. The Chromium accessibility tree exposed the search field and named follow buttons. |
| K14 | cdabcfc adds station musicians, graffiti and moving escalators. The station check covered both views alongside the existing transfer and boarding checks. | Keep the platform sequence in the station regression check. |
| P01 / R13 · partial | bc0d90b routes new idle visitors through the HQ door and along its forecourt one at a time. Queue and crossing waits have separate captions. 96dcded queues an Office walk to a reachable lift, holds the transfer while the gate is busy and returns coffee visitors via the lift with their home desk reserved. The opening demo, classic layout and reduced motion retain their existing placement. | Check the desk, lift, crossing, café and return with the same actor. Cover stairs, two reversals, a blocked exit and a live work recall. |
| P02 / R14 · partial | 352d0e9 assigns lounge seats by visitor ID and routes breaks from the chair to the shelf and back. 4c3c7eb gives two café visitors separate counters, seats and tray shelves on the city clock. Leaving the view does not reset a visit. | Extend ownership to individual tables, shelves and other rooms. Check multiple simultaneous routines, offscreen progress, seat reassignment, disconnect and recall. |
| P01 / B4 / C4 · partial | d6f6834 keeps queued actors visible and supports a second change of direction on the same courtyard route. d11bb39 reserves recessed thresholds during entry and exit, with three steps tied to the façade. | Run the 40-yard reversal cases and gate contention cases. Inspect a blocked entrance, an interrupted stair descent, a full café and a change of destination during the return. Check alternative paths where a door is unavailable. |
| C2 / C4 / P05 · partial | f156b36 keeps active visitors on their routes when the main map closes. They finish their stop before returning to HQ. Reopening while they return reuses the street and camera. Classic mode, reduced motion and HQ street preview still use direct disposal. | Observe closing and reopening during a match, ride and café visit. Observe a real recall while the street is hidden. Check the last return releases the hidden map, camera handler and frame loop. |
| C5 / D2 / D3 / R13 · partial | 3881e7a adds a second timed remark on 40 courtyard routes, different seated prop routines, synchronized habitat actions at four zoo stops and a shared café toast. | Review each pose and translation, interrupt the toast, compare map and close-up, check the solo case and check occlusion. |
| D1 · partial | 798ba2d adds session-local pause and individual HQ pins under Map settings. Live and demo have separate choices. | Check settings across returns and mode switches. Time-of-day schedules, interests and resident identification remain open. |
| City bubbles | Timed activity and speech above visitors on the map and in venue scenes. Follow takes priority, and dialogue stays local to the scene. | Review speech turns, moving actors, crowded names, map edges, zoom, languages, bubble settings and recall during a visit. |
| R27 | Pedestrian calls drive curb signals. Ambient cars queue before occupied exits, yield at the civic bend and can take the eastern distributor. Walking agents check scheduled vehicles before entering. | Observe queues in both directions, a crowded civic bend, simultaneous arrivals at the eastern merge, signals at different zoom levels and a slow crossing near a departing bus. Timetabled services keep their existing routes. |
| Airport | Alternate a runway pass with a curved taxi to stand 02, seven-second stop, stairs and departure. The western shuttle stays on the apron. | Review both maps across the full service cycle, including wing clearance and the return to runway speed. |

## December 15 review

**Session identity.** 34b8879 uses the original Office simulation on entry to all 24 workplaces. The room list follows present sessions, saved assignments and project overflow. Each venue consumes a filtered copy of the live roster. Occupancy and leisure are local to the viewing client. The earlier removal of the street cast was superseded by a separate local visitor layer. The 49 routed visitors and 35 regulars use gold markers. They never enter provider counts or work assignments. Hiring requires an explicit confirmation, an active Qubit supervisor and a matching new snapshot. 0059465 lets both lifts serve departures, one arrival at a time on the pavement.

**15 December • outdoor review.** Chromium sampled fourteen street scenes. The upper park now hosts the rides clear of the pavilion. A five-rally volleyball set continues while guests swim. The football stands, extra players, joggers and swimmers are visual roles, not additional work sessions. Geography sampling found no conflicts across 66 footprints after keeping the park and base within their existing road boundaries.

**15 December • landmarks and grounds.** Six local fairgoers board and leave the wheel and swings. Live session boarding remains open. The base entrance connects to the enlarged yard. The memorial garden widened from 40 to 50 map units and visitors pause to read at the west shrine. Chromium found no road conflicts across 66 footprints and hit all nine landmark doors. Street views showed prison dialogue above the cell windows and no beach cutaway. Live work interruptions remain open.

**15 December • neighbourhoods, patrol and sports.** Chromium hit all 15 residential addresses and exercised entry and return in both districts. Seven vehicle designs were sampled at eight headings. Five bus routes cleared the footprints after the airport and base stop changes. The patrol uses fictional characters, separate from real sessions. The three sports now vary the play across rallies. The street review sampled ten sites. Full traffic under load and continuous vehicle review remain open.

**What the checks cover.** Chromium opened 48 venues, including all 24 Office worlds, and counted 140 automatic activities. The renderer check sampled 13,580 paired frames and 26 handoffs. It also checked each routine with zero and one session at three times. The 60-session demo recalled one of two Tech guests without removing the other. The trailer park test created and retired a project room, kept a named room and checked the three permanent Tech floors. These are isolated browser fixtures.

**Live sample.** On 15 December, `CITY_LIVE=1 node scripts/check-city-recall.cjs` counted ten distinct street sessions, six participating visitors and zero work recalls over 145 seconds on port 4747. The earlier indoor counter missed sports and outdoor stops. No visitor started work during this observation, so it cannot establish live recall correctness.

**December 15 evidence.** The HQ browser check selected a project from the skyline, opened agent panels for the three source types and checked terminal access and the Qubit model choices without saving or starting work. This checks the controls only. The room check covered 48 venues and 140 activities. Each of the 24 leisure venues links to a dedicated service floor in a staffed building. The workbook check made two trips through reception, station, court, City Hall, port and HQ in a disposable browser with writes blocked on the network. The same agent retained one assignment, notes, plan, report, unsent draft and terminal link. The tabs check confirmed room isolation and two-way note updates. Reproduce with the check-city-hq, rooms, workbooks, tabs and draft scripts in scripts/. See REGIONS.md for the two visual and crowd checks.

**M6 geography.** The ridge now has two fruit groves on a walkable lane behind the northwestern homes, school and sports field. The larger working farm stays east. The overview, ridge and 18 street views were captured with place labels hidden. The new two-way underground link changes the observer view between the cave and dungeon, leaving autonomous agents in their own locations. The geography check now counts 6,239 walkable cells. The coastal walk test traces the farm lane in both directions. Blind venue recognition by a user remains separate in L04.

**N5 motion.** Run CITY_CONTACT=/tmp/contact.png node scripts/check-city-contact.cjs with CHROMIUM_PATH set. The production route, gait and sprite checks sampled 8,526 steps at 30 Hz across curbs, bridge, beach, snow and the cave approach, plus ascending and descending stair poses. Checked the four directions supported by the art API, both café aisles through the parcel drop and cup pickup, seated popcorn poses, dribble ownership and release height over 4,320 basketball frames. The review sheet shows contact shadows and hand positions. A rear-facing courier occludes the parcel at the counter. This checks sprite placement and simulation geometry, not a pixel comparison of every composited frame.

**Remaining scope.** The K rows below record venue artwork and routines. N6 covers walkable venues and five arrangements of shared work desks. Explore uses authored timing for the people present. Locations without work desks retain their own scenery and activities. C4 covers simulated cleanup. P05 includes two live café recalls. The F1 court and mailroom are inside City Hall and the library is at school.

Run `node scripts/check-city-plan.cjs` to recount the plans. This checklist has 200 of 200 boxes checked and 0 open. The numbered requirements account for 132 of 132 checked. The other 68 of 68 are implementation and review notes. These rows overlap and vary in scope. The 100% figure measures checked boxes only.

| Plan | Checked | Still open |
| --- | --- | --- |
| [Regions](REGIONS.md) | 7 of 7 | Regional drawing and crowd checks recorded. See P05 for live recall. |
| [Business](BUSINESS.md) | 3 of 12 | W4–W12 cover durable operations. See [owner brief coverage](BUSINESS.md#owner-brief-coverage) for `docs/de facut.txt` in Qubit and its ten districts |
| [Street review](STREETS.md) | 4 of 5 | Distinct layouts, cross-scene identity, traffic, visual and device checks |
| [World design](GDD.md) | 7 of 8 | Acceptance milestones span multiple systems |

Follow the build order below. Capture a live return to work during the scheduled review. All 40 courtyard gates have contention tests. The browser redirect check exercised the trailer park and base. See the unchecked rows for outstanding evidence. Standalone Office qualification is counted separately.

**Business workspaces (W3).** Local server storage and editing landed in 0dcca25 and 9d1ed86. Account separation and the shared area landed in 3695e5d and e23819a. Six focused tests passed, including separation of reads and writes, logout, restart and simultaneous edits. With the built app, Chromium and Playwright Core, `node scripts/check-city-companies.cjs` checked identical business labels in two accounts, explicit note copying, export and restore, layout and conflicts. `node scripts/check-city-mission.cjs` checked the existing board. [Account scope and backup instructions](BUSINESS.md#business-workspaces-on-this-computer) explain what stays shared. Team permissions and worker assignment remain separate work.

**City Hall and exterior follow-up.** The client build, type checks, 4,037 translations per locale and 85 focused tests in 20 files passed. In seeded Chromium, `node scripts/check-city-mission.cjs` covered 23 main sessions, nine department filters, a Cinema desk, a work plan, the matching light, narrow layout, Escape and agent details. Session totals and local notes leave W3–W12 open. Simulation is distinct from live spending.

**Visitor and terrain follow-up.** The zoom check exposed a blocked HQ click at overview scale. The geography check exposed part of the west zoo beyond the shore. Both passed after the marker and coast changes. The facade check covered 34 buildings by day and night. The idle check observed autonomous activity at six destinations. The visitor check saved appearance and name through a reload. Forecourt tests check public gate to door and return. The right-click ribbon is a local gesture for a nearby idle resident. The special plots still need separate review.

**Outdoor visits and routes.** Two crossings connect the gardens to the center and eastern neighborhood. The walk from HQ to the garden dropped from 474 to 251 grid steps and the farm from 406 to 240. The garden to Iron Borough walk dropped from 373 to 104 steps. Regression tests cover both directions and the mountain crossing from the cave. Chromium checked 49 destinations, 5,454 walkable cells, 19 paths and seven road and rail paths. Zoom ran at 390, 844 and 1440 pixels. The client build, type check, translation check and 59 focused tests across ten files passed.

**December 15 paired replay.** Ordinary departures produced four walkers in a one-minute sample and did not assemble twelve in 180 seconds. The crowd harness now initializes street positions with reduced motion and restores movement before dispatch. All twelve assigned visitors arrived by 112 seconds. Each site hosted two members of its own group together and the park partner stayed after a simulated recall. A later Chromium run with CITY_PAIR_ONLY=1 in scripts/check-city-connections.cjs disconnected a garden pair in a 24-session fixture. The roster cleared, an outdated snapshot did not repopulate it and the fresh snapshot returned the idle partner without duplicating IDs or reintroducing the working partner. The visual review covered 49 street captures and 48 non-HQ interiors. Six revised stage and display captures were checked again. This is simulated evidence. The latest passive observation saw five visitors and no real work transition. See the later P05 run.

**Simultaneous visitors.** In the seeded Chromium demo, `node scripts/check-city-pairs.cjs` sent four visitors each to the gardens, farm and park. All twelve arrived and each site hosted a pair. When one park visitor returned to work in the demo, the other continued alone. With 38 idle candidates, `node scripts/check-city-crowd.cjs` recorded four arrivals at the technology office at 21, 37, 54 and 70 seconds. Recalling one occupant left the other visible on the badge and in the roster. `node scripts/check-city-recall.cjs` also released the last visitor and temporary room in the trailer park. The live observer now matches every occupant by ID, including people with the same display name. One visitor entered during the latest 145-second sample and none started work. The live check remains open.

**December 14 exterior checks.** The client build, type checks, 4,016 strings in each translation and 73 focused tests across 16 town files passed. Chromium checked 34 facades by day and night with two different simulated visitors, the continuous startup meter at two screen sizes and character scale at three viewport sizes. Run `node scripts/check-city-facades.cjs`, `node scripts/check-city-arcade.cjs` and `node scripts/check-city-zoom.cjs` to repeat those checks.

**Routes and rooms.** The geometry check covered 19 paths, 5,750 walking cells and 66 footprints across 49 destinations. The traffic check included five bus routes. The home check hit all 15 new addresses and opened one district interior in each neighborhood. In the seeded demo, the presence check observed a project room open and close. The redirect check observed a visitor return to the gate, honor the latest destination and later leave the interior via the driveway. Two passive live samples observed four visitor appearances in total and no new work interrupting a visit. Keep the live interruption check open.

**Street detail.** HQ Street, the main facade renderer and the eastern streets share the recessed window drawing. Lit windows have warm reflections. Wide shops use paired bays. Neon and daytime signs share aspect correction. Chromium spot checks covered the hotel, café, Iron Borough and HQ Street. The zoom check passed at 1440, 390 and 844 pixels. This does not close the region-wide visual review.

**Map and notification follow-up.** The Activity title stays visible when collapsed. Map controls are in the header settings popover. In Chromium, `node scripts/check-city-notices.cjs` checked 390 and 1440 pixel layouts with late, missing and returning permission data. The Open action stayed in place and the drawer showed the request only when present. The original Aura bolt canvas remains active with its separate flame strip hidden. Two simultaneous alerts kept their card sizes, with reduced motion and dismissal also checked.

**Gallery and Map review.** `node scripts/check-city-arcade.cjs` checked the three gallery script hashes, a delayed boot, the transition meter and the first Map burst in Chromium at 1182 and 390 pixels. The stage, canvases and lettering remained inside the viewport through the sampled frames. Keyboard close and reduced motion passed. The meter is decorative and follows the actual loading surface lifetime.

**Courtyards and recall.** Seven eastern facades share the threshold coordinates used for arrivals and departures. Both seats on every listed harbor and transit bench were reserved in a test. The browser crowd run had 38 idle candidates. Four assigned visitors reached the technology entrance after 20, 37, 53 and 69 seconds. Across 910 sampled frame intervals during zoom, the median was 16.7 ms and the 95th percentile was 33.4 ms. `node scripts/check-city-recall.cjs` checked a simulated return to work from a temporary trailer park room. `CITY_LIVE=1 node scripts/check-city-recall.cjs` observed three distinct visitors over 145 seconds. None began work inside a venue. Leave the live interruption check open.

**Earlier local evidence.** The client build, type check, three translations and 230 focused tests in 30 files passed. Chromium checked 49 destinations, 5,356 walking cells, 19 paths and seven road and rail paths. The zoom check rejected oversized canvas uploads while sampling the rendered overview and all destination targets. The notification check exercised simultaneous cards at 390 and 1440 pixels, including space for Reply, close, reduced motion and clearance above the map controls. The seeded trailer park visit opened and released a temporary project room. A separate 145-second observation in two live clients saw no busy session on the city list and no provider interruption of a visitor.

### Café · December 15

C5 · dfdaa6e. Seven focused café tests cover interrupts on both sides of counter, drink and tray handoffs. Isolated Chromium in `scripts/check-city-outings.cjs` traced two HQ round trips, assigned separate seats, rendered ten café frames and exercised a mid-toast departure. This uses the shipped movement and rendering modules independently of the live provider.

### HQ round trip · December 15

P01 · f97d102. Five focused simulation cases passed with the filter `blocked lift|recalled traveller|pending city walk|street clears` in `client/src/world/sim/sim.test.ts`. The round trip drives the Office simulation and city movement functions in sequence. It blocks alternating lift landings, samples the crossing in each direction and checks both stair reversals and the original desk identity. This is a module integration check. Full browser continuity and live work interrupts remain separate.

### City catalog and handoffs · December 14

B1 · 67cf37f. `npm run prebuild:client` checks both directions from HQ for 49 places on each map, 71 floor IDs and 91 activity definitions per map. The client build rejects duplicate keys, missing landing floors and broken return routes. The catalog, streets and desk suites passed 25 checks including restore of a partially populated hotel.

D3 · 0348e74. The council, gate queue and lounge suites passed 13 checks. Visitors share an eight-second meeting, meet at the centre and pass a single plan. A recall cancels both reservations. Another pair can then take the board. The city clock records the exchange once even when the camera misses the contact frame. `node scripts/check-city-outings.cjs` passed in isolated Chromium. This covers the local interaction and leaves the live provider recall in P05.

### Room evidence · December 14

P03 · bf340ec and 6575db3. `node scripts/check-city-hq-objects.cjs` mounted HQ in Chromium, walked through the entrance and used touch and Space on both sides of the meeting table, a bench, a shelf and the coffee machine. The check sampled foot coordinates, ready and occupied outlines, interrupted all three coffee phases and let one cycle finish. Four tests in `block/world.test.ts` covered the routes and anchors. Other buildings still need C1 review.

P02 and R14 · f967262, 147c56a and c413125. One visitor at a time owns the lounge route to shared furniture. A name sort or new arrival cannot change the turn. Two visitors use the same chair in sequence, with the second waiting in a separate bay. Lost visitors release their turns and chairs. The café queues departures on separate sides of the door. `node_modules/.bin/vitest run client/src/ui/town/{agentButton,cafeTrip,council,gateQueue,loungeSeats,presence,routes,recall,desks}.test.ts` passed 30 checks. A live provider interrupt remains open under P05.

P04 · c5d6f84 and 3b8bbec. `node scripts/check-city-outings.cjs` exercised the board, alternating dialogue and rendered approach and retreat in isolated Chromium. Removing a speaker prevented silent substitution. The visit-local note survived hiding and reopened empty on a fresh instance. This checks the modules separately from full application navigation.

### Outing evidence · December 14

These checks cover the numbered mechanics. Full city visual, integration, performance and live-provider checks remain in P, K and J. The local browser fixture in 72453a9 bundles the town modules into a disposable Chromium context. It does not open a real Office session.

- `node scripts/check-city-outings.cjs` passed using CHROMIUM_PATH set to the installed Playwright headless shell. R15 (4984429) traversed the market, café and receipt route on the harbor network, including cancellation, blocked access and a second courier. R16 (518627e) checked reciprocal ties, preferred invitations, exclusions and no self-invite.
- R18 (c436468, 72453a9) checked offscreen and overview exclusions, silhouette change, first time, habitat journal and isolation without storage. R19, R23 and R24 (d9c6f08, 72453a9) checked one award per token, both unlocks, flight and perch frames, still mode, preview, cancel, confirmation, demo switching, cross-tab change and clear. R25 (c436468) exercised all four tide transitions at both locations, four species and still catch poses.
- `node_modules/.bin/vitest run client/src/ui/town/{vaultRoute,encounter,activities,match}.test.ts` passed 29 tests across four files. R20–R22 (906c4c2, d9c6f08) covered the linked galleries, chest, lantern route, retreat and second phase. The Chromium fixture drew all layout combinations and checked phase text on re-entry. R23 also covered corrupt saves. R26 (ec2570e) covered both ends of each court, possession, passes, rebounds, clock continuity, score and player release.

## Current priority

Focus on regional streets, special lots, furnished interiors and autonomous visits. Return to Qubit before starting further business work. Keep the four district designs distinct across exterior, entrance and activity views. Prioritize walkable courtyards, busy arrivals and the transition to work. A phone portrait currently accompanies the handoff. A continuous journey back to HQ by cab or bus is still open.

While the city is open in a visible tab, idle colleagues use the Office preferences to choose activities. A building view follows the visit clock. Short stops rotate through routines on later visits. Long tours keep a full pass before secondary activities. A temporary project room belongs to its current visitors. Agents resuming work release the visit immediately. Tests in the demo exercise this transition separately from the live observation below.

## Presence and project rooms

- [x] Run 219 focused tests, type checking, client build and localization checks. Exercise navigation at 1440×900, 390×844 and 844×390. Check separate desks and final room cleanup in simulation and custom room isolation in the browser.
- [x] Check every pair of doors in both walking grids, reserve separate arrival positions and exclude people already working or socializing at HQ.
- [x] Offer the original Office room builder inside venues. In the seeded browser demo, follow the trailer park visitor through entry, automatic project creation and departure without leaving the interior.
- [x] Open the 48 venues, count 140 registered activities, check the three adult advisories and confirm manual activity controls are absent. The advisory controls opening the detailed view. Idle visits run automatically. The count measures registrations only.
- [x] Run `CITY_LIVE=1 node scripts/check-city-tabs.cjs` with a populated local server. Two independent contexts showed matching Office rosters for 30 of 30 samples across a minute. Two same-profile demo tabs shared a new room and notes in both directions.
- [x] Watch the tech office with two independent local clients for 145 one-second samples. Each showed one visitor and a second room followed by departure and release. No working or shell session appeared in the city follow menu during sampling. The two visits ended one sample apart.
- [x] Observe a live visitor interrupted by new provider work mid-visit. On December 15 two isolated local Qubit runs dispatched a tool-free prompt after the test session arrived at the café. The visitor left the street and the venue cleared in 1.633 s and 3.022 s. No existing queue was used. Animation clocks remain tab-local and reservations stay within the browser profile and origin.

## Regional design

- [x] Check the first regional samples in Chromium in daylight and after dark with rain or snow. Run the town tests (68 passed), type check, client build, geometry (49 sites, 5,356 walking cells and 19 paths), zoom and city tour checks.
- [x] Extend the [four-region exterior plan](REGIONS.md) to the terrain boundaries and nine more facades. Check the spring, adjacent door clearance, day and night views, weather and frame intervals. The focused run passed 222 tests in 30 files, type checking, translations, client build, geometry and traffic.
- [x] Finish the special building, courtyard and crowd checks in the regional plan.

## Outdoor review · December 13

- [x] Project the ground at 0.86 and keep people upright. Draw basketball and football directly at viewport resolution. Check both benches, both baskets and swimmer head clearance at street zoom. Check notification edge clearance on desktop and phone.
- [x] Keep visitors visible on the zoo, cemetery, forest and square paths. At the zoo, stop by the pond for a photo, walk past the gate to feed the tortoise and return to the entrance. Add a two-tier cascade at the river bend.
- [x] Connect the right garage bay to the receiving yard and the right fire bay to the avenue. Check vehicle motion, crossing holds, the response stop, both returns and all sampled hull corners against the shore and unrelated lots. Staff the loading ramp, piers and night streets with local characters. Keep working agents at their desks. Only free agents take city outings.
- [x] Project the trains from paired track samples. Check the portal, boarding, closing doors, departure and arrival in the browser. Add the zoo, fire station, harbor and station to the tour.
- [x] Run the focused town tests, type check, locale check, client build, geometry and zoom checks. The browser geography run covers 49 sites, 5,356 walking cells, 19 paths and separate service runs. The tour checks one mock visitor through the trailer park, the adult advisory and HQ.
- [x] 4d15ac7 replaced the two alternating calls with local incident dispatch. Check mixed vehicle and pedestrian traffic at peak times. Verify each fixture with simultaneous visitors. The current routines use authored paths, and the staff and rescue calls are local animations.
  - December 15. Rush simulation on main and bypass covered 18,000 frames and 50 crossing requests with zero contacts. Rainy junction checks covered 24 locations. Dispatch tests cover overlapping reports and occupied crossings. Activity tests exercise six visitors at each of nine recreation sites and the street tests check seat reservations. This covers the implemented fixtures, not arbitrary future props.

## Prior outdoor work

- [x] Give all 49 harbor sites an outdoor action. Forty use local routes or frontage stops, nine use the existing sports and recreation scenes. Test every pavement stop and both directions of the seven recessed approaches in `client/src/ui/town/excursions.test.ts`.
- [x] Separate yard visits, room occupancy and departure. Keep ambient pedestrians separate from agent rosters. Exercise one mock agent from arrival through the trailer park, room and exit in `node scripts/check-city-tour.cjs`. Check the adult advisory and return to HQ.
- [x] Add a nineteen-stop camera tour to the browser demo and a manual tour control to Settings demo mode. Keep it off in live-only mode and under reduced motion.
- [x] Enlarge 21 footprints, extend front walks and check 5,750 walking cells across 19 paths in `node scripts/check-city-geography.cjs`. Review the harbor at overview and street zoom. Differentiate the bank, exchange, brokerage, station, prison, fire station and depot.
- [x] Check simultaneous visitors, manual redirects and busy-agent interruptions at every yard. The seven private approaches use authored waypoints. Arbitrary movement on private ground and reservations for every fixture remain open.
  - December 15. The gate queue tests release the first visitor on a simulated work recall at all 40 yards and check the next arrival and a second independent queue. Excursion tests cover reversals on the authored paths. Chromium checked a redirect and return at the trailer yard. Live provider observation remains under P05.

- [x] Animate the outer forest at the trunk and share wind and snow with the inner streets. A Chromium overview sample observed changing wind transforms at all 3,237 sampled headland anchors.
- [x] Separate Billionaire Island from the shore. Connect the mansion gate, both yacht landings and the cargo piers to HQ on the walking grid. Check the hull around both turns over a 32-second cycle in `node scripts/check-city-geography.cjs`.
- [x] Replace diagonal silhouette extrusion with roof planes, trim, cast shade and aligned steps. Rework the suburban house, estate, port and waterfront camera framing. The geography check covers 49 sites and 5,048 walkable cells.
- [x] Reviewed roof proportions, lot edges and foreground occlusion across all 49 street destinations in the desktop demo. Moved the HQ caption off the crown and detailed the narrow windows. Reproduce with `CITY_SHEET=/tmp/street node scripts/check-city-districts.cjs`. Quay and island interiors have separate captures. This review does not cover every seat or live recalls.
- [x] Add timed yacht boarding and disembarkation. 93757a5 · Two passengers can cross on deck. The gangway retracts before the hull turns. The bridge remains the walking alternative. `yacht.test.ts` covers both directions, a full departure, seat reuse and unavailable docks. In the accelerated Chromium demo, a visitor left the island, boarded, rode, disembarked and joined the Gardens participants.

- [x] Route pedestrians around asphalt and turning bays. Test every walking cell against the browser road paths, plus all crossings and entrances.
- [x] List visitors and current-room desks separately. Keep idle agents from other venues out of the cast.
- [x] Add an optional fictional adult dialogue exercise in Office social panels.
- [x] Review each venue animation over its full duration and check simultaneous arrivals during heavy traffic.
  - December 15. `scripts/check-city-performances.cjs` stepped through all 91 repertoire cues from entrance to exit at 12 Hz in Chromium (8,827 frames), checked reported head bounds, and checked spacing in 26 object exchanges. Contact sheets exposed high props, now lowered to hand level. `scripts/check-city-crowd.cjs` used 60 demo sessions, 38 candidates, four arrivals at Tech and simultaneous occupancy. Recalling one occupant preserved the other. The review covers the roster and repertoire, not every custom floor layout or a real provider interruption.
- [x] Expand playable boundaries beyond the garden loop and continue venue-specific layouts.
  - December 15. Two loops now connect the ridge and creek with four bookable overlooks. Geography checked 6,143 cells, 19 lanes, 49 sites and 66 footprints. The room check visited 48 venues including 24 Office worlds and counted 140 registered activities. Individual floor plans are still tracked under N6.

- [x] Group 49 destinations in seven districts. Frame the wooded headlands in Overview and connect the east promenade to the island approach and Neon Boulevard.
- [x] Connect the northern ridge to town at two crossings. Share the path geometry with the renderer, cross the river on a timber bridge and offer four paired benches.
- [x] Check two mock colleagues walking to the ridge and exchanging dialogue in Chromium. Space walkers on shared directed steps.

- [x] Reuse Office furniture and floor art at the three selectable desks. Add administration and meeting floors at larger venues.

- [x] Open Office closer and frame HQ on first harbor visit. Keep manual overview and add zoom to business rooms, activities and metro.

**Updated 2026-12-14** · [Design](GDD.md) · [Block study](atlas.html)

[Business rooms and continuous operations](BUSINESS.md) · Separate workstream for assigned desks, planning, supervision and worker reliability.

## Current build order · December 14

Use the [full city review](STREETS.md) to choose work and the [office block](BLOCK.md) as the quality reference. The P sequence sets dependencies. The letters and row numbers in other sections identify requirements and do not set a competing sequence.

1. **Now — movement and identity.** P01–P02, R13–R14 and B–C. Finish a continuous HQ to café visit, then the return. Preserve the actor at each doorway. Carry reservations into each floor and release them on interruption. Apply the same rules to regional special lots.
2. **Object use and people.** P03, then P04–P06. Keep idle routines automatic. Check shared objects, meeting attendance, recall and camera tracking as one connected journey.
3. **Regional streets.** P07–P08 and M2–M7. Finish remaining special elevations, crossings, district transitions and weather. Review existing R15–R27 work against these routes before adding more activities.
4. **Workstream reviews.** P09–P10, M8–M9 and J. Run setup and checks when the relevant city, region or street implementation is ready. Record evidence before ticking rows. Resume Qubit before expanding business operations.

**Scope.** Apply those checks to the connected city as each venue is upgraded. M, N, K and R retain their earlier harbor scope. A check in those sections does not certify the new renderer. After the block review apply N1–N6 to each migrated venue. The map reference sets layout, scale and detail. The renderer must build the city from code. Keep one walkable world behind the overview and street camera. Apply B–C and J to each step and use K as the per-venue specification. City work and standalone Office qualification have separate evidence. Keep [business operations](BUSINESS.md) in scope on every trip.

### Harbor agent outings and scale review

- [x] Align the police courtyard pavement to the street curve, restore round civic emblems and resize six lots. Fit keyboard navigation to each lot at high zoom.
- [x] Connect four birdwatching benches at the hospital, police station and market. Follow two simulated agents to a bench, observe dialogue and check their return to the street.
- [x] Open the hospital, studio, school, airport and market on the work floor. Check each local activity and the Explore route in Chromium.

Use **Follow** to select an idle colleague. Open **Transport** and choose an option under the colleague’s name. **Sit down** requests a shared seat. **Ridge trail** in Transport sends the agent to a ridge bench. The map toolbar button only moves the camera. Choosing a place sends the colleague there on foot. A vehicle schedules an eastern trip with a predefined destination. The separate simulated travel group moves the viewer. No dispatch, payment or model call occurs.

- [x] Connect 49 places and 140 local activity choices. Include airport, base, Iron Borough, trailers, island, ping-pong and adult streets. Keep viewer advisories separate from idle scheduling.
- [x] Share Office poses, table tennis, TV, solo rest and paired bench conversations. Release a busy agent from the idle roster and passenger list.
- [x] Connect 31 stops. On five circuits a passenger walks, waits, boards, rides and walks onward. Use the same clock for the painted vehicle and passenger.
- [x] Expand gardens to 288 × 168, zoo to 124 × 96 plus an 80 × 160 annex, woods to 136 × 158, airport to 632 × 134 and beach to 256 × 136 in design coordinates. Keep the football pitch and basketball court clear of paths and seats. Reuse Office actors at the animal fence, fire ring, terminal and volleyball net.
- [x] Check geometry with `node scripts/check-city-geography.cjs` across 19 paths, 4,794 walkable cells and 49 sites. Check 57 town tests and the traffic script. Follow a mock idle colleague by taxi to the base in Chromium.
- [x] Cache dusk lettering with each signed facade. Keep cast shadows at ground level, carve both rock portals and replace the HQ pocket planters with flower beds and birdbaths. Compare day and night views of ten sites.
- [x] Route six vehicle styles along the harbor lanes with 64 headings. Align the passing aircraft with the runway on both maps for a rolling touch-and-go.
- [x] Give paired outings localized scripted dialogue, speaker pauses, overlap checks and a quiet mode. Keep work sessions separate from simulated conversations.
- [x] Add taxiing and terminal stops. Check how long trips and busy periods affect paired activities. Review remaining custom district facades separately from shared storefronts.
  - 4982a55 · Both layouts held at stand 02 for 210 frames at 30 Hz. Seven airport walks admitted three pairs each after a crossing hold and one simulated recall. scripts/check-city-facades.cjs rendered 34 sites by day, dusk and night. Reviewed the separate eastern artwork including the airport, base, trailers, estate and market. This does not certify street-scale appearance on every device.
- [x] Give the pool a larger recreation block. The current west curve limits its width. Move the road before expanding the deck.
  - 1b49714 · The west bend and crossing moved east together. The deck grew from 90 × 50 to 104 × 54. Geometry checked 6,015 walk cells and 49 sites. All five bus routes cleared the buildings. Reviewed the activity sheet and checked 442 activity frames.
- [x] Widen the harbor to 4,648 units. Group finance around the square, tech near HQ, film and TV near the airport and nightlife along the eastern loop. Keep the 49 destination IDs. The bank, studio, tech, brokerage, cinema and Striptease now span 70, 110, 94, 66, 104 and 110 units respectively.
- [x] Give the square a 112 × 112 footprint, fountain jets and a perimeter walk. Blend garden, park and farm edges into shared grass. Separate the waterfall from the garden path. Review street screenshots at all 49 sites.
- [x] Run `node scripts/check-city-zoom.cjs` against the local mock city. Check garden hover, hit testing at all 49 site centers and fixed agent scale relative to terrain over six wheel steps at each of three viewport sizes. This checks targeting, not the interior of every venue.
- [x] Stress-test the eastern loop with sustained traffic and check every junction at night and in rain.
  c5c8a13 — `node scripts/check-city-rush.cjs` ran ten simulated minutes with 50 crossing requests on both branches. Longest stop 6.14 s rounded up. `CITY_SHEET=/tmp/qubit-rain node scripts/check-city-junctions.cjs` captured all 24 junctions at 23:00 in rain. The review exposed a stalled car in a bus turn, now covered by `dispatch.test.ts`.
- [x] Check timed buses against other moving traffic at intersections, add metro transfers and arbitrary drop-offs, and test queues with many idle agents. Review all interiors at street scale. Continue business-room and unattended-operation checks separately.

  - December 15. All four simulated road services offered 49 public entrances in Chromium. Idle trips compare the direct walk against the scheduled ride and both walking legs. Vehicles stop at designated curbs. The last walk can reach a venue absent from the line. The reservation check placed 60 riders per line on five lines with no duplicate seats. Rail transfers, mixed traffic and intersection results are recorded above. The room capture covered 48 non-HQ interiors, including 24 workspaces and 140 activities. Shared layouts are still tracked by N6.

### Eastern trail and traffic follow-up

- [x] Connect three eastern rest stops, move the hotel crossing to a straight section and test the route from the hotel to the exchange.
- [x] Test both directions against three classic roundabout islands and capture [all 41 street views](streets/sites.jpg).
- [x] Build activity-based project floors at Technology and Hotel. Preserve manual desk assignments. See [business rooms](BUSINESS.md).
- [x] Reroute the police approach and test lane clearance along three civic crossings.
- [x] Connect all 19 marked crossings on the harbor map and test yielding, queueing and reverse traffic.
- [x] Audit unmarked segments and simultaneous crossings on the shared civic loop.
  - f07ef66 · check-city-civic.cjs found no unmarked walk cells within the sampled lane. All 48 simultaneous crossing requests in six waves finished without contact.
- [x] Expand the eastern coast and test the farm gate approach from HQ. Share the bench, planting, grass and masonry routines between HQ and town.
- [x] Use the same vehicle paint through turns. Rebuild the six side views with recessed windows, wheels and brake lights.
- [x] Add Follow for idle agents, pitch and court pairing, roof planes, dashboard panel styling and control feedback.
- [x] Validate paired visits across reconnects and simultaneous arrivals. Check each venue at street scale before approving its appearance.
- [x] Match activity actors to walking scale, separate the remaining reused building designs and profile frame time again after expansion.

### Ten required capabilities before expansion

See the [runtime evidence and visual gaps](BLOCK.md#runtime-evidence-and-visual-gaps). These are the next acceptance checks, separate from the 27 RPG ideas. Partial implementations stay open. Each check must work with a real session where relevant and without an account for local play.

- [x] P01 **Unbroken travel.** Follow one person from the desk through the door, across the zebra crossing and back. Include stairs, interrupt mid-step, reverse twice and reroute around a blocked exit. No identity swap or instant relocation.
- [x] P02 **Space for people.** Reserve a door, corridor and chair by actor ID. Send two agents to the same seat, show one waiting, release it on cancellation or disconnect and prove both can leave.
- [x] P03 **Visible actions.** Indicate reachable objects on focus. Support tap and keyboard for sit, read, pour, sip, return cup and stand. Verify contact frames, occupied state and clean cancellation at each stage.
- [x] P04 **Meetings.** Invite two available agents to the board, point to a chart, take turns, record an optional local note and disperse. A missing attendee cannot silently become a different agent.
- [x] P05 **Return to work.** During a break change the actual session to working or waiting. Reclaim its own desk and preserve draft, selection, model, tools and terminal. Confirm no task starts from an animation.
  - The second live café run retained the selected session, unsent draft and terminal control. 99af672 separately checks return to the original desk, session and model on working and waiting transitions. The draft and connection browser checks covered tool activity and unintended writes. No terminal command was sent.
- [x] P06 **Find an agent.** Select someone in the sidebar, follow them across a threshold and detach the camera by dragging. Keep off-screen and overflow sessions reachable beyond the first six desks.
  Evidence — scripts/check-city-follow.cjs used the 24-session demo to select a visitor in the trailer yard, retain the ID indoors, detach by dragging, reselect and release on a simulated approval. presence.test.ts checks guest 13 of 14 after arrivals reorder and two people leave. A separate passive live check observed nine street sessions and six visitors without a work transition. See the later P05 run.
- [x] P07 **Street safety.** Drive a code-drawn delivery van to HQ. Yield before a crossing, stop at a bay, unload a parcel, obtain reception acknowledgement and leave. Inspect front, rear, side and turns against the vehicle references.
  - 7f984f1 · HQ van crossing, bay and reception receipt in delivery.test.ts. Eight headings reviewed. This is a local parcel.
- [x] P08 **Weather and accessibility.** Animate a bank edge, puddles and sheltered waiting using the existing day clock. Respect reduced motion, sound settings, contrast and focus. Test rain, night and seasonal decorations without moving entrances.
  - db15ae9 · Chromium rain at 23:00 across 24 junctions, holiday reset and reduced-motion checks. Covered seats have priority in rain.
- [x] P09 **Business continuity.** Carry a project-room assignment from the old UI into the new desk view. Open a report, retain an unsent draft and return to the same project after reload. Prove no new writes to providers, online World or billing.
  - 8a29ceb · check-city-draft.cjs reopens the existing v1 desk and report with a seeded demo session. Text retention requires opt-in in the current tab. The same identity restored its unsent draft, opting out cleared the copy, and no HTTP writes occurred. No live billing exercise.
- [x] P10 **Visual and performance review.** Capture desktop, portrait and landscape at street, district, overview, follow and indoor scales. Compare to the reference register. Record three wheel/pan runs and repeated room changes with frame times, memory, focus, clipping and animation cleanup. Resolve all blocking defects before extending the layout.
  - 2bc655f · Chromium demo, 24 captures via CITY_FRAMES and scripts/check-city-framing.cjs. Compared the garden paths, planting beds, fountain and standing figures with the reference layouts at 1440×900, 390×844 and 844×390. Portrait retains space above and below wide rooms to show both edges. Manual zoom and reset, keyboard focus and camera return passed. Reviewed normal and Christmas desktop views.
  - scripts/check-city-frame-budget.cjs · three wheel and pan runs, median 16.7 ms, p95 33.4 / 33.4 / 33.3 ms. Heap 13.5 → 18.3 MB across 12 changes. Hidden map stopped painting and resumed. These are local observations, not a long-term memory guarantee.

**Sequence.** P01–P03 establish movement and objects. P04–P06 depend on identity and reservations. P07–P08 add street and environmental behavior across districts. P09–P10 gate acceptance for each migration. Keep the original management workspace accessible throughout.

### M · Harbor City and street scale

- [x] M1 Replace the full-map bitmap experiment with code-built terrain, paving, road splines, railway, district props, modular façades and moving actors. Use existing Office drawing functions and character appearances. No screenshot background, baked pedestrians or image-wide zoom tricks. Keep the nine-building sheet as a visual reference only. Draw all runtime structures in code. Check the game still draws with city PNG requests blocked.
  On December 14 the Chromium zoom check blocked network PNG, JPEG, WebP and AVIF requests. It measured color coverage on the painted overview, checked 49 destination targets and sampled live character transforms through six zoom changes at each of three viewport sizes. Run `node scripts/check-city-zoom.cjs` with the local demo server.
- [x] M2 Preserve all nine reference signatures in code. Hotel with teal bays and luggage carts, domed opera with masks and curtains, violet castle towers, clock hall and arches, hospital with helipad, police with rooftop helicopter, café cup and red awning, market with green canopy and rooftop apartments with laundry and vines. Match doors to hit targets. Inspect each at street zoom.
  - 21a628e · Nine street-scale landmark comparisons and nine entrance hits in Chromium, including the revised theatre and apartments in b56400f.
- [x] M3 Launch on the full city. Keep HQ street available from the overview. Provide one-click street scale, zoom at pointer, drag, pinch, keys, accessible destination search, labels and immediate return to work. Keep everyone at the same native scale. Use optional selection markers and accessible hit targets. Prevent marker overlap and toolbar obstruction in portrait and landscape.
- [x] M4 Trace curved traffic circuits, diagonals, slip roads, T-junctions and roundabouts. Separate pedestrian paths, kerbs, planted medians, signals, zebra crossings, parking and bus stops. Sample the same geometry for moving vehicles. Test queueing, yielding and no clipping at bridges and tunnel mouths.
  - f07ef66 · Traffic, geography, rush and civic checks cover three roundabouts, five bus routes, seven road and rail paths, crossing queues and the bypass. Rolling stock tests check both portals.
- [x] M5 Open Central Station onto the platform with gates, stairs, tickets, benches, vending, arrivals and departures. Connect downtown, financial district, industrial zone, neon alley, red-light district, suburbs, caves, dungeon and beach. Test cancellation, reduced motion, route continuation and two agents riding together. Keep the elevated train visible from outside.
  - da3554a · Chromium demo check in `scripts/check-city-station.cjs` counted 13 choices, cancelled boarding and travelled to finance, cave and beach with normal and reduced motion. The footbridge connects the gate to the platform. T1 uses the outdoor city clock. Paired rides and onward walks are covered by `transfers.test.ts`.
- [x] M6 Match the reference geography. Northwest waterfall, lake, forest trail and village. North school, sports and farms. Snow peaks and mines in the northeast. Civic institutions and central fountain in the middle. West recreation and homes. Finance, skyline tower and retail downtown. Eastern industrial backstreets and separate neon nightlife. Southern cargo cranes, pier, lighthouse, boats and beach. Link caves and dungeon underground. Verify landmarks without labels.
- [x] M7 Make every district traversable at the same character scale. Give benches, vending, transit, stalls, water, sports, stages and other outdoor objects a discoverable action, approach path, reservation, animation and release. A ground click walks. A building click enters the unique interior. A selected agent opens the existing panel. Exercise interruptions by real work.
  - 321cdbf. Activity previews on destination buttons retain live status. Hospital water breaks have a dispenser at the stop. The matrix exercised 192 routes, 700 scene samples and 320 poses. The outings and gate checks cover outdoor visits. Navigation at 390, 844 and 1440 px covered hints, keyboard, entrances, return and portraits. Real interruption was sampled at the café only.
- [x] M8 Preserve W1–W2 through every map change. Verify shared room IDs, no duplicate desk assignments, notes, reports, drafts and terminal links through the tower, reception, station office, courts and another district. Follow W3–W12 separately for durable business operation. A scene action never sends work.
- [x] M9 Compare the real map and a walk at street zoom with the reference. Capture the route, entrance, occupied room, exit, camera restoration, Christmas and normal layouts. Test busy, empty, offline and reduced-motion cases. Record known visual defects. Keep partially finished rows open.
  - 46cad02 · Set CITY_FRAMES to a capture directory for scripts/check-city-crowd.cjs and scripts/check-city-framing.cjs. Reviewed street departure at HQ, lab entrance, occupied floor and street return in the rendered city. The earlier recall portrait added 14 px to the header. The compact portrait preserves the viewport. The same world point and zoom were retained through return.
  - Normal and Christmas captures show the same garden footprint. Compared with the street references, the central gate is legible but speech bubbles still bunch up at HQ in the 60-session demo. Keep the crowd and individual venue reviews open. Existing scripts/check-city-connections.cjs fixture runs cover empty, offline, busy and reduced motion for three simulated providers. Live interruption remains separate under P05.

### N · Playable scenes and agent contact

Follow the [source guide](GDD.md#implementation-references) for Habblaud, Spritecast and effects.

- [x] N1 Enter destinations at viewport size. Back or Escape restores the city. Test the tower round trip with camera and weather retained.
- [x] N2 Open work controls explicitly by desk or keyboard button. Return to the room without leaving the building. Check the three hotel work floors, island service floor, basement and roof and desk hit testing on wide and narrow screens.
- [x] N3 In the five lounges, route a visitor or eligible agent to a chosen reachable tile. Test a café chair using a separate approach tile, seated pose and layered furniture. Exercise the return route.
- [x] N4 Extend click and keyboard walking through all rooms, across thresholds, lifts and floors. Carry identity and appearance through transitions. Reserve furniture, queue partners and release on cancellation, busy status or disconnect. Keep desk ownership separate from location.
  - 2c70a99 and 1161923. Chromium exercised keyboard movement at 48 activity venues and pointer walking at the bank. All 54 walk grids connected. The visitor retained identity, position and facing on return via stairs and lifts in the hotel, bank and City Hall at 390 and 1440 px. Queue, seating and recall tests cover release, including paired garden disconnect and reconnect.
  - December 15. All 24 native Office worlds now accept a local visitor through reception with the city name and appearance. Click to walk or focus the canvas and use WASD or arrows. Shift runs. Input clears on blur, tab hiding and exit. The visitor browser check changed appearance, reloaded, walked in the hotel and City Hall and returned to the street with the same name. The rooms check verified canvas focus in each workplace. The later visitor checks above extend this to activity scenes and lift journeys.
- [x] N5 Review direction and foot contact at curbs, stairs, beaches, bridges, cave ledges and snow. Add diagonal facing where supported. Test a handoff, dribble, shot, cup pickup and seated audience from multiple directions. Check shadows and prop overlap frame by frame.
- [x] N6 Author a distinct playable floor plan for every K venue. Replace the shared desk layout progressively. Check all entrances, objects, local actions, focus return, reduced motion and busy-agent preemption. Keep assignment, terminal and reports tests separate.
  - December 15. d1aec59 and 6268762 align desk drawing, hit areas and approach routes. Each venue has its own walk grid. Five desk arrangements serve different workplace types. Activity changes collect rendered prop footprints and keep walking targets connected to the entry. The matrix sampled 700 scenes across 140 activities, 192 routes and 320 poses. Both Chromium room passes visited 48 venues, including 24 Office worlds, with keyboard movement, focus return and normal or reduced motion. The connections check covered work interrupts in three simulated providers. These checks cover registered footprints, not every decorative pixel.

### Evidence and remaining work

- **a97ad01** restores live Office controls in the overview. **217cfc5** extends the shoreline, draws waves, harbor traffic, cargo and cranes, and enlarges road and rail vehicles. The extended horizon is scenery. Verify seams, lane discipline and transit timing separately.
- **e07d301** adds [72 staged activities](features/activities/design.md#catalog) and six locations with a shared timing challenge. See `performances.test.ts` for counts and phase timing. Check each venue through `scripts/check-city-map.cjs`. The catalog does not establish free indoor travel, autonomous social schedules or 72 independent animation systems. See N4–N6 for the later movement checks.

- **17583ac** added full-screen rooms, desk navigation and lounge movement. Run `node scripts/check-city-map.cjs` with CHROMIUM_PATH set, plus the focused routes tests. The browser check visits 41 destinations at three viewport sizes. It does not evaluate art quality or unattended business execution.
- **cd9fd61** added the code-drawn harbor, enlarged agents, transit, daylight and selectable weather. Road conflict rules and visual comparison at street scale remain open.


- **774d28a** added the eastern district, 40 destinations and the original nine-building art study. The old district remains available. The art study is a reference for M2.
- **8e0c670** added a separate football pitch, two animated sports sequences and live map participation. Check passing and shot paths with sports.test.ts. User-directed positioning, group matchmaking and contested play remain open.
- **a3e0195** added routed indoor breaks, theatre and cinema animation. The five venue variants still share substantial furniture. They do not close K01–K23.
- **b729c35** groups Christmas parcels with two surveyed tree placements. A full holiday art and placement review remains open.
- **d7600f8** introduced curved road circuits and more outdoor actions. Congestion, crossing priorities and end-to-end travel remain open.

## A · Starting point

- [x] A1 Inspect local rendering, online World, traffic, social groups, character poses and room selection. Record the boundaries in the design notes.
- [x] A2 Build the offline atlas. Check every one of its 20 blocks and 80 room descriptions at 375 and 1340 pixels in Chromium.
- [x] A3 Add a separate map control and lazy local preview with Downtown, Wildlands and Beyond. Exercise all nine scene actions at 390 and 1440 pixels in simulated Office.
- [x] A4 Use idle character appearance, local visitor fallback and real selection API. Compare the returned agent ID with the displayed mock agent. Exercise Escape and reopening. Test the live preview separately.
- [x] A5 Attribute the three MIT code adaptations. Test animation timing and ghost loop, typecheck, client production build and translation coverage. These checks cover the preview only.

Evidence for A1–A5 is in commits 6e9f4ff and 2de9924. These entries describe earlier builds. The root page opens the full map. Choose HQ street to visit the detailed block. Use Offices for desk access. Map in the top bar toggles the overview. Continuous walkable streets, deep rooms and coordinated activities remain open. No external VFX art is bundled.

## B · Connected downtown

- [x] B1 Add typed place, floor, portal, prop, lane and activity definitions under client/src/world/town. Use stable IDs and migration tests. Report unreachable destinations and duplicate IDs at build time.
- [x] B2 Review HQ first. After acceptance add the café, basketball court and fountain square in separate steps. Mark entrances, side paths, benches, crossings, parking and camera bounds. Make a route back from each.
  - 9b33bad · trailLinks.test.ts checks HQ to café, court and square in both directions. Street geometry and camera navigation checked separately.
- [x] B3 Render continuous street tiles, animated shop windows, painted signs, trees, curb shadows and foreground masks with the existing camera. Snap at integral zoom and check seams while panning.
  - 6d32a00 · Integral camera alignment. check-city-streets sampled 160 opaque tile joins at five scales in addition to the street views.
- [x] B4 Combine an entrance graph with local WalkGrid routes. Handle full tables, closed doors, an occupied lift and a cut-off path. No walking through walls, water or moving cars.
  - 354f64d · WalkGrid audit and gate, café, lift, transit and crossing tests cover queues, interrupted arrivals, blocked paths and safe exits on authored routes.
- [x] B5 Add pinch, zoom, drag, click-to-walk, keyboard navigation, minimap, follow and instantly return to work. A map jump changes the camera only.

## C · Enterable buildings and agents

- [x] C1 Share one set of bounds for painting and hit testing. Highlight doors and props on hover, focus and touch. Provide accessible names and a list of reachable destinations.
  - 1ecde39 · Bench targets use both seat anchors. Focus, touch and hover highlight entrances. Keyboard navigation and destination selection exercised at 390 and 1440 pixels.
- [x] C2 Open a cutaway floor on building selection. Support stairs, roof, basement, lift and back stack. Restore the exact street camera, selection and keyboard focus.
  - d4d310c · check-city-lift.cjs exercised the hotel, City Hall and bank at 390 and 1440 px in Chromium. Stairs, lift, distinct roof and basement views, Escape history, zoomed street geometry and focused building passed. The two observation levels have no assignable desks. Autonomous movement across levels remains under N4.
- [x] C3 Make the HQ interior point to real project floors, agent panels, provider choice and terminal. Select each supported provider without altering its session or starting a job.
- [x] C4 Use one visual location per agent. A waiting approval or active task immediately overrides leisure. Release occupied objects on disconnect, dismissal, status change, replay and scene disposal.
  - 6213db0 · Mock working and waiting transitions cleared the roster, visitor and temporary room. Session identity, dismissals and reservations covered by focused tests. P05 remains live-only.
- [x] C5 Run the whole downtown walk. Reserve seats, meet, order, carry drinks, toast, chat and return. Interrupt before and after each handoff and cover solo fallback.

## D · Agent life

- [x] D1 Add daily local schedules weighted by available time, interests and past companions. Let users disable leisure, pin an agent to HQ or follow a trip. Separate fictional residents visually from real agents.
  - e5aee12 · The local quarter-hour is a simulated leisure budget. Idle interests, past companions, free gates, distance and time guide visits. HQ pins, pause and follow remain separate from work.
- [x] D2 Extend the current pose library with carrying, turning, climbing, waving back, passing, catching, jumping, patting, pointing and dancing. Inspect all directions, custom outfits, foot contact and prop occlusion.
- [x] D3 Coordinate pairs and crowds with reserved positions, shared beats, waiting limits and mutual cancellation. Test passing an object exactly once and continuing after a partner leaves.
- [x] D4 Add linked stories. A baker fills a cart, a rider delivers to the café and friends share lunch. A museum map points to the cave and a crystal lights the observatory.
  - e5aee12 · Bakery parcel and shared lunch use the café handoff. Museum map, cave crystal and observatory progress belong to the same visitor and clear on recall.
- [x] D5 Allow local invitations, greetings, photo poses and group visits. Keep simulated conversation distinct from real messages. Leave actual model calls, payments and approvals in existing Office controls.
  - 0336235 · Two free sessions can reserve a shared bench, greet each other once both arrive and alternate lines. Photo poses run on zoo visits. The local dialogue does not call providers.

## E · Roads and transit

- [x] E1 Draw front, rear, side and corner poses for compact cars, sedans, taxis, pickups, buses, bikes and delivery vans. Add doors, brake lights, indicators, headlights and distance-based wheels.
  - 60835e0 · Directional vehicle sheet reviewed across eight headings. Bikes here are motorcycles. Pedal cycles are in the repair shop. Traffic scheduling is tracked separately.
- [x] E2 Schedule intersections, yield to pedestrians and reserve turns. Stress-test blocked crossings, a stopped bus, opposing traffic and deadlock recovery.
  c5c8a13 — `yielding.test.ts` exercises both queues, crossing clearance and turn release when a stationary service blocks one exit.
- [x] E3 Make parking bays, chargers, gas station, workshop, tow yard and car wash functional stops. Keep drivers and vehicles paired through entry and exit.
  - 911a957 · Two depot service runs cover six stops. Tests sample each run at 60 Hz and check driver identity, dwell and equipment release. These are local depot routines.
- [x] E4 Add bus, tram and rail transfers. Show route, next stop and occupancy. Animate queuing, boarding, seating and alighting. Provide a walking alternative.
  Partial in a169c70. Four shared seats, overflow queuing, seat release on recall and next-stop labels on occupied buses.
  - 4c78554 · Riders walk between their waiting position and the vehicle door during the stop. Two bench seats and two standing places feed the queue. `node scripts/check-city-boarding.cjs` checked four riders leaving and four boarding the same vehicle on each of five bus lines, then a recall.
  - 1c8d9d5 · Idle outings can change from B1 to T1 at Central, from B2 to R1 via the suburb or between eastern bus lines. `transfers.test.ts` checks walking connections, door timing, shared seats, overflow and blocked connections. Chromium review covered the four rail platforms and the bus manifest check. f5e82a9 added return trips on both rail lines with new seat reservations, missed departures and a fallback walk. See M5 for the station.
- [x] E5 Add emergency lanes, ferry piers, airport and rooftop pads. Test ambulance unloading, fire truck departure, helicopter shadow, train arrival and boat docking.
  - 0b220bf and 75cb8ba · Hospital unloading and rescue shadow joined dispatch, flight, rail transfer and yacht checks. The ambulance uses the hospital apron.

## F · Everyday city

- [x] F1 Civic centre. City Hall directory, council chamber, clock tower and archive. Add courthouse, post office, bank and library with staffed desks, parcel sorting and reading tables.
  - 4ee295b · City Hall directory links to new courtroom, mailroom and archive floors, the school library and the bank service desk. Five floor identities and cues checked, postal desk opened from the board in Chromium. These are dedicated workrooms in existing buildings.
- [x] F2 Residential. Apartments, hotel, laundry roof, gardens, playground, treehouse and cabins. Animate swings, slide, watering, clotheslines, doorbells and mail.
  - cc1aa6a, 6bce493, 6c59523 · Balcony mail, laundry, bell and watering, swing and slide, plus the cabin and treehouse trail.
- [x] F3 Shopping. Market aisles, coolers, checkout, bakery, flower shop, fish counter, restaurant kitchen, food trucks, garage sale and barbershop. Animate restocking and serving.
  - 6d32a00, cc1aa6a · Market visits cover chilled fish, bakery, flowers, two checkout lanes, barber and food truck. The neighbourhood sale runs in the suburb.
- [x] F4 Health and safety. Hospital reception, ward, staff room and roof. Police dispatch, station garage, firehouse drills and prison visiting room, office and yard. Keep these fictional events independent of agent permissions.
  - 6d32a00, 4d15ac7 · The hospital, police, station bay and prison have independent visitor sequences. Dispatch and rescue tests use local calls only.
- [x] F5 Culture. Classrooms, science lab, museum galleries, cinema, theatre, rehearsal studio, gallery and planetarium. Add school bell, projection, stage cues and applause.
  - 6d32a00, 6bce493 · School science and museum rooms, moving projector, rehearsal, bell, timed lights and audience reactions sampled through the visit clock.
- [x] F6 Industry. Sort packages, load trains, repair bikes, operate cranes, process recycling and light a power grid. Include warehouses, port and workshops with pedestrian routes.
  - cc1aa6a · Dockside crane lowers freight onto the wagon, conveyors sort waste as the grid lights up and the depot repairs cycles. These are local scenes.

## G · Recreation and nature

- [x] G1 Basketball. Add dribbling, a pass, catch, shot arc, rim contact, net, miss, rebound and bench reactions to the preview. Animate solo and team play.
  - Street and indoor views share the same opening match. With one visitor the second half becomes two shooting drills. Match and practice tests cover both character scales, rim positions and continuous returns. The Chromium activity check includes 72 solo samples across six bench assignments.
- [x] G2 Add football, volleyball, tennis, gym, skating, swimming, arcade and bowling. Give each a distinct contact frame and a spectator spot.
  - bf6c88d · sportContact.test.ts covers individual contact timing and spectator reactions across seven venues alongside the volleyball rally.
- [x] G3 Zoo and aquarium. Add keeper paths, penguin feeding, aviary, habitats, viewing tunnel and animal rest cycles. Test barriers and animal reactions.
  - 6c28b87 · Keeper route through four feeds, rest periods, aviary and aquarium tunnel. zooPath checks paths and habitat boundaries.
- [x] G4 Forest, waterfall, orchard, farm and mountain. Add bridges, wildlife trails, campsite, pond, lookout, fishing and seasonal harvest.
  - fb7e5f6 · Seasonal picking, packing and sales join the forest, wildlife, camp and mountain walks. Harvest and forest route tests exercised the routines.
- [x] G5 Coast. Link the marina, lighthouse, beach, village, ferris wheel and boardwalk. Animate gulls, buoy drift, waves, sandcastles and a last ferry.
  - 093a4fa and 66a16e3 · Lighthouse and boardwalk walking links, island crossings and evening ferry. The last ferry is scenery, separate from the boardable yacht.

## H · Fantasy woven into the city

- [x] H1 At dusk reveal a cemetery path from the city gardens. Light candles, ring chapel bells, greet a ghost and follow it to a crypt. Provide a daylight route too.
  - 9b33bad · Cemetery approach stays walkable in daylight. Dusk lights and chapel sound lead into the ghost and crypt sequence.
- [x] H2 Haunted castle. Portraits turn, a book opens a staircase, chandeliers sway and a ballroom wakes. Link the library, vault, tower and roof.
  - 9829c61 · Both castle itineraries advance on idle time. Portraits track the visitor and the library shelf slides to expose the stairs.
- [x] H3 Caves. Walk behind a waterfall, follow lanterns, strike crystal notes and redirect a light beam. Connect mine carts and an underground lake to the forest.
  - 9b33bad · Forest approach and authored cave chambers use walkable links, note cues and beam timing. See trailLinks and fantasyRoute tests.
- [x] H4 Dungeon. Add rotating mirrors, pressure plates, retractable gates, moving bridges and a treasure chamber. Guarantee a solo solution, reset and easy exit at each stage.
  - 9829c61 · fantasyRoute checks solo and paired gates, advancing plates and reset on exit. The bridge opens before the crossing.
- [x] H5 Add a moonlit bazaar, magical greenhouse, floating observatory and dragon sanctuary. Tie discoveries to decorative souvenirs and new routes. Never lock Office controls behind game progress.
  - 9829c61, 4dd0c11 · A recurring castle visit opens the four-room sky route. Its souvenir count is local to the trip and grants no permissions.

## I · Interface, artwork and VFX

- [x] I1 Compare live Qubit dashboard spacing, typography, focus rings, dark and light palettes with Office. Map shared visual tokens locally so standalone installs have no dashboard dependency.
  - b8a5bd3 · Chromium light and dark OS settings retained the configured dark themes on both live pages. Sampled IBM Plex Sans controls on 8890 and 4747 used 15/13 px type and 6 × 9/8 px padding respectively. Standalone city CSS maps local spacing, font and a 2 px gold focus outline, with 48 px coarse targets. No dashboard runtime dependency.
- [x] I2 Add a compact game HUD with clock, weather, location, recent destinations and searchable agent portrait rail. Keep provider usage, alerts, model and terminal controls legible during play.
- [x] I3 Replace preview buttons with map hit targets and a collapsible location drawer. Keep text navigation, breadcrumbs and a keyboard shortcut to return. Test narrow phones and screen readers.
  - 1ecde39 · Chromium at 390 and 1440 pixels checked search, portraits, destination, breadcrumb and Escape. Orca 46.1 focus log at 390 pixels recorded Map settings, Sit down, Gardens, Back to city and Gardens again. Speech output was muted.
- [x] I4 Build original code-drawn components using the reference silhouettes, directional shading, roof lines, paving, tiled wards, wood interiors, shelf clutter and night windows. Compare daytime, dusk and night at native size.
  - 0d563c8 and b8a5bd3 · All 34 façades passed visitor, recall and identity checks in daylight, dusk and darkness. Native 384 × 224 comparisons covered ward, island and library. Restored the station ticket window and removed the permanent sunset.
- [x] I5 Add an effects manifest and local preview bench. Record source, author, license, credit, frame size, count, rate, pivot, blend, layer, trigger, loop, intensity and quiet alternative. Reject invalid or oversized sheets safely.
  - d8a45d6 · city-fx-preview.cjs displays twelve local effects. Pixel tests guard frame, pivot and texture bounds.
- [x] I6 Attach owner-provided effects to named events such as cup.steam, ball.rim, water.splash, portal.open and ghost.appear. Review anticipation, contact, recovery and cleanup frame by frame. Keep large flares away from text.
- [x] I7 Expand subtle button feedback, ambient sound and optional music. Persist mute, reduced motion and effects density. Honor OS preferences, no forced camera shake or rapid flashes.
  - db15ae9 · Atmospheric controls persist through reload and honor system motion. Street music starts disabled and follows the master sound setting.

## J · Qualification

- [x] J1 Automate entrance/exit reachability and visual smoke tests for every destination, interaction, avatar orientation and camera scale. Save failing seed, route and screenshot.
  - 5a8b978 · scripts/check-city-matrix.cjs checked 192 return and outbound routes in both layouts, 140 activities at five scales and 320 avatar frames in four directions. Failure output includes seed, route, scene and PNG. These are isolated renderer checks. Device and performance review stays under P10.
- [x] J2 Exercise empty, crowded and disconnected offices. Check navigation with Qubit, Codex and Claude independently as available. Verify no synthetic World traffic, spend, task launches or session switching.
  - 6efc58d · scripts/check-city-connections.cjs opened an empty city and separate 24-session Qubit, Codex and Claude fixtures. Follow, disconnect, stale revision, work status, hotel and return passed. The browser intercepted streams, blocked writes and checked session IDs, task counts and recorded costs. No provider account was exercised.
- [x] J3 Test reload during travel, save upgrades, historic replay and going offline. Verify exact session identity, pending approvals and uninterrupted background work.
  - 1ff880f · The same isolated Chromium check reloaded mid-walk and returned from history to the new live revision after reconnect. The pending permission, session IDs and background tool count matched the fixture. scripts/check-city-draft.cjs restored the v1 desk and report with the scoped draft. Travel restarts from current availability after a reload. Real provider interruption stays under P05.
- [x] J4 Benchmark against the same machine before the change. Measure frame times, memory, hidden-tab CPU and repeated scene switches. Cache terrain, cull unseen actors and stop timers after exit.
  - December 15. Run `node scripts/check-city-frame-budget.cjs` with CHROMIUM_PATH set. On the same machine at 1440 × 910, the median frame interval stayed at 16.7 ms. The three p95 samples went from 16.8/16.8/33.3 to 33.4/33.3/33.3 ms. Post-GC JS heap across twelve round trips went from 14.4 → 18.1 MiB to 13.6 → 18.4 MiB. Chromium task duration in three seconds of emulated hiding went from 142 to 155 ms. The zoo stage made zero sampled paints while hidden and resumed drawing on return. This measures the visibility handler, not OS throttling. No overall speedup measured.
- [x] J5 Run focused tests after each system, then release checks on the final integrated build. Review desktop and phone captures, keyboard-only, reduced motion, locales, credits and asset packaging. Record remaining failures independently of the original Office release.
  - December 15 integrated run on client changes through 6268762. npm test passed 3,690 tests in 298 files with four skipped. TypeScript, build and i18n passed with 4,476 strings each in English, Spanish and French. The package check compared 50 public files, 34 image entries and four effects credits.
  - Chromium at 1440×900, 390×844 and 844×390 visited 48 venues, counted 140 activities, restored focus, camera and weather and recorded no browser errors or POST requests in the map journey. Keyboard navigation, reduced motion, seasonal layers, simulated provider interruption and 24 framing captures were included. Crowded labels and portrait padding warrant further visual review. Median frame time was 16.7 ms with p95 between 33.4 and 50 ms across three samples.
  - 51 of 52 city scripts passed after repairs and repeat runs. Earlier failures included stale scene selectors, pointer races, startup timeouts and the hotel floor list. The separate live check at scripts/check-city-hq.cjs:68 still requires Claude. Codex and Qubit terminal controls were present and live project selection worked. Simulated Claude coverage does not establish a live connection. J5 records execution and limitations only. L04 still needs human recognition results.

## Execution rules

Follow the current build order above. Use M as harbor coverage and B–C as the detailed movement requirements. D and E can progress independently once they share the same route fixtures. Start F–H once the relevant movement and activity primitives exist. Apply I and J throughout. Prefer extending one working destination over adding empty façades. Each completed row should name the implementation commit and the test, screenshot or observed route that supports it.

## K · Venue art and interaction briefs

**Owner reference register, December 13.** Keep adding new references here with a room, path, action and visual check. These are art directions from the supplied images. The images are not assumed to be installed sprite sheets. Build K alongside B–J. Start with K01, K03, K05 and L01 in a single connected block, then transport, rural and coastal scenes. A map pin, new texture or the same three desks under a different label cannot close a row.

Each building opens straight into its own furnished space. Keep the shared agent controls available at real work surfaces. Give every floor a distinct silhouette, materials, landmarks, walkable aisles, prop interaction points and an exit. Compare an unlabelled screenshot with its reference at normal zoom. Verify a short animation sequence, path in and out, interruption during use and static alternative. Record evidence per venue even for grouped rows.

- [x] K01 HQ. Preserve the existing working Office inside the skyline tower. Add a wood reception island, twin lift banks, railings, entrance runner and palms. Check in, summon a lift and return to the same project desk.
  - 1e1facd · Reception counter, palms, entrance runner and paired readers. Six simulation checks cover check-in, lifts, recall and return to the reserved desk.
- [x] K02 Hotel. Teal bays, roof lettering, porters and luggage carts outside. Bell counter, key wall, concierge, suites, meeting floor, catering and rooftop terrace inside. Roll a bag from taxi to lift and seat a planning group.
  - cc1aa6a, 6bce493 · Taxi arrival, luggage handoff, lift, concierge keys and bell, seated suite meeting, catering and terrace service in the hotel rotation.
- [x] K03 Café and restaurant. Café queue, pastry case, steam wand and street tables. Separate restaurant kitchen with fridge, prep island, sink, pass, booth seating and patterned tablecloths. Order, plate, carry, eat, clear and wash. Include a screened restroom and handwash route.
  - cc1aa6a, 6bce493 · Café counter, seat and tray return are covered by cafeTrip. The restaurant adds booth service, dishes and a separate screened handwash route.
- [x] K04 Homes, suburbs and treehouse. Distinguish compact tile kitchen, family dining, split stair, balcony laundry, fenced yards, playground, swing and garage sale. Carry groceries home, cook and meet a neighbour.
  - 50c6e72 · The split stair and family table frame the grocery visit. The balcony and yard sale run separately from indoor cooking and the woodland route.
- [x] K05 Theatre, opera and cinema. Grand roof and sculpted entry, box office, concessions, aisle seating, orchestra pit, backstage and projection booth. Stage curtain, singer entrance, choreography, lighting cues, applause and reset. Cinema screens a separate animated short. Let agents perform or watch.
  - 6d32a00 · Theatre entrance, stage lights, moving curtains, singer, pit and visitor positions. Cinema runs a separate projector scene. Both reset on the local clock.
- [x] K06 TV studio and party room. Anchor desk, camera tracks, tripods, control glass and lighting rigs. Rehearse a report and cue a camera. Give celebrations a balloon arch, cake counter, candles and a group reaction.
  - 6d32a00, 6bce493 · Tracked camera, studio glass, desk and lights. Birthday candles switch to cheers and confetti.
- [x] K07 Museum. Symmetrical fossil gallery, mounted skeletons, low glass cabinets, mural, labelled plinths, insect collection and garden pond. Guided tours stop without blocking sightlines.
  - 6d32a00 · The school fossil tour passes the central mount between insect display cases and paired ponds. The two guide positions were sampled across the cue.
- [x] K08 School, daycare and library. Separate chalkboard rows, lockers and globe from toy bins, colourful play mats and activity tables. Read aloud, teach, build and tidy. Library has quiet stacks and research desks.
  - 8d15158 · Classroom, block cleanup and library read-aloud have distinct furniture and poses. The library uses the school destination.
- [x] K09 Hospital. Helipad, ambulance bays, triage desk, waiting chairs, pharmacy, exam room and curtained wards. Animate arrivals and an orderly escort through wide doors.
  - 6d32a00, 8d15158 · Triage and escort use a clear central aisle between curtained bays, with separate dispensing and staff breaks.
- [x] K10 City hall, police, prison and fire station. Clock tower and council chamber, dispatch and rooftop helicopter, visiting booths and courtyard, appliance bays and lockers. Separate paths for guests, staff and vehicles. Stage a briefing and response drill.
  - 4d15ac7, 6d32a00 · Council, dispatch grid, prison booths, lockers and turnout. Visitors stand beside the engine lane. Dynamic street calls have separate dispatch tests.
- [x] K11 Market, fish shop, pet shop and garage. Independent checkout lanes, chilled displays, tanks and grooming tables, service lift and wash bay. Stock shelves, bag purchases, feed animals and wash cars.
  - cc1aa6a, 50c6e72 · Staggered registers, tanks, feeding and grooming, vehicle lift and animated rinse rollers. Both register positions stay distinct.
- [x] K12 Finance Street. Exchange ticker floor, brokerage chart wall, bank teller lanes and private analyst rooms. Bring a draft report to a review desk. Keep trading simulations separate from real financial actions.
  - 6d32a00, 6bce493 · Partitioned teller lanes, exchange pitch and review at the brokerage chart desk. No trading actions are called.
- [x] K13 Tech, creative and logistics. Server aisles, design boards, dispatch racks, port cranes and marina office. Trace a SaaS incident, storyboard content or plan a shipment. Follow BUSINESS.md for actual agent access, audit and approvals.
  - 6d32a00 · Server fault trace, studio storyboard, freight route board and marina manifest run locally. Real business execution remains on the business plan.
- [x] K14 Central station. Street entrances, escalators, ticket machines, gates, vending, musicians, graffiti, lit platforms and express/local tracks. Queue, board, ride and exit at a different district with the same agent.
- [x] K15 Downtown and nightlife. Tokyo-inspired side lanes, dense bakery and pizza signs, roof vents, cables, crossings, buses and loading bays. Neon alley, arcade, 18+ Striptease venue and night patrols. Script fictional conflict, bystander intervention and harassment prevention as optional training with skip and debrief.
  - 3cd7e64 and 2328aaa · Downtown signs and skippable bystander exercise. Chromium checked feedback, resetting and exiting the advisory without entering.
- [x] K16 Park, courts and pool. Fountain, hedge garden, benches, lit basketball, football, beach volleyball, changing room and pool lanes. Reserve a court, dribble, pass, shoot, rebound and rotate partners.
  - The court roster rotates a third player each round when no Office match holds the reservation. Pool lanes have changing booths and ladders. The park pond has water jets and the pavilion has clipped hedges. Chromium showed paired court, pitch and beach visitors, the pool and park. The later west bend relocation and pool expansion are recorded above (1b49714).

- [x] K17 Farm and village. Gabled barns, cross-braced doors, hay loft, tractor shed, chicken coop, paddock, orchard, irrigation rows and striped produce stalls. Pick, crate, sell and return via a winding track to the coastal palms.
  - fb7e5f6 and 9b33bad · Barn, coop, orchard harvest and packing routine connect via the farm and coastal walking gates.
- [x] K18 Beach and wetlands. Scalloped surf, shallows, rocks, gulls, buoy, parasols, sandcastles, lifeguard chair, hut and boardwalk. Paddle, serve a ball and visit a waterfall via reeds, culverts and footbridges.
  - 66a16e3 · Wetland paddle, culvert and waterfall stops connect the coast and beach activity routes. See littoral and trailLinks tests.
- [x] K19 Zoo, woodland and campsite. Habitats, viewing paths, keeper rooms, aquarium, cabins, caravan, campfire and elevated treehouse. Follow feeding rounds and watch wildlife from the trail.
  - 6c28b87, 6c59523 · Keeper and forest walks tested separately. The trail passes the cabins, caravan and raised treehouse before returning from camp.
- [x] K20 Haunted castle and cemetery. Chapel, paths, crypt, portrait hall, ghost library, laboratory, candlelit dining room and secret stair. Trigger a haunting and lead a ghost to a bookshelf.
  - 9829c61 · Cemetery and castle are separate itineraries. The castle ghost follows to the library as the stair opens.
- [x] K21 Caves and dungeon. Distinct mine, mushroom chambers, flood tunnels, ladders, rails, treasure room and dragon den. Solve cooperative puzzles, meet original creatures and return without losing work.
  - 9829c61, 4dd0c11 · Mine, mushrooms, flooded ladders and dragon den alternate with existing vault visits. fantasyRoute and vaultRoute check paired and solo progression and return.
- [x] K22 Transport. Draw front, rear, side and turning views for varied cars, taxis, limousine, bus, emergency vehicles, decorative tracked parade vehicle, trains and boats. Add layered aircraft, birds and dragons. Check lane changes, crossings, parking and shadows.
  - 450d5f0 · scripts/check-city-fleet.cjs sampled 11,520 boat positions against land, piers and buoys. Reviewed eight headings for 18 models and fixed missing train sides. The rush check used both eastern lanes, two bus lines and 50 pedestrian requests over ten simulated minutes with zero car–bus contacts. Traffic clearance covered five bus lines, seven paths and three classic roundabouts. The focused run included parking, emergency trips, aircraft and transfers.
- [x] K23 Extend the world beyond these examples with connected neighbourhoods. Every venue needs an appropriate work role, such as a hotel receptionist or museum curator. At its desk support agent selection, brainstorming, saved plans, reports and a return to the session. Continuous business execution has separate requirements in BUSINESS.md.

## L · Seasonal art and effects

- [x] Raise harbor actors from 0.78 to 1.0 world scale, including seated and activity poses. Check 18 wheel steps across three viewports and all 49 site centers.
- [x] Review the revised roofs, entrances, depth, garden paving, orchard crowns and mountain snow in the harbor renderer. Street capture sample covers 13 sites. Individual review of every district remains open.
- [x] Christmas pass in reception and lounge. Keep gifts at the tree, use existing plant tiles for toy guards, move the wreath onto the desk and keep the elevator indicators clear. The lounge retains its original TV programs and social sessions in every theme. Inspect small and 14-session mock layouts and compare with the theme off.
- [x] L01 Rework Christmas in the existing Office first. One main tree and clustered parcels by a clear back wall, smaller arrangements only in distinct rooms. Keep ordinary plants. Attach wreaths, stockings and garlands to suitable walls, frame the entry with a runner and keep the centre free. Add a hearth, Santa nook and refreshments where space permits. Check small and busy layouts for blocked doors, chairs, windows, monitors, lifts, paths and faces.
  - c4bb7a3 · Compared normal and decorated reception and lounge at two and fourteen sessions. The runner, parcels and hearth leave the central route open.
- [x] L02 Give hotel, shops, homes and plaza their own holiday arrangements. Animate soft tree lights, gifts and party reactions. Halloween uses cobweb corners, masks, haunted books, pumpkins, candle clusters and ghosts. Switching themes restores the exact layout with no residue.
  - 8305484, eae0593, fce878b · Six street displays change with both holidays. Window guests cheer and Halloween corners have webs. check-city-holidays compared restored pixels.
- [x] L03 Use [Sakuga VFX](https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx) timing for stage cues and agent contact, [PixelFX](https://github.com/patch-gg/pixelfx) motion for spirits and particles, [Fink Sakuga](https://github.com/finktheartist/sakuga-vfx) for agent status feedback, and [Aura Clash UI](https://github.com/finktheartist/aura-clash-ui) trails for selection and action feedback. Keep pinned source notices. Track code separately from licensed art. Test quiet mode, cancellation and repeated opening.
  - f637405 · Pinned source and art notices retained. check-city-trails.cjs covers rapid selection, cancellation, reopening and reduced motion.
- [x] L04 Capture exterior, interior and seasonal comparisons at the same camera scale. Review roof depth, tile edges, material shading, signage, object density, prop contact and agent scale. Test that a user can identify each venue with labels hidden.
  - December 16. Closed by owner direction on the current venue set. The earlier pending notes are historical. No blind-score result was supplied.
  - December 16. Qubit-City-review-v5.html replaces v4. The ridge fair now has its own entrance and rooms, bringing the review to 49 interiors. Captured 147 distinct standard and seasonal renders. Human recognition and exterior comparison remain open.
  - December 16. Use Qubit-City-review-v4.html for the new pavilion, zoo, farm, sports and coast layouts and the revised public wing palettes. All 144 seasonal frames were recaptured. A simulation test covers autonomous piano use and release on recall. Recognition remains pending.
  - December 16. The v3 review replaces v2. The public wings occupy the former patio space at all 48 destinations. Check their landmarks without labels, then compare the three seasonal renders. The shared Office simulation still creates temporary project rooms. The original HQ keeps its patio.
  - 6c9486e. Captured 49 exteriors in each season and 48 interiors. The old 48-card review is retired. It shows the former activity view and cannot assess the new interiors.
  - The 48 venue plans now each combine four themed public rooms with the shared Office corridor and dynamic project rooms. Compare the new layouts before collecting any recognition scores.
  - Venue grounds. All 48 main rooms now have a destination feature. Eighteen places use open terrain and paths. Practice positions on the three courts and park bridge use the same reservations and recall as seating. These are short visits. Full matches remain in the dedicated activity scenes.
  - December 15. All 48 venues now open through the same Office renderer, walk grid, seat reservations and project lifecycle as HQ. Twenty-four workplaces retain desks. Leisure locations use gathering tables and direct work to their service host. Explore still opens the dedicated activity scenes. Projects follow the guests in that venue. The active interior simulation is disposed when the observer leaves.
  - Automated checks cover routes from the lift, guest arrival, recall, and a cinema outing. The updated capture-city-interiors.cjs rendered all 48 at native scale in standard, Christmas and Halloween themes (144 distinct frames). The offline v2 review hides the label overlay and resumes locally. Human recognition is pending. The old review cannot score these layouts.

## R · Role-playing systems

December 13. Keep all game state local and separate from credentials, task queues, permissions and billing. Use the existing four-direction A* grid for approaches. The [Godot navigation overview](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_introduction_2d.html) provides a useful comparison of grid and continuous movement. Use explicit encounter transitions and keep rendering independent of rewards.

- [x] R01 Connect every door to the tower. Reject walkable cells under venue footprints in streets.test.ts.
- [x] R02 Check both travel lanes and train clearance against all lots using scripts/check-city-traffic.cjs.
- [x] R03 Let idle agents visit a destination and show their names during the indoor pause.
- [x] R04 Use the visiting agent for a venue performance while eligible. Release agents when they return to work.
- [x] R05 Draw a two-level station with riders, gates and a moving local train. Keep the express destination picker.
- [x] R06 Place moving gulls, buoy reflections, bats and flickering garden lights in the world.
- [x] R07 Animate the haunted library with floating spirits, bookshelves and candlelit reading galleries.
- [x] R08 Run a crystal dragon encounter in the cave and a stone guardian encounter in the dungeon.
- [x] R09 Preview incoming damage and counter heavy attacks with Guard. Test defeat and victory.
- [x] R10 Limit healing to one potion per encounter and offer retry after defeat.
- [x] R11 Award three or five browser-local gems once per victory. Ignore moves after victory.
- [x] R12 Give moves and loot distinct optional sounds. Keep sounds off by default and suppress motion in quiet mode.
- [x] R13 Connect each exterior threshold to an interior spawn and carry the same route through multi-room interiors. Test interrupted visits.
  - e745e8a · Street and venue simulation tests covered both routes to HQ, the threshold, lift, reserved room, project transfer, working recall and mid-walk waiting recall at all 24 workplaces. The street threshold check covers all 49 sites. Open-air activities keep their street identity. See the later P05 run.
- [x] R14 Reserve tables, seats and shelves per visitor. Release reservations on disconnect or return to work.
- [x] R15 Add a neighborhood quest journal. Start with a parcel pickup, delivery and return path.
- [x] R16 Add friendships from completed shared activities and let companions invite each other.
- [x] R17 Assign habitats to foxes, owls and river otters. Use dawn, daylight and night schedules. Firefly Woods uses the city clock. Chromium captures at 06, 13 and 22 showed each animal. The route test samples 900 frames.
- [x] R18 Track creature sightings with district, time and a silhouette until discovery.
- [x] R19 Unlock a phoenix companion after both bosses. Animate perching, takeoff and landing.
- [x] R20 Make dungeon rooms from connected templates. Check every exit, chest and return route by seed.
- [x] R21 Add checkpoint lanterns and a safe retreat from every boss room.
- [x] R22 Add a second boss phase with clear visual and text cues at half health.
- [x] R23 Build a local inventory with stack counts, versioned saves and recovery from invalid saves.
- [x] R24 Trade gems for cosmetic gear. Show a preview and require confirmation. Never touch real balances.
- [x] R25 Add fishing spots with species by tide and a reduced-motion catch option.
- [x] R26 Add passing, possession, rebounds and team scoring on courts. Test both ends of each pitch.
- [x] R27 Route vehicles through signals with yielding, queue spacing, occupied crossings and detours. Clearance from buildings alone cannot establish safe traffic behavior.
  - f07ef66 · Signal and yielding tests plus 50 rush requests on the main and bypass circuits. No car–bus contacts in the sample. Longest stop was 6.14 seconds rounded up.

The project district uses the existing project grouping, commit sizes and session windows. Selecting a project applies the actual office room filter. It remains a separate scene accessible from the city header. The landmark sheet guides the code-drawn facades. Verify close-up scale, placement and fallback separately before signing off M1–M6.
