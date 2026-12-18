# R05 Paperclip

PARTIAL_IMPORT · Integration/backend

## Scope

Task/goal/org/budget native functionality + safe optional sync. Existing local issue and review synchronization, separate from the native ledger.

## Provenance

https://github.com/paperclipai/paperclip — `master`, `c0f368c1b25f9cd764d2bea79329f62fe8241f6d`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and tree, https://docs.paperclip.ing ; `packages/db/src/schema/`, actual server services/routes, issue/goal/agent/budget/approval API and adapter contracts. Existing Office source guide pins issue API at `b77e7298abaa0cd79a393888cab69d9aa64965da`

Declared terms — MIT. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — check-city-intake.mjs and check-city-worker.mjs

create approved goal/task in City; exactly one actual Qubit run; real issue linked to task, agent and receipt when configured; revision/approval changes sync once; concurrent external update yields controlled conflict, no duplicate; company A cannot access B board; outage preserves local work and shows stale state; disable adapter without losing canonical tasks. Capture provider run, DB/event IDs and upstream board evidence. If direct service is not chosen, demonstrate equivalent native behavior and document differences rather than label API integrated.
