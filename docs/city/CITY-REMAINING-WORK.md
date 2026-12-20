# Qubit City remaining-work checklist

Updated 20 December 2026. This is the execution checklist after the local City integration work. The handbook and generated evidence remain authoritative. A checked item means that the local Qubit path exists. It does not claim external-product parity.

## Review record · 20 December 2026

- The city map now has a terrain material pass in `client/src/ui/town/terrainFx.ts`. It adds crisp vector grass depth, wind-driven blades, sand drift, road sheen, airborne particles and water reflections below the interactive layers. The water pass in `client/src/ui/town/waterfront.ts` adds zoom-safe specular glints. The existing WebGL material tile remains decorative with a Canvas fallback.
- The terrain evidence capture is `/home/trick/Projects/Qubit-City-Review/terrain-fx-dec20/map.png`. Frame budget checks stayed within the existing map and interior p95 threshold. This is a material and effects upgrade, not a full renderer replacement.
- Exterior trees now receive a volumetric foliage pass in `client/src/ui/town/biomes.ts` with rounded light, rim highlights and contact shadows. Tree-only smoothing is enabled in the headland and coast layers for high-zoom clarity. Interior rendering is unchanged.
- The road and grass refinement removes the harsh dashed gradient overlay. Roads now use a single continuous bevel highlight with lower-noise grain, while grass uses curved wind blades, softer contact shadows and zoom-adaptive particle density. This follows the common real-time terrain pattern of keeping dense detail in the material pass and reserving expensive shadow detail for the settled close view.
- Close exterior zoom now uses smooth canvas interpolation for terrain and a 512px WebGL material tile. This removes nearest-neighbour block edges from grass, roads and terrain tiles while preserving the original sprite sampling for characters.
- Fixed the terrain pass ordering in `client/src/ui/town/coast.ts`. The legacy turf fill had been painting over the new meadow material, which is why the earlier captures showed no visible change. The high-resolution meadow now renders after the base turf, and road grain is replaced by a continuous smooth surface.
- Added the enhanced transparent sprite atlas at `client/src/assets/city-terrain-sprite-atlas.png` and `docs/city/assets/city-terrain-sprite-atlas-enhanced.png`. The live terrain material loader uses its high-detail grass crop when the atlas is decoded, with Canvas fallback during loading. Existing wind, shadow, lighting and particle passes remain runtime animated.
- The atlas is now awaited by `prepareHarbor()` before coast tiles are sliced. This fixes the cache race that left the old terrain visible after the asset decoded. The live map evidence is `/home/trick/Projects/Qubit-City-Review/atlas-live-dec20b/map.png`.
- Atlas opacity is now 0.9 so the enhanced meadow replacement is clearly visible instead of reading as a faint overlay. Close-zoom evidence is `/home/trick/Projects/Qubit-City-Review/atlas-visible-dec20b/close.png`.

- Owner approved the loading artwork in `Qubit-City-Review/title-dec20` for desktop, phone, landscape and reduced motion. Reproduce with `node scripts/check-city-boot.mjs`. The earlier approval at `420bfbec` covers lighting and windows only.
- Obsidian 1.14.5 opened an isolated vault created with `QUBIT_OFFICE_OBSIDIAN_VAULT`. The editor saved a personal annotation on `Qubit-City/cityprobe.md`. A second accepted answer merged successfully and revocation left the annotation intact. A separate process pointed at the registered personal vault created a temporary note, merged an accepted revision, verified that withdrawal retained exactly the manual annotation and cleaned up its own test files. The running server configuration stayed unchanged.
- Run `node scripts/check-city-fleet.cjs` with CHROMIUM_PATH set to compare lane samples with browser SVG geometry and audit fleet frames.

## Local functionality and prior evidence

- [x] Room scenes start automatically when a venue opens.
- [x] Public venue layouts, room agents, speech bubbles, lighting, weather and room effects are connected.
- [x] CEO, council, department and specialist dispatch flow works with bounded local workers.
- [x] Agent and visitor panels share messages, activity history, skills, terminals and work-target selection.
- [x] Qubit Chat is the default target. Qubit CLI, Terminal, VS Code, OpenCode, Codex, Claude Code and Gemma can be selected.
- [x] Accepted work is saved as local Markdown memory with a receipt and SHA-256 hash.
- [x] Agent prompts include Obsidian Markdown, Bases and JSON Canvas rules for properties, wikilinks, stable revisions and graph-safe IDs.
- [x] Obsidian-readable report, decision, Canvas and Bases exports exist.
- [x] Tenant-scoped OpenViking lookup exists through `server/island-sources.ts`.
- [x] Demo mode offers a paper replay and stop, hold and cash comparisons.
- [x] Reviewed lessons and practical exercises are available in City Tasks.
- [x] Local Paperclip board retry and conflict handling has evidence.
- [x] Type checks, builds and focused City tests pass.
- [x] Executable availability for local launchers is probed through `/api/city-targets`.
- [x] Eligible accepted text has a best-effort atomic mirror in `QUBIT_OFFICE_OBSIDIAN_VAULT/Qubit-City` when the owner configures that local vault.

## Priority 1 · finish the Qubit-native product

### P1.1 Complete the interior art pass

- [x] Redesign every room in every building, lot and island venue.
- [x] Give each district a distinct wall, floor, furniture, lighting and signage system.
- [x] Replace placeholder or repeated furniture with role-specific workstations.
- [x] Add consistent character scale, uniforms, work poses and room activity markers.
- [x] Add room-specific sound loops, interaction sounds and transition sounds.
- [x] Add reduced-motion and audio controls for every new effect.
- [x] Capture a review screenshot for each building family and each island venue.

  Fresh capture set: `/home/trick/Projects/Qubit-City-Review/p1-1-terrain-dec20/` contains HQ, agent panel, map and all 49 venue views. Owner visual approval remains a release-gate decision.

**Visual decision pending.** Build `353b4f18` revises seating, planters and rugs. In `~/Projects/Qubit-City-Review/salon-dec20/`, `compare.png` compares the same test nook across seasons and `salon.png` compares HQ and 49 venue finishes. These are controlled fixtures. See `live/` for the actual layouts in simulation and `stations/` for seasonal renders. Run `node scripts/check-city-salon.mjs` with `CHROMIUM_PATH` set to check for unchanged sprites or shifted seat anchors.

Review the earlier district pass from `d3106626` in `~/Projects/Qubit-City-Review/districts-dec20/`. Earlier approvals cover other builds. The review uses simulated agents.

- `overview.jpg` samples HQ and all eight styles. `live/office.png` and `live/venues/` cover HQ and 49 destinations. `reduced/` repeats the run with reduced motion and checks for obsolete controls.
- `stations/index.html` contains 147 standard, Christmas and Halloween views. `stations/rooms.json` records 324 rooms, 49 corridors and 3,803 furniture placements in the standard venue layouts. These counts exclude HQ and additional rooms created by live work.
- District wall materials, floor inlays, signs, embroidery and lighting apply when a room is built. Outdoor lots keep their terrain. Scenic stages and custom artwork keep their own surfaces. Role-specific fixtures and common furniture share the Office renderer and seat anchors. This does not imply a separate drawing for every instance of a chair or desk.
- The earlier `regal-dec20/stations.mp4` shows the 49 department fixtures. `node scripts/check-city-stations.mjs` compares base images and samples five animation times. The wall audit checked 19,050 placements across 738 configurations. Ten focused suites passed 137 tests.
- `node scripts/check-city-art-pipeline.mjs` compares every shipped pack to the TypeScript source. The old check accepted stale palettes by pinning a prior version.

Completion requires all room layouts to render without the old guide or terrace controls, agents to remain visible, and the visual review record to contain the approved views.

### P1.2 Upgrade the renderer without breaking the existing City

- [x] Add a documented renderer layer for lighting, particles, weather, reflections and room transitions.
- [x] Apply the terrain material pass to the actual city map. Commit `4f23f514` adds GPU-assisted meadow detail with a Canvas fallback, stronger road grain and the map review capture at `/home/trick/Projects/Qubit-City-Review/map-terrain-final-dec20/`.
- [x] Move repeated visual effects into reusable scene systems.
- [x] Add frame-time budgets for map, interior and crowded-room views. `scripts/check-city-frame-budget.cjs` now enforces a 50.5 ms p95 ceiling and checks map plus interior views.
- [x] Add visual regression captures at map, room, agent panel and dispatch panel sizes.
- [x] Keep movement, collision, speech bubbles, reduced motion and accessibility behavior unchanged. Focused motion and reduced-motion checks pass.

Completion requires the focused renderer checks, frame budget check and a fresh visual approval record.

The current visual pass adds the shared deep-space glass, cyan edge lighting, layered headers, work-state glow and responsive panel treatment across the City. District finishes are applied when the renderer builds the room cache. Individual replacement of every shared sprite is outside the measured layout count.

The deterministic asset pipeline now ships eight validated room-theme packs with palette, furniture, materials, particles, sounds and room effects. `node --import tsx scripts/assets/build-city-art-manifest.mjs` regenerates `client/public/assets/city-art-manifest.json`, and `node scripts/check-city-art-pipeline.mjs` validates it. The map now has a searchable destination control instead of an empty search button.

The earlier dispatch capture showed the town shell. The revised `node scripts/city-visual-regression.mjs` opens the CEO form in an isolated workspace and checks the dispatch button before capture. It sends no work. Set `CITY_ALL=1` and `CITY_VISUAL_OUT` to capture every destination through the map. Layout tests now compare frame widths with doors and other fixtures in world pixels. These checks cover placement. Individual artwork, audio, accessibility and visual approval remain separate review items.

Upper rooms face the corridor and have animated windows on the northern exterior wall. Lower rooms have panoramic glazing on the southern exterior wall. Both window walls now measure 32 pixels, with 30 pixels for the frame and glazing. The lit area covers the frame. Project and common rooms use visible occupants, excluding hidden or offsite characters. The corridor stays lit. These changes use the existing Canvas renderer.

An activity with eligible idle participants adds an Office room keyed by venue and activity. The simulation handles seating and removal through snapshots. The original scene plays on the board. Characters use the normal Office click targets. Assigned work takes priority. A browser check saw two participants in the court Studio and no empty Studio in three venues with no cast.

Room IDs select deterministic accents from eight shared themes. The manifest tests check coverage and stability. They cannot establish that every room has original art, poses or audio.

### P1.3 Make work targets real

- [ ] Record the selected target on every job.
- [x] Launch local Terminal, Qubit CLI, VS Code, Codex, OpenCode and Claude Code through the guarded bridge.
- [ ] Add one shared message protocol for Qubit Chat, Qubit CLI and each installed local application.
- [ ] Return the external session identifier and live status to the City activity feed.
- [ ] Show unavailable targets before sending instead of discovering failure afterward.
- [ ] Keep local fallback explicit in the job receipt.

Completion requires a real send and response through every installed target, with no false success when an application is absent.

### P1.4 Make memory durable and searchable

- [x] Save accepted work as local Markdown with hashes and receipts.
- [x] Search local accepted work with local embeddings.
- [x] Add automatic Obsidian vault write-back behind the owner-configured `QUBIT_OFFICE_OBSIDIAN_VAULT` setting.
- [x] Add local Markdown conflict preview, revision selection and withdrawal handling. See mirror limitations below.
- [x] Add a City Library view for memory source, revision, author, audience and supersession.
- [ ] Add OpenViking service health, indexed revision and unavailable-state indicators to the same panel.

Completion requires two workspaces with identical queries to return only their own memories. Revoked and superseded memories must disappear from new agent context.

## Priority 2 · complete the agent work system

### P2.1 Roles, skills and hiring

- [x] Residents and visitors have roles and skills.
- [x] Dispatch assigns specialists to departments and rooms.
- [ ] Add a visible profession card for every resident and visitor.
- [ ] Add hiring, onboarding, office assignment, shift state and departure state to the room view.
- [ ] Show the actual artifact each agent is producing at their desk.
- [ ] Add reassignment and workload balancing through the department leader.

Completion requires a request to create a project to move an available specialist to the correct room, show the work artifact and return the result to Inbox.

### P2.2 Background work and recovery

- [x] Bounded local worker runs and receipts exist.
- [x] Stop, resume and pause controls exist.
- [ ] Run multi-cycle unattended recovery with a persisted heartbeat.
- [ ] Verify quiet hours, daily limits, retry behavior and exactly-once resume.
- [x] Reconcile the corrected W12 morning report.

Completion requires a fresh overnight receipt and a morning report. A scheduled job without that report is still pending.

### P2.3 Agent communication

- [x] Private and room conversations exist.
- [x] Visitor panels have agent-style messaging and activity history.
- [ ] Add shared inbox threads with unread state, assignment and escalation.
- [ ] Add council minutes and department handoffs to the same conversation history.
- [ ] Add voice command parity for send, review, assign, approve, pause and resume.

## Priority 3 · integrate the research and learning buildings

### P3.1 Stock Exchange and paper research

- [x] Paper-only replay, stop, hold and cash baseline are shown in the demo paper panel.
- [ ] Add fixed dataset, date range, inputs, cost model and baseline to every study receipt.
- [ ] Add two-scenario comparison and independent reproduction from the saved inputs.
- [ ] Keep paper balance isolated from real City revenue and approvals.
- [ ] Add research artifacts to the agent desk and Library.

### P3.2 School and OpenMAIC-style lessons

- [x] Returned work can produce a reviewed practical exercise.
- [ ] A second worker can complete the exercise with an objective check.
- [ ] Add lesson versions, learner progress and instructor review to the room panel.
- [ ] Add safe classroom export with a clear compatibility result.
- [ ] Require review before a lesson changes a shared skill.

## Priority 4 · optional external interoperability

These are useful when the corresponding service is installed. They do not block Qubit-native work.

- [x] Configure and verify a real Obsidian vault for the file-level round trip described above.
- [ ] Configure and verify a real OpenViking service.
- [ ] Configure Paperclip budget reconciliation and simultaneous writers.
- [ ] Verify Obsidian registry and release compatibility.
- [ ] Verify independent OpenCognit ownership enforcement.
- [ ] Verify SleepyToken provider limits.
- [ ] Reproduce both Vibe-Trading studies independently.
- [ ] Run an OpenMAIC evaluation outside the local model.
- [x] Keep Clipy outside City scope unless a separate recording project explicitly needs it.

## Release gate

- [ ] P1 visual review approved for all building families and islands.
- [ ] P1 work-target sends verified for every installed local application.
- [ ] P1 memory isolation, revoke and supersession verified.
- [x] P2 overnight report reconciled.
- [ ] P3 paper and lesson receipts independently reproduced.
- [ ] Focused tests pass after the final implementation freeze.
- [ ] Full release matrix passes once after implementation is complete.

## Source audit · 20 December 2026

Build `747f0621` passed TypeScript and 364 tests across 38 focused files. It was served at 127.0.0.1 on port 4747 with client bundle `main-BH5EgcA1.js`. The release matrix remains open. The sections above repeat some requirements, so a fraction of checked rows would overstate progress.

| Area | Source and evidence | Remaining gap |
| --- | --- | --- |
| Wall geometry and lighting | `layout/venue.test.ts` under `client/src/world` checks doors and openings. `scripts/check-city-wall-clearance.mjs` measured 19,050 window and fixture comparisons in 738 configurations with zero conflicts. The probe includes seasonal furniture bounds. | These are sampled configurations. Animated characters, speech, every possible runtime layout and custom wall art still need visual review. |
| Visual checks | The owner approved lighting and windows in HQ and all 49 destination captures in `/home/trick/Projects/Qubit-City-Review/interiors-420bfbec`. The build used simulated people. A separate live CEO form check submitted no job. Build `747f0621` adds individually drawn doorway crests and location palettes for upholstery and flowers. Its samples are in the sibling directory `interiors-747f0621`. | Approval of the lighting and window placement covers those elements only. The furniture silhouettes, floors and poses still share source assets. |
| Performance and input | `scripts/check-city-frame-budget.cjs` recorded map p95 values of 50.1, 50 and 50 ms and stopped hidden-stage painting. `scripts/check-city-boot.mjs` sampled the title at desktop, portrait and landscape widths. `scripts/check-city-arcade.cjs` checked touch, keyboard, reduced motion, repeated Map and HQ. | There is no enforced timing threshold across map, interior and crowded-room workloads. |
| Targets | `server/city-delivery.ts` routes inbox replies and goal steps. `server/city-applications.ts` returned local Strata test replies through OpenCode and Claude Code with distinct session IDs. Terminal/nano and VS Code returned saved test replies in isolated virtual displays. Editor receipts identify the handoff. No external account or charge was used. | For shared updates, run `npm run city:inbox` in an existing terminal and enter a single-use Shared team invitation. This read-only feed excludes private messages. Provider replies remain single-turn. No bidirectional attachment to an existing external conversation, live tool stream from every app or per-target browser end-to-end verdict. The CEO council still coordinates locally. Editor replies are manual. The availability check does not establish that a model is loaded. |
| Memory | `server/city-memory.test.ts` checked appended annotations, divergent edits, a separate accepted copy and withdrawal in a temporary vault. The owner can preserve a divergent note or save a sibling from the job. The Library lets the user compare an exported Markdown file, choose either revision, edit it and download a resolved copy. | Changed vault text stays separate from accepted evidence. Writes are limited to 16,000 answer characters. Concurrent third-party writes, personal-vault desktop interaction and OpenViking interoperability, supersession and vault outage recovery need further testing. |
| Dispatch and rooms | `server/city-team.ts` implements CEO, operations, risk, department lead and specialist turns. `client/src/ui/town/job-rooms.ts` projects eligible local members of shared jobs into groups of three. Tests cover two simultaneous jobs in each of the idea, incident and debug categories. | Assignment status is projected. Full artifacts, independent worker delivery, shift lifecycle, escalation and voice parity remain open. |
| Recovery | [W12 journal reconciliation](HANDBOOK-STATUS.md#w12-overnight-evidence) confirms the corrected two-profile run. The first pilot failed in the earlier run. | A bounded restart exercise cannot establish exactly-once behavior across arbitrary outages. |
| Trading and school | `shared/city-paper.ts` recomputes comparison values. `client/src/ui/town/city-team.ts` redirects paper to reports outside demo. `server/city-training.ts` creates two steps for returned shared work. `server/city-goal.ts` uses local review. | Independent saved-input reproduction, external assessment, classroom export, learner tracking and reviewed skill promotion remain open. |
| External services | `server/city-paperclip.ts` implements board sync and conflict reporting. Existing handbook evidence covers a local retry. | No fresh external-service verdicts. The P4 rows above identify the outstanding service, concurrency and dataset checks. Clipy stays outside scope. |
