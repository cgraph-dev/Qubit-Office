# R08 OpenViking

DESIGN_REFERENCE · Knowledge/security

## Scope

Scoped actual retrieval/index with source evidence. Optional isolated retrieval service. Require tenant-scoped evidence before enabling.

## Provenance

https://github.com/volcengine/OpenViking — `main`, `84d6f74d8289dc5663fb070678823a49e3a308c0`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and tree; https://docs.openviking.ai/en/concepts/context-model ; https://docs.openviking.ai/en/concepts/retrieval ; https://docs.openviking.ai/en/agents/hermes ; actual authenticated API and memory adapter

Declared terms — AGPL-3.0, service boundary only. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — No live integration asserted.

two isolated company indexes with same query; correct scoped result, source link and newer revision supersedes old; deletion/revocation reflected; bad URI/traversal denied; offline service shows unavailable and fallback; tested retrieval by actual Qubit worker; no credentials/approval records indexed accidentally. License gate before release.
