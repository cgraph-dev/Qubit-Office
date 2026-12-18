# Qubit City implementation evidence

[Owner handbook](QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) · [Integration records](../integrations/README.md) · [Field guide](../README.md)

The handbook dated 18 December 2026 supersedes earlier product direction. Keep the downloaded original unchanged. This ledger records evidence against its IDs. An item without a passing result remains open. No owner acceptance, production promotion or commercial license clearance is inferred.

## Phase A baseline on 18 December 2026

| ID | Evidence and result | State |
| --- | --- | --- |
| A01 | Qubit-AIO is the checkout named Qubit. Branch fix/release-installed-import-contract, HEAD 5b36818c31df786098a8e5640cdcb9871e5b8d6b, 0 ahead and 0 behind its tracking ref. Three modified files and ten untracked entries at intake, including active changes to autowork and task proposals. Qubit-Office main at 7464651fccc925365799542a70e33fd72538af74, 48 ahead and zero behind its tracking ref. Only the imported plan was untracked after copying. Production cgraph-dev/Qubit has no confirmed local checkout. Do not equate it with the unrelated Qubit Agent repository. | IN_PROGRESS |
| A01 | Installed qubit 0.0.15, Office 1.1.0, local Node on 4747 with terminal, messages and PTY. Private Qubit discovery reported default connected, 12 sessions including chats. Separate Strata preview 4748, Strata 8090, Paperclip 3149. Native CLI tree showed 10 seats. Database snapshot contained 463 open tasks, all unassigned, 2 accepted, 2786 abandoned and 11 pending proposals. Autowork enabled. One open receipt with a 50-cent cap. The cap is not a recorded charge. No sweep of the existing queue is authorized by this audit. | LIVE_VERIFIED |
| A02 | Private user-state folder qubit-city-audit/2026-12-18/backup contains a SQLite online backup, autowork settings, voice configuration and a copy of the development company data. SQLite quick_check returned ok. No schema migration in this change. For recovery stop writers, preserve newer data separately, restore to a fresh isolated profile first, check database integrity and compare counts. Never roll back receipts by replacing a running store. | TESTED_FIXTURE |
| A03 | See crosswalk below. Prior evidence is retained with its original scope. | IMPLEMENTED |
| A04 | Qubit-AIO voicebridge/office_bridge.py 93–169 routes authenticated profile requests, desk.py 147–236 checks preflight and turns, runner.py 171–478 enforces consent, admission, receipts and the configured agent turn. dispatch.py 129–153 handles dispatch, task_proposal.py 355–481 handles approval, autowork.py 776–1005 ticks, review.py 35–110 records reviews, receipts.py 393–406 lists unsettled work. Check live edits before altering any of them. | IN_PROGRESS |
| A05 | Office server/model/rooms.ts and shared/projects.ts own workspace grouping. server/sources/qubit.ts maps the profile and numeric seat and preserves separate chat IDs. server/http/app.ts and client/src/ui/composer.ts handle explicit actions and stream attachment. client/src/ui/town/venueWorld.ts and venueSnapshot.ts project into client/src/world/index.ts. The extra stage in town/index.ts and local CityTeam simulation still exist. They cannot establish a live seat or canonical company state. | IN_PROGRESS |
| A06 | Prior local CLI and browser evidence in ISLAND-HQ-PLAN.md. Recheck real profile health, task identity, reconnect and one bounded local exercise independently. Never interpret local inference as a managed paid receipt. | IN_PROGRESS |
| A07 | Gradium Infinite Radio rendered via Playwright. Private evidence in qubit-city-audit/2026-12-18/output/playwright. Hero 1920×1080, 1440×900, central detail crop and 14 room captures. The rooms file records relative paths under https://gradium.ai/infinite-radio/. No external art enters the product. | LIVE_VERIFIED |
| A08 | Thirteen records link the supplied revision pins and license declarations to the workstreams. Independent license verification and live acceptance remain per record. | IN_PROGRESS |
| A09 | Proposed pilot and boundaries below. Owner visual acceptance is pending. | IN_PROGRESS |

## Previous requirements and current evidence

| Historical scope | Current requirements | Existing evidence and remaining work |
| --- | --- | --- |
| W1, Island A | D01, D04, D06, D10 | check-city-rooms.cjs exercises existing worlds. Connected Mansion layout and allocation remain open. |
| W2, Island A | B08, C02, E08 | Reviewed message preparation exists. Conversation and task creation still need full separation. |
| W3, Island A | B01–B05, T10 | Local company backups and browser workspaces exist. Canonical tenant mapping and recovery remain open. |
| W4, Island B | B02, B07, C06, E04 | Qubit bridge already hires residents. Local assignments alone are presentation state. |
| W5, Island B | C01–C04, D05 | Background CLI sessions have evidence. A native multi-seat council needs participant receipts. |
| W6, Island B | C05–C10, E08 | Local goal plans are drafts. No automatic import into real Qubit tasks. |
| W7, Island C | B09, G01–G02 | Distinguish the existing native scheduler from optional local routines. |
| W8, Island C | E09, G03–G04 | Local downloads and reports exist. Verify real artifact and reviewer identity. |
| Island D | D01–D10, E01–E10 | Preserve native renderer, drawer, terminal and movement through the new slice. |
| W9, Island E | G08, T05 | Synthetic support pilot pending. |
| W10, Island E | G05–G07 | Store pilot needs scoped source and approval evidence. |
| W11, Island E | F13, G06 | Paper research only. No live trading. |
| W12, Island E | G10–G12, H07–H08 | Overnight recovery, second tenant and release review pending. |

## Architecture and visual direction

Use the private Qubit bridge for the owning profile and seat. Keep native task, approval, session, receipt and event identifiers separate. Provider sessions are attached through their own adapters. Native work must pass the existing Qubit desk and runner. Local drafts, browser visitors and optional board imports remain visibly distinct. Do not infer identity from display names, bind an old browser workspace to a profile by default, mirror all pending work or add a competing scheduler. A read-only profile and seat inspection with a native task handoff is the first operational slice.

The captured hero uses a stepped isometric cutaway on a dark field. Rooms share a consistent wall and floor grid. Desks and chairs face a common focus, and lighting separates the foreground from an uncluttered perimeter. The Library has a tall bookcase perimeter and two tables. The Lounge and LiveKit use circular seating. The Hot Mic uses a low blue stage. Preserve one interactive projection, collision grid and camera per space. Prototype original modular walls, varied footprints and furniture in the existing renderer before choosing a wider projection change. No approval of a new art style is implied by these captures.

## Runtime integration · 18 December 2026

B06, B07 and E09 remain partial. Open City → Inbox → Qubit on the local owner connection. Choose a skill, optional MCP server or plugin tool, write the objective and choose an active seat. The agent composer keeps the draft for review. Existing drafts are preserved. Office tasks shows the selected seat's native queue, tool approvals and receipts. Local Strata work remains a separate expandable section. Closing the queue stops its polling.

The profile inventory comes from Qubit-AIO 809d2a42b. A private default-profile socket returning 404 for the new route can use the installed read-only CLI command. Remote connections, paired guests and manual URLs cannot use that fallback. Selecting a capability describes it in the draft. It grants no permissions and provides no evidence the worker used it.

- The local CLI reported 10 seats, 264 enabled skills, 7/17 MCP servers invocable by policy, 2 plugin tools and no external plugin runtime. Autowork was enabled, dispatch off. A later sample had 464 unassigned tasks and one unresolved receipt. No backlog dispatch or ledger write occurred in this check.
- Type checks, production build, translation check and 62 focused Office tests passed. The English runtime panel still needs translation. Qubit-AIO passed 207 focused checks.
- scripts/check-city-runtime.mjs opened a real seat on 4747, checked the unsent draft and read the matching queue. scripts/check-city-background.mjs ran against isolated 4748 with the browser closed. Two proposals, a synthesis and a review persisted with separate local Strata calls and zero reported cost. This exercised the isolated path. Native production dispatch, effective per-seat grants, tool execution, automatic staffing and the remaining handbook gates are open.
