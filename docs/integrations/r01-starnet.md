# R01 StarNet

PARTIAL_IMPORT · UI/runtime integration

## Scope

Live room/work/communication/outbox capability patterns. Local skill text and browser handoff. No external marketplace execution.

## Provenance

https://github.com/androoAGI/starnet — `feat/harness-backend`, `9e6b45c9d78dc24815656131853732ffc798b7ee`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README; `docs/STARNET_BEHAVIOR_CONTRACT.md` read; `docs/EXECUTION_BACKENDS.md`, `docs/ACP_EDITORS.md`, `docs/PLUGINS.md`, `docs/station-builder.md`, sidecar and frontend as audit targets

Declared terms — MIT, check individual skills. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — check-city-link.mjs and check-city-team.mjs

create two authorized real Qubit workers in different workspaces; produce artifacts and hand off one accepted deliverable through an allowed lane; deny unrelated access; show the same run in terminal, room, outbox and event ledger; close City while routine runs; recover it; verify decoration grants nothing and an unconfigured connector is shown unavailable. Voice remains optional and does not start work just by entering a room.
