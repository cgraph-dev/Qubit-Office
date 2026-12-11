# Qubit Office — integration plan

**Status:** rebranded standalone app. The full Habblaud tree at the pinned commit is kept
1:1 in behaviour, with the product surfaces and identity rebranded to Qubit Office. Qubit
support is an **additional source**, not a replacement for Habblaud's Claude Code/Codex
paths.

## What this app is

A standalone pixel-art office for agents. It runs as its own app on its own port
(default 4747) and keeps Habblaud's behaviour: it reads Claude Code sessions and Codex
events, and exposes the same UI and server features.

Qubit is added later as a third **source**, alongside Claude Code and Codex. The app does
not have a "Qubit mode" that disables the upstream sources.

The Qubit dashboard becomes a **launcher** for this app, not an iframe host: the sidebar
link checks `GET /health` and opens the configured `office.url` in a new tab.

## Run and configuration

| Variable | Default | Meaning |
|---|---|---|
| `QUBIT_OFFICE_PORT` | `4747` | Listening port. |
| `QUBIT_OFFICE_HOST` | `127.0.0.1` | Bind address. Keep loopback unless you have a network plan. |

`GET /health` is the launcher probe: `{ok, name, version, sources}`. It reads no store and
carries no secret. `GET /api/health` keeps the upstream payload.

The upstream `HABBLAUD_*` variables were renamed to `QUBIT_OFFICE_*` as part of the
rebrand. The app is a new standalone product, so there is no compatibility alias layer.

## Confirmed decisions

1. Repo: `cgraph-dev/Qubit-Office`, public.
2. Baseline: clean upstream Habblaud at `4ccce2537472fe5a8d432f06974494d2e778ff15`;
   local 2Five/Sakuga/theme work is ported later as an optional branch/theme.
3. Service: systemd user unit (`qubit-office.service`) by default; Docker optional;
   default port 4747.
4. Rebrand: product text/marks/logo; keep Habblaud's MIT art and attribution; exclude
   LimeZu paid art.
5. Scope: full Habblaud tree (client, server, mod, Docker). The optional client-only
   Qubit plugin build is deferred.

## Qubit as an additional source (planned)

The Qubit Office server keeps its own snapshot model. A later phase adds a Qubit source
that reads Qubit's local API server-to-server (versioned contract, loopback default,
typed errors) and merges it with the Claude/Codex sources. The Qubit backend
(`voicebridge/office`, `voicebridge/business`) remains the source of truth and is not
copied into this repository.

## Phases

0. **Scaffold (done):** full upstream baseline, licence, provenance, CI.
1. **Standalone app (done):** configurable port and `/health`; the Phase 1 Qubit empty
   shell was removed so the app stays 1:1 with Habblaud.
2. **Rebrand (done):** product surfaces, identity, package/repo, assets, docs, env prefix,
   data directory, Docker/remote names, mod names, tests.
3. **Qubit source (next):** add Qubit as a third source server-to-server; keep
   Claude/Codex unchanged; typed health and errors.
4. **Qubit dashboard launcher:** sidebar link health gate; no iframe.
5. **Packaging and public release:** systemd unit, Docker image, install instructions.
6. **Verification:** all sources, rebrand, security, restart, docs.

The full plan, decisions and acceptance criteria live in the Qubit repository at
`docs/QUBIT-OFFICE-STANDALONE-PLAN.md`.

## What this repository does not do yet

- It does not read Qubit's office data. Qubit is a later source.
- It does not replace the Qubit dashboard's Office page yet.
- It does not include the Qubit-specific 2Five art, Sakuga controls or theme assets.
