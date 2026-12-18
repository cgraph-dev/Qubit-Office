# R09 OpenCognit

DESIGN_REFERENCE · Engineering

## Scope

Multi-agent coding workbench, conflict and guardrails. Independent worktree and conflict controls. Do not use proprietary sources.

## Provenance

https://github.com/OpenCognit/opencognit — `main`, `1b7abcfaadacd703d8fa953c8106e08eb5334cca`; `legacy`, `712c5ccb89e0032338ea4711a8e3b49863b78c6d`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and both trees; current proprietary desktop reference only, legacy MIT `packages/mcp-server`, `server/services/guardrails.ts`, `src/components/AgentTerminal.tsx` as audit targets

Declared terms — Proprietary main, no source reuse. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — No live integration asserted.

two real coding agents in distinct worktrees make non-conflicting changes; shared instruction revision and actual tools visible; overlapping file ownership blocked or reconciled; forbidden command and secret commit prevented; resume correct provider session or explicit handoff; report real diff/tests/usage; show terminal and project folders correctly. No dependency on proprietary app for baseline.
