# R02 Autonomous Company

DESIGN_REFERENCE · Runtime/reliability

## Scope

Existing bounded autowork extended to company cycles. Reuse Qubit autowork and existing consent gates. No new scheduler.

## Provenance

https://github.com/maxmiksa/autonomous-company — `main`, `0ace207cec069ab1d52e2c2761afcab50fa285f4`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and tree; `scripts/core/auto-loop.sh`, `memories/consensus.template.md`, `ENGINE_ADAPTERS.md`, `.claude/skills/`

Declared terms — MIT. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — No live integration asserted.

run an approved internal maintenance goal over multiple bounded ticks; interrupt one, restart host worker, resume at correct checkpoint without duplicate work; fail a tool, back off and raise exception; enforce caps and owner pause; show actual journal/artifacts, not sample metrics. Repeat with two company scopes.
