# Qubit City • World design

**Version:** 0.8 · **Updated:** 2026-12-16 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

[Implementation checklist](CHECKLIST.md) · [Block audit and art standard](BLOCK.md) · [Business rooms](BUSINESS.md)

[Field guide](../README.md) · [Current overview](../screenshots/city/overview.png)

The office, streets and venue rooms are views of a local simulation. Online World and provider actions have separate permissions. Earlier block studies are design history. Use the field guide for current controls.

## Summary

Leave a real project desk, see who is out in town, enter a building and return to the same session. A local city works even with no provider account. A visitor can watch the whole day unfold without spending tokens. The [interactive atlas](atlas.html) is the original compact street study. Open the HTML locally. The expansion below adds neighborhoods beyond that sketch.

## How an idle trip is chosen

A work recall interrupts a trip. A planned social outing, transfer or story can already have a destination. For a free choice, hunger, rest, movement and company gain weight with elapsed time. Local meal and sleep windows vary by character. Rain lowers the appeal of exposed outdoor stops. Residents also respect reserved gates. The same venue can still host a deliberate pair.

An arrival records the stop. A completed shared activity builds familiarity for later invitations. The browser stores bounded simulation state in separate demo and live histories, retaining up to 256 identities and discarding records older than seven days on load. The local memory is independent of the provider conversation.

## City, room and desk navigation

Choose **Map** from the header. The camera controls sit beside Overview. Use the magnifying glass beside Labels, then click a venue to enter. Use Back to city or Escape to return. The office tower takes you back to your projects. Follow tracks eligible idle colleagues. Keep the same agent identity across these transitions.

### Implementation references

- Compare [Habblaud at 3c59c8d](https://github.com/marmottajr/habblaud/tree/3c59c8d437f9d743bd3b6ebfe2e8253cbaedb587/client/src/world) with local `client/src/world`. Follow `visit/index.ts` for separate scene lifetime, `path/grid.ts` and `path/astar.ts` for joint render and movement geometry, `sim/behavior.ts` for idle breaks and `social/gathering.ts` for partner and seat handling. Our local scene keeps the map mounted while hidden, as in [Godot’s scene switching guide](https://docs.godotengine.org/en/stable/tutorials/scripting/change_scenes_manually.html). It uses the Office store for desk assignments. Keep visitor animations local. The next step is shared occupancy and interruption handling.
- [Spritecast](https://github.com/Sunghwan0112/spritecast/tree/7f40a7e6bcf4b68ee58791a9bd5e30ba1115bdd3) guides camera angles and contact with props. Design reference only. Use existing code-drawn sprites, one foot origin per tile, consistent shadows and a chair base behind the seated actor with its foreground in front. Mark the adjacent approach tile separately. Record direction, prop grip, contact frame, release frame and return pose per action. Compare at street and room scales. Keep terrain collision in the walk grid. No runtime generator or provider required.
- Keep Office daylight preferences and `render/daylight.ts` as the clock. [PixelFX](https://github.com/patch-gg/pixelfx) guides ghost motion, rain depth and snow gusts. Extend weather at the terrain boundary with roof masking and wet pavement. Test clear, storm, snow and night with reduced motion.
- Use [KanaWorks Sakuga](https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx) for effect timing, [Fink Sakuga](https://github.com/finktheartist/sakuga-vfx) for real agent status cues and [Aura Clash UI](https://github.com/finktheartist/aura-clash-ui) for selection trails. Keep the exact source records in [city notices](../../client/public/assets/city-notices.txt). Never infer completion of a real task from a visual effect.

## Harbor City expansion

The latest coastal reference defines a continuous, dense city. Follow the [current sequence](IMPLEMENTATION.md) and [venue briefs](CHECKLIST.md#k--venue-art-and-interaction-briefs). Build scenery in code with the Office procedural façade, prop, sprite and path systems. Cache static drawing per district and render moving vehicles, agents, stage action and effects separately. Close views must reveal detail. The full view must keep agents visible. Use the same coordinates for a doorway, its hit area and its walking endpoint.

From the full map, choose HQ street to start on the pavement outside HQ. Follow a named idle agent past the plaza, enter the tower, return to that same intersection and board a train for the mines. Travel must never interrupt a provider session. Preserve distinct roles for industrial backstreets, the red-light entertainment district, financial offices, residential blocks and public institutions. The original Office is the tower interior. Every other building gets a bespoke public floor and useful work surfaces. Tie room controls to [the business roadmap](BUSINESS.md) and preserve the operator’s ability to review or stop work outside game mode.

## Pillars

- **An agent is always reachable.** A coffee break ends as soon as real work needs attention.
- **Every front door leads somewhere.** Give each public building a staffed or usable room, an exit and a distinctive action.
- **Daily life tells stories.** Follow a parcel from the sorting bench to a doorstep, or a ball from a pass to a rebound. Make the reaction visible.
- **One pixel scale.** Keep Office characters, shadows and foot anchors. Use original top-down art with front-facing façades, cutaway walls, tiled floors, small signs and clutter at the edges. Keep the centre paths clear.

## Core loop

Find a person or landmark → follow a path or move only the camera → explore a room → trigger a local scene → return to a desk. Keep live work and city play independent. All expansion choices are proposals.

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Districts | designed | MVP | Connected neighborhoods, vehicles and routes | [design](features/districts/design.md) |
| Interiors | designed | MVP | Doors, room plans, props and exits | [design](features/interiors/design.md) |
| Activities | designed | MVP | Agents, shared actions, animals and effects | [design](features/activities/design.md) |
| Timetable | idea | later | Rush hour, market days, evening shows and seasons | — |
| City editor | idea | later | Place venues, inspect walk grids and preview effects | — |

## Milestones

These are eight end-to-end walkthroughs. A checked implementation item establishes a smaller piece of the experience. It does not automatically pass a walkthrough. Record the build, device, steps, expected result and observed result before marking a milestone. A missing result means the scenario is still open.

| Walkthrough | Why it matters | What would fail it |
| --- | --- | --- |
| 1 · Local navigation | People can use the city without a World account. | Opening the map loses the selected desk or traps a touch user. |
| 2 · Interrupt a break | A new task has priority over a social visit. | A second agent appears at HQ while the first stays at the café. |
| 3 · Streets and transit | People and vehicles follow shared rules. | A bus misses its stop or cuts through a crossing. |
| 4 · Buildings | Every entrance has a usable return route. | A room or doorway leaves an agent stranded. |
| 5 · Nature routes | Every outdoor area has a connected, accessible approach. | Stairs are the only route or a path crosses open water. |
| 6 · Fantasy locations | Solo and group encounters survive changes of state. | Reloading duplicates a reward or loses a partner. |
| 7 · Weather and light | Conditions change the scene while routes stay readable. | Night hides a doorway or a rain shelter blocks the path. |
| 8 · Long sessions | Busy maps stay responsive and isolated from real operations. | Repeated visits leak render loops, change sessions or send data unexpectedly. |

### Acceptance checklist

- [x] Local entry, map, keyboard and touch navigation, return to the selected desk. Verify offline with no World connection.
- [x] Downtown loop. Walk from HQ over a crossing to the café, collect a cup and sit with a friend. Test work interruption at every stage.
- [x] Add streets, parking, service vehicles, bus stops and a playable sports park. Test crossing priority, corners, boarding and the last bus home.
- [x] Expand residential, civic, learning, shopping, arts, emergency and industrial blocks. Walk every room from its entrance and back.
- [x] Connect forests, zoo, farm, mountain, river and coast with bridges, boats and an accessible path around stairs.
- [x] Link cemetery, haunted castle, caves and dungeon. Validate puzzles solo, with partners and after reload. Preview owner effects and reduced motion.
- [x] City-wide day/night, seasonal lights, festivals, rain shelters and indoor alternatives. Inspect silhouettes and navigation at each light level.
- [ ] Benchmark a busy map and repeated entry/exit. Verify no remote writes, session changes, lost inputs, duplicate agents or leaked loops. Check all locales, mobile, replay, saved layouts and the existing online World separately.

### Walkthrough log · 2026-12-16

Local client builds ea90033 through 419a47a, Linux headless Chromium at 127.0.0.1:4747. Desktop 1440 × 900, touch 390 × 844 and 844 × 390, lighting captures 1366 × 840. Browser checks use demo sessions or injected provider snapshots. The route and timing checks use the same grid and simulation code as the client.

| # | Procedure and expected result | Observed |
| --- | --- | --- |
| 1 | Run check-city-navigation, visit a garden, select a portrait by touch and return to HQ without needing World. Check the original desk reservation in sim.test. | All three sizes returned to Office. Keyboard search now works from the header. The returning walker reclaimed the reserved desk. |
| 2 | Cross from HQ, share the café, interrupt every 250 ms along the cup and seating sequence. Check for jumps and duplicate residents. | cafeTrip, recall and check-city-recall passed. Reroutes retained foot position, shared seats separated and work removed the guest from the venue. |
| 3 | Run boarding and journeys across the end of the service loop, verify yielding, vehicle turns and sports contact. | Five lines exchanged four riders each. Recalled seats cleared. Continuous service wraps to the next circuit. Signals, yielding and sports tests passed. |
| 4 | Run check-city-rooms and route from the lift into each generated room and back on the actual collision grid. | 48 Office worlds plus the fairground opened. All tested room centers had return paths. 140 activity registrations counted separately from their playback. |
| 5 | Route to each lot and bench on the ground grid without stair transitions. Check bridges, land-only legs and boat transfers. | streets, coastalWalk, trailLinks, forestWalk, zooPath and yacht passed. Every entrance connected to HQ. Invalid docks fell back to land routes. |
| 6 | Check solo and paired gates, reload with the same partner and only one reward, preview effects with motion controls. | 26 chambers, 12 effect previews, motion changes and dungeon return in four locales passed. Reload now preserves local visit counters. On 151b354, check-city-dungeon-resume staged Kira and Rosa. Both appeared in the room and encounter before and after a second unmodified reload. Inventory stayed unchanged. |
| 7 | Inspect doors at 07, 13, 17 and 23 hours, cycle festivals and return to ordinary lighting. Check rain shelter access and indoor occupancy. | Hotel, café, park and zoo entrances stayed readable. Six seasonal layers restored the original pixels. Shelter access and the last occupant leaving passed. |
| 8 | Run frame-budget, connections, locales, replay and saved-layout checks. Confirm a separate signed-in World visit. | 60 sessions, 12 entry cycles, median 33.3 ms and p95 up to 50.1 ms. Hidden stage stopped painting. Heap samples 15.3 and 18.9 MB do not establish a long-term plateau. Provider fixtures kept their IDs, tasks and costs. Local World status returned logged_out. Signed-in behavior remains open. |

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-12 | Local client scene | Extend online World protocol | Standalone users need access and World data must remain truthful | All districts |
| D-002 | 2026-12-12 | Reuse existing character renderer and UI selection | Separate avatar identities | Preserve custom looks and session targeting | Activities |
| D-003 | 2026-12-13 | Code-rendered open world with native-scale selectable agents | Flat map artwork as background | Street zoom, real object interactions and consistent Office scale | Rendering, movement and hit testing |
| D-004 | 2026-12-13 | Street first, one world scale, paired doors | Fit first, rescale actors | Preserve character contact and perspective | Block and all future districts |
| D-005 | 2026-12-13 | Code-only world components and explicit footprints | Raster scene and landmark imports | Reuse existing Office drawing and depth rules | Art, navigation, interaction |

## Change log

**0.8 (2026-12-16)** Documented the shared settings, camera controls and acceptance criteria for all eight walkthroughs.

**0.7 (2026-12-13)** Restore full-map entry, separate traffic from road geometry, add wind and continuous harbor water, and extend break rooms. See the [full city review](STREETS.md).

**0.6 (2026-12-13)** Introduce the office block. Remove the runtime landmark sheet from the harbor too. The full reference collection guides proportions and materials. Evidence screenshots stay outside the runtime.

**0.5 (2026-12-13)** Harbor movement, two-level metro, interactive project skyline, local boss battles and the [RPG backlog](CHECKLIST.md#r--role-playing-systems). The [supplied study](venue-study.png) is now reference only. Roads, creatures, visits, props and weather are independent layers. The package and health identity remain stable for existing launchers.
**0.4 (2026-12-13)** Office controls around the city, animated coast and [local activity catalog](features/activities/design.md#catalog).

**0.3 (2026-12-13)** Full-screen scene navigation, furniture contact, terrain and source guidance.

**0.2 (2026-12-13)** Added Harbor City geography, rendering constraints, transport, indoor activity and business continuity requirements.

**0.1 (2026-12-12)** Initial street study and expansion using both sets of reference images.
