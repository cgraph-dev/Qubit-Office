# Provenance

This repository is **Qubit Office**, a standalone, rebranded build of the upstream
**Habblaud** project. It is created and maintained by Tricky
(`https://github.com/cgraph-dev`) and is being extended to use Qubit as an
additional backend alongside Habblaud's Claude Code and Codex paths.

| | |
|---|---|
| Upstream | https://github.com/marmottajr/habblaud |
| Pin | `4ccce2537472fe5a8d432f06974494d2e778ff15` (2026-10-13, version `0.11.0`) |
| Upgrade licence | MIT, Copyright (c) 2026 Márcio Junior (`LICENSE`) |
| Qubit Office licence | MIT, additions Copyright (c) 2026 Tricky (`LICENSE`) |
| Imported tree | client, server, mod, Docker, docs, tests, shared |
| Baseline local changes | none |
| Qubit Office changes | rebrand of product surfaces and identity, plus the standalone-app plumbing listed below |
| Paid art | not included; no LimeZu packs are redistributed |

The upstream `LICENSE` and copyright notice are kept verbatim. The Qubit Office
copyright line was added for the rebrand and the local changes. Upstream
attribution is never removed.

## Rebrand

The full Habblaud tree is kept 1:1 in behaviour. The product surfaces are
rebranded to Qubit Office:

- Product name, UI copy, notifications, About/version text, docs, README and PWA.
- Package/repository identity (`qubit-office`, `cgraph-dev/Qubit-Office`) and
  author metadata.
- Logo, favicons, app icons, signage and the pixel wordmark.
- Environment prefix (`QUBIT_OFFICE_*`), data directory (`~/.qubit-office`),
  Docker service/image/volume names, remote mDNS service/label, and mod/plugin
  names (`qubit-office*`).
- The upstream Habblaud name remains only in this provenance/licence/attribution
  material (and in the upstream changelog kept as `UPSTREAM-CHANGELOG.md`).

## Local changes after the baseline

- Standalone app plumbing: `QUBIT_OFFICE_PORT` / `QUBIT_OFFICE_HOST` (default
  `4747` / `127.0.0.1`) and `GET /health` as a lightweight launcher probe.
- Removal of the Phase 1 `QUBIT_OFFICE_BACKEND=qubit` empty shell. The app keeps
  Habblaud's Claude Code/Codex behaviour; Qubit support is added as an additional
  source in a later phase, not as a mode that disables the upstream sources.
- Tests and docs updated for the rebrand.

The Qubit-specific Habblaud client changes from the Qubit monorepo (2Five room
art, Sakuga controls, theme assets) are **not** part of this baseline. They are
planned as an optional theme/patch branch so the base stays easy to upgrade from
upstream.
