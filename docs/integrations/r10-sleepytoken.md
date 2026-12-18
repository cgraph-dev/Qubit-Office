# R10 SleepyToken

DESIGN_REFERENCE · Runtime/reliability

## Scope

Bounded quota-aware scheduling and checkpoints. Use native cost caps and queue admission. Never rotate accounts to evade limits.

## Provenance

https://github.com/erkamyaman/sleepytoken — `main`, `38410f23133118049699f7c3d073f4f463657628`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and tree; `src/agents.rs`, `src/schedule.rs`, `src/tasks.rs`; review provider terms and safe permission model

Declared terms — MIT. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — No live integration asserted.

schedule small approved backlog jobs with time/budget caps; provider limit event pauses or uses explicitly allowed alternative, preserves checkpoint and avoids duplicate edits; no unrelated note scan, no external send/deploy; after restart, morning report links completed/unfinished tasks and actual receipts. Off mode does nothing. Owner stop immediately prevents new admissions.
