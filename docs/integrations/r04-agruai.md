# R04 AgruAI

DESIGN_REFERENCE · Policy/workflow

## Scope

Durable approval interrupts and workflow/report. Implement workflow semantics independently, without copying upstream source.

## Provenance

https://github.com/agruai/multiagent-business-automation — `main`, `121795b031db69a9972075988d027e7cb80a40aa`

The [handbook](../city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) identifies these review targets. README and tree; `backend/agents/`, `backend/api/`, workflow/checkpoint, report and HITL paths; determine license

Declared terms — Unresolved, no reuse. No new upstream code imported. No supported runtime version beyond local evidence is claimed.

## Data flow and acceptance

Only the owning profile may opt into a connector. Require a reviewed grant for the target, operation, records and credential reference. Until configured, keep data local and mark the service unavailable. To disconnect, disable its adapter, revoke its grant and retain previous receipts.

Evidence to check — No live integration asserted.

a customer-policy draft flows from intake through real specialists; approval interrupt persists after disconnect; rejection returns to correct author; accepted revision resumes exactly once; expired/denied/changed approval cannot run. A CRM/customer connector is tested on an authorized sandbox or remains blocked with reason; no unauthorized messages or public posting.
