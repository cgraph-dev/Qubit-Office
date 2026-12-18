# R07 Obsidian Releases

DESIGN_REFERENCE · Knowledge/dependency

## Scope

Compatibility registry (not runtime). Read-only compatibility catalog. No automatic plugin installs.

## Provenance

https://github.com/obsidianmd/obsidian-releases — `master`, `c50c2ac81e7bf84573aa8079ab6c0867f66421a3`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and registry `community-plugins.json`; https://docs.obsidian.md ; not the Obsidian core source

Declared terms — Registry only, no blanket application or plugin license. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — No live integration asserted.

export works with no Obsidian installation; verify same linked files against approved supported version and no community plugins; reject incompatible or removed extension; display optional dependency status honestly. This is intentionally a metadata integration, not a claim of porting Obsidian.
