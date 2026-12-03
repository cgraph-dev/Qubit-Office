# Provenance

This repository is the standalone **Qubit Office** app. It is based on the upstream
**Habblaud** project and is being extended to use Qubit as a backend alongside Habblaud's
Claude Code and Codex paths.

| | |
|---|---|
| Upstream | https://github.com/marmottajr/habblaud |
| Pin | `4ccce2537472fe5a8d432f06974494d2e778ff15` (2026-10-13, version `0.11.0`) |
| Licence | MIT, Copyright (c) 2026 Márcio Junior (`LICENSE`) |
| Imported tree | client, server, mod, Docker, docs, tests, shared |
| Baseline local changes | none |
| Qubit additions at this commit | `PROVENANCE.md`, `QUBIT-INTEGRATION.md`, a README banner; Phase 1 adds `QUBIT_OFFICE_PORT/HOST/BACKEND`, `/health`, and the backend/qubit health fields |
| Paid art | not included; no LimeZu packs are redistributed |

The upstream `README.md` and its translations are kept from the pin for the baseline. The rebrand
of product surfaces (name, marks, document/PWA copy) happens in the rebrand phase; the upstream
copyright, `LICENSE` and attribution are never removed.

The Qubit-specific Habblaud client changes from the Qubit monorepo (2Five room art, Sakuga
controls, theme assets) are **not** part of this baseline. They are planned as an optional
theme/patch branch so the base stays easy to upgrade from upstream.

## Local changes after the baseline

- Phase 1: `serve` config reads `QUBIT_OFFICE_PORT`/`QUBIT_OFFICE_HOST` (with `HABBLAUD_*`
  fallbacks) and `QUBIT_OFFICE_BACKEND` (`auto|claude|codex|qubit`); `GET /health` is a
  lightweight launcher probe; `/api/health` carries `backend` and `qubit`. In `qubit` mode the app
  starts without Claude/Codex sources or Claude-only services and reports a typed
  `qubit: {configured:false}` state until the Phase 2 adapter.
