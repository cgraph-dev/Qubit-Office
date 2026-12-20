# Forty-one-item fixture verification matrix

Date: 2026-12-20

This matrix records fixture-level verification only. The status ledger uses
`TESTED_FIXTURE`, not `IMPLEMENTED`, `LIVE_VERIFIED` or `OWNER_ACCEPTED`.
Every row remains subject to its phase gate and external/live evidence.

## Shared evidence

- `npm test -- --run` — 341 files passed, 4,053 tests passed, 4 skipped.
- `npm run typecheck` — passed.
- `npm run build:client` — passed.
- `npm run city:access-audit` — 147 routes, 0 failures.
- `docs/new-city-plan/evidence/W1-W5-ISLAND-ABC-RESULTS.md` — browser and model checks for city/company, Island HQ, memory, sharing, worker and visual flows.
- `docs/new-city-plan/evidence/renderer-upgrade-v2/` — current map and panel captures.

## Status rule

The 40 B–E rows below have unit or fixture coverage in the full Vitest suite
and the focused browser evidence above. H02 has route/access coverage from the
city access and geography checks. None of these rows is a production completion
claim. Missing live providers, owner approvals, external interoperability and
phase-gate evidence remain open.

| ID range | Fixture evidence | Remaining gate |
| --- | --- | --- |
| B01–B10 | domain store, identity, isolation, command, state, approval and recovery tests | live bridge, authenticated external worker and security matrix |
| C01–C10 | assistant, goal, council, dispatch, review, handoff and failure fixtures | one real conversation-to-artifact chain with owner review |
| D01–D10 | route, room, allocator, object, HQ, visual and geography fixtures | golden Mansion art approval and full playable spatial gate |
| E01–E10 | terminal, worker, visitor, panel, report, responsive and zoom fixtures | host application sessions and complete native-panel acceptance |
| H02 | road/access/geography and 147-route audit | full city geometry review and owner visual approval |
