# W1–W5 and Island A–C verification

Date: 2026-12-20

This record covers the requested local Qubit Office acceptance pass. It uses an
isolated Office server on `127.0.0.1:4750` and local Strata/Qubit workers. It is
fixture evidence, not a production-provider or overnight release verdict.

## Commands and results

| Area | Command | Result |
| --- | --- | --- |
| Island A/B/C browser flow | `CHROMIUM_PATH=/usr/bin/google-chrome node scripts/check-island-hq.mjs` | PASS — Island HQ browser checks passed |
| Island memory and scoped review | `CHROMIUM_PATH=/usr/bin/google-chrome node scripts/check-island-memory.mjs` | PASS — review, downloads and scoped search passed |
| W1–W5 city/company flow | `CITY_URL=http://127.0.0.1:4750 CHROMIUM_PATH=/usr/bin/google-chrome node scripts/check-city-companies.cjs` | PASS — room and matching agent, private accounts, backup/restart and company isolation passed |
| Background proposals | `node scripts/check-city-background.mjs` | PASS — independent proposals, synthesis and reviewer receipt persisted |
| Shared workspace | `node scripts/check-city-sharing.mjs` | PASS — two profiles, invitation, staffing sync, room checkpoint and scene timing |
| Local worker and approval | `node scripts/check-city-worker.mjs` | PASS — auto hire, Git inspection, Qubit CLI/Strata, Paperclip approval and reload |
| Island model behavior | `npm test -- --run server/model/companies.test.ts server/model/island-operations.test.ts server/model/island-dispatch.test.ts` | PASS — 3 files, 21 tests |
| Plan and build gates | `npm run city:ultimate-check -- --run-gates` | PASS — 83 IDs parsed, typecheck, client build and 147-route access audit |
| Visual capture | `CITY_VISUAL_OUT=docs/new-city-plan/evidence/w1-w5-visual CHROMIUM_PATH=/usr/bin/google-chrome node scripts/city-visual-regression.mjs` | PASS — five captures written |

The requested W1–W5 proof is represented by the city/company, background,
sharing, worker and model checks above. Island A–C is represented by the Island
HQ browser and memory checks plus the operations/dispatch model tests.

## Visual evidence

The latest capture set is in `w1-w5-visual/`:

- `office.png`
- `agent-panel.png`
- `map.png`
- `room.png`
- `dispatch-panel.png`

These are reproducible local captures from the isolated server. They should be
reviewed by the owner before being treated as an artwork approval record.

## Scope boundary

The strict ultimate-plan ledger remains intentionally conservative. It reports
81 `NOT_STARTED`, 2 `IN_PROGRESS` and 0 `IMPLEMENTED`, `TESTED_FIXTURE`,
`LIVE_VERIFIED` or `OWNER_ACCEPTED` items. The checks in this file prove local
behaviour for W1–W5 and Island A–C. They do not promote the broader handbook
items to production completion, and they do not prove external provider
accounts, unattended overnight recovery or final visual approval.
