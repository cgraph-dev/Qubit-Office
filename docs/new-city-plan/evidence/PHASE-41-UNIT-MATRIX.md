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

## Live local runtime recheck

Against an isolated local server at `http://127.0.0.1:4750`, the following
runtime checks also passed on 2026-12-20:

- `check-city-geography.cjs` — 19 paths, 6,697 walking cells, 49 sites and 66 footprints with no geometry errors.
- `check-city-visitor.cjs` — appearance, name, persistence, room entry, walking and Escape.
- `check-city-hq-objects.cjs` — HQ seats, shelf, coffee phases and cancellation.
- `check-city-companies.cjs` — room/agent matching, account isolation, backup and restart.
- `check-city-sharing.mjs` — two profiles, invitation, staffing sync, room checkpoint and scene timing.
- `check-city-worker.mjs` — Qubit CLI/Strata worker, Git inspection, Paperclip approval and reload.

These passes strengthen the fixture evidence. They still do not satisfy the
plan's live provider, owner approval or production release gates.

## Acceptance recheck after UI contract repair

Commit `03ebb3fd` updates the browser checks to the current automatic-scene
and agent-drawer contract. The following runs passed against the isolated
server on 2026-12-20:

- `check-city-rooms.cjs` — 48 Office worlds, 49 venues, no retired manual scene controls.
- `check-city-map.cjs` at 1440×900, 390×844 and 844×390 — all 48 playable worlds, 49 venues, automatic activity stages, no page errors or writes.
- `check-city-zoom.cjs` — all three viewport sizes, six zoom transitions each, stable draw transforms and no runaway oversized draw count.
- `check-city-recruit.cjs` — resident pin opens the shared agent drawer with Message and Terminal, no mock hiring write.
- `npm run city:ultimate-check -- --run-gates` — ledger and type/build/access gates passed.
- `python3 /home/trick/Projects/Repos/Qubit/scripts/verify_doc_citations.py` — every cited path resolved.

The acceptance runs are live local evidence. They do not promote the 41 rows
because provider credentials, external application sessions, owner approvals,
production verification and overnight evidence remain separate requirements.
