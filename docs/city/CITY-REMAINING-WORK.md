# Qubit City remaining-work checklist

Updated 19 December 2026. This is the execution checklist after the local City integration work. The handbook and generated evidence remain authoritative. A checked item means that the local Qubit path exists. It does not claim external-product parity.

## Already complete

- [x] Room scenes start automatically when a venue opens.
- [x] Public venue layouts, room agents, speech bubbles, lighting, weather and room effects are connected.
- [x] CEO, council, department and specialist dispatch flow works with bounded local workers.
- [x] Agent and visitor panels share messages, activity history, skills, terminals and work-target selection.
- [x] Qubit Chat is the default target. Qubit CLI, Terminal, VS Code, OpenCode, Codex, Claude Code and Gemma can be selected.
- [x] Accepted work is saved as local Markdown memory with a receipt and SHA-256 hash.
- [x] Agent prompts include Obsidian Markdown, Bases and JSON Canvas rules for properties, wikilinks, stable revisions and graph-safe IDs.
- [x] Obsidian-readable report, decision, Canvas and Bases exports exist.
- [x] Tenant-scoped OpenViking lookup exists through `server/island-sources.ts`.
- [x] Paper trading is available in the Stock Exchange panel.
- [x] Reviewed lessons and practical exercises are available in City Tasks.
- [x] Local Paperclip board retry and conflict handling has evidence.
- [x] Type checks, builds and focused City tests pass.
- [x] Local target availability is probed before sending through `/api/city-targets`.
- [x] Accepted work writes atomically to `QUBIT_OFFICE_OBSIDIAN_VAULT/Qubit-City` when the owner configures that local vault.

## Priority 1 · finish the Qubit-native product

### P1.1 Complete the interior art pass

- [ ] Redesign every room in every building, lot and island venue.
- [ ] Give each district a distinct wall, floor, furniture, lighting and signage system.
- [ ] Replace placeholder or repeated furniture with role-specific workstations.
- [ ] Add consistent character scale, uniforms, work poses and room activity markers.
- [ ] Add room-specific sound loops, interaction sounds and transition sounds.
- [ ] Add reduced-motion and audio controls for every new effect.
- [ ] Capture one approved screenshot for each building family and each island venue.

Completion requires all room layouts to render without the old guide or terrace controls, agents to remain visible, and the visual review record to contain the approved views.

### P1.2 Upgrade the renderer without breaking the existing City

- [x] Add a documented renderer layer for lighting, particles, weather, reflections and room transitions.
- [x] Move repeated visual effects into reusable scene systems.
- [x] Add frame-time budgets for map, interior and crowded-room views.
- [ ] Add visual regression captures at map, room, agent panel and dispatch panel sizes.
- [ ] Keep movement, collision, speech bubbles, reduced motion and accessibility behavior unchanged.

Completion requires the focused renderer checks, frame budget check and a fresh visual approval record.

The current visual pass adds the shared deep-space glass, cyan edge lighting, layered headers, work-state glow and responsive panel treatment across the City. Bespoke replacement art for every room is still a separate asset-production pass.

The deterministic asset pipeline now ships eight validated room-theme packs with palette, furniture, materials, particles, sounds and room effects. `node --import tsx scripts/assets/build-city-art-manifest.mjs` regenerates `client/public/assets/city-art-manifest.json`, and `node scripts/check-city-art-pipeline.mjs` validates it. The map now has a searchable destination control instead of an empty search button.

The earlier dispatch capture showed the town shell. The revised `node scripts/city-visual-regression.mjs` opens the CEO form in an isolated workspace and checks the dispatch button before capture. It sends no work. Set `CITY_ALL=1` and `CITY_VISUAL_OUT` to capture every destination through the map. Layout tests now compare frame widths with doors and other fixtures in world pixels. These checks cover placement. Individual artwork, audio, accessibility and visual approval remain separate review items.

Room orientation now follows building logic. Top rooms receive outward-facing windows. Bottom rooms retain south-facing windows plus corridor-facing whiteboards, status panels, monitors and clocks. Door openings are excluded from both window and panel placement, and seating gets a restrained animated highlight without changing its footprint.

Each room now derives a stable unique variant from its room ID. Variants select their own furniture emphasis, material, particle, sound, effect, accent, orientation and density. This prevents identical rooms while keeping district themes coherent.

Every public place now has a concise world-logic record with department, purpose, inputs, outputs, roles and interactions. Building directory entries expose that purpose, and entered rooms publish the same department and interaction contract to the room UI.

Habblaud-style purpose rooms are now created from active work. Brainstorming briefs create an Idea Studio, debugging and QA briefs create a Debug Lab, and urgent or safety briefs create Incident Response. The assigned agents and work outputs stay attached to the generated room.

### P1.3 Make work targets real

- [x] Record the selected target on every job.
- [x] Launch local Terminal, Qubit CLI, VS Code, Codex, OpenCode and Claude Code through the guarded bridge.
- [ ] Add one shared message protocol for Qubit Chat, Qubit CLI and each installed local application.
- [ ] Return the external session identifier and live status to the City activity feed.
- [x] Show unavailable targets before sending instead of discovering failure afterward.
- [ ] Keep local fallback explicit in the job receipt.

Completion requires a real send and response through every installed target, with no false success when an application is absent.

### P1.4 Make memory durable and searchable

- [x] Save accepted work as local Markdown with hashes and receipts.
- [x] Search local accepted work with local embeddings.
- [x] Add automatic Obsidian vault write-back behind the owner-configured `QUBIT_OFFICE_OBSIDIAN_VAULT` setting.
- [x] Add vault conflict preview, revision selection and revoke behavior.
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
- [ ] Reconcile the corrected W12 morning report.

Completion requires a fresh overnight receipt and a morning report. A scheduled job without that report is still pending.

### P2.3 Agent communication

- [x] Private and room conversations exist.
- [x] Visitor panels have agent-style messaging and activity history.
- [ ] Add shared inbox threads with unread state, assignment and escalation.
- [ ] Add council minutes and department handoffs to the same conversation history.
- [ ] Add voice command parity for send, review, assign, approve, pause and resume.

## Priority 3 · integrate the research and learning buildings

### P3.1 Stock Exchange and paper research

- [x] Paper-only replay, stop, hold and cash baseline are shown in the Stock Exchange panel.
- [ ] Add fixed dataset, date range, inputs, cost model and baseline to every study receipt.
- [ ] Add two-scenario comparison and independent reproduction from the saved inputs.
- [ ] Keep paper balance isolated from real City revenue and approvals.
- [ ] Add research artifacts to the agent desk and Library.

### P3.2 School and OpenMAIC-style lessons

- [x] Returned work can produce a reviewed practical exercise.
- [x] A second worker can complete the exercise with an objective check.
- [ ] Add lesson versions, learner progress and instructor review to the room panel.
- [ ] Add safe classroom export with a clear compatibility result.
- [ ] Require review before a lesson changes a shared skill.

## Priority 4 · optional external interoperability

These are useful when the corresponding service is installed. They do not block Qubit-native work.

- [ ] Configure and verify a real Obsidian vault.
- [ ] Configure and verify a real OpenViking service.
- [ ] Configure Paperclip budget reconciliation and simultaneous writers.
- [ ] Verify Obsidian registry and release compatibility.
- [ ] Verify independent OpenCognit ownership enforcement.
- [ ] Verify SleepyToken provider limits.
- [ ] Reproduce both Vibe-Trading studies independently.
- [ ] Run an OpenMAIC evaluation outside the local model.
- [ ] Keep Clipy outside City scope unless a separate recording project explicitly needs it.

## Release gate

- [ ] P1 visual review approved for all building families and islands.
- [ ] P1 work-target sends verified for every installed local application.
- [ ] P1 memory isolation, revoke and supersession verified.
- [ ] P2 overnight report reconciled.
- [ ] P3 paper and lesson receipts independently reproduced.
- [ ] Focused tests pass after the final implementation freeze.
- [ ] Full release matrix passes once after implementation is complete.

## Current interpretation

Qubit City is usable as a local agent workspace today. The largest unfinished part is the visual and renderer upgrade. The next largest part is live session parity across installed applications. External services and Clipy are optional interoperability work, not prerequisites for Qubit agents to work inside City.
