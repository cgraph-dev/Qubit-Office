# Qubit City provenance

[Tricky](https://github.com/cgraph-dev) maintains Qubit City in the Qubit-Office repository. The office and session infrastructure derive from **Habblaud**. Local development adds the Qubit connection, city map, autonomous outings and themed venues. The [gallery](docs/README.md) shows this repository running with simulated sessions. The repository name, plugin IDs and configuration keys retain their installation names.

| | |
|---|---|
| Upstream | https://github.com/marmottajr/habblaud |
| Imported baseline | `3c59c8d437f9d743bd3b6ebfe2e8253cbaedb587` (version `1.0.8`) |
| Original import | `4ccce2537472fe5a8d432f06974494d2e778ff15` (version `0.11.0`) |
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

The Habblaud source is integrated along with the Qubit adapter. The product surfaces are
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

## Habblaud 1.0.8 integration

The merge retains the upstream commit as a parent and brings in its sources,
client, tests, plugins, and documentation. Office keeps its local launcher, private Qubit discovery, task approvals, and seat terminal. Qubit worker data
stays local. The optional upstream World uses its original service endpoint,
moderation contact and export format. Its Terms and Privacy links still point to
that service. Grok Build, OpenCode, Codex daemon support, and the external event
source use their upstream configuration under the `QUBIT_OFFICE_*` prefix.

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
