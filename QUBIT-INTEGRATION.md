# Qubit Office — integration plan

**Status:** Phase 1. The app runs as the full Habblaud tree at the pinned commit, with a
configurable port, `/health`, and a `backend` switch. The Qubit adapter, rebrand and launcher are
the next phases.

## What this app is

A standalone pixel-art office for agents. It runs as its own app on its own port (default 4747)
and supports three backends:

- `claude` — Habblaud's Claude Code session files (upstream behavior).
- `codex` — Habblaud's Codex events (upstream behavior).
- `qubit` — Qubit's local Office API, called **server-to-server** by this app's Node server.

The Qubit dashboard becomes a **launcher** for this app, not an iframe host: the sidebar link
checks `/health` and opens the configured `office.url` in a new tab.

## Run and configuration

| Variable | Default | Meaning |
|---|---|---|
| `QUBIT_OFFICE_PORT` | `4747` | Listening port. Falls back to `HABBLAUD_PORT` when unset; an invalid value falls back too. |
| `QUBIT_OFFICE_HOST` | `127.0.0.1` | Bind address. Falls back to `HABBLAUD_HOST`. Keep loopback unless you have a network plan. |
| `QUBIT_OFFICE_BACKEND` | `auto` | `auto` (upstream Claude/Codex), `claude`, `codex`, or `qubit`. |

`GET /health` is the launcher probe: `{ok, name, version, backend, qubit, sources}`; it reads no
store and carries no secret. `GET /api/health` carries the same `backend`/`qubit` fields alongside
the upstream payload.

**Phase 1 limitation:** `QUBIT_OFFICE_BACKEND=qubit` starts an empty shell and a typed
`qubit: {configured:false, reason}` health state. It disables the Claude/Codex sources and the
Claude-only services (terminal, messages, spawn, dictation); the Qubit adapter that fills it is
Phase 2. `auto`/`claude`/`codex` keep the upstream behavior.

## Confirmed decisions

1. Repo: `cgraph-dev/Qubit-Office`, public.
2. Baseline: clean upstream Habblaud at `4ccce2537472fe5a8d432f06974494d2e778ff15`; local
   2Five/Sakuga/theme work is ported later as an optional branch/theme.
3. Service: systemd user unit (`qubit-office.service`) by default; Docker optional; default port
   4747.
4. Rebrand: product text/marks/logo; keep Habblaud's MIT art and attribution; exclude LimeZu paid
   art.
5. Auth: a generated local server-to-server token in the Qubit profile (mode 0600); never a
   browser session token and never a query-string token.
6. Scope: full Habblaud tree (client, server, mod, Docker); the optional client-only Qubit plugin
   build is deferred.

## Qubit API contract (planned v1)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/office/v1/status` | schema, profile, health |
| GET | `/api/office/v1/tower` | office tower report |
| GET | `/api/office/v1/stream` | SSE snapshot/feed |
| GET | `/api/office/v1/business/...` | routed business reads |
| POST | `/api/office/v1/business/...` | confirmation-gated writes |
| GET | `/api/office/v1/health` | liveness |

Rules: versioned, typed errors, loopback default, server-to-server token, no query tokens, no write
without confirmation. The Qubit backend (`voicebridge/office`, `voicebridge/business`) remains the
source of truth and is not copied into this repository.

## Phases

0. **Scaffold (done):** full upstream baseline, licence, provenance, CI.
1. **Standalone app (done):** configurable port, `/health`, `backend` switch; Qubit mode is a typed empty shell until Phase 2.
2. Qubit adapter v1: status/tower/stream/business reads (server-side).
3. Rebrand product surfaces; preserve licence/provenance.
4. Qubit dashboard launcher + health gate (embedded Office retired afterwards).
5. Qubit adapter writes (confirmation-gated).
6. Packaging and public release.
7. Verification (three backends, rebrand, security, restart, docs).

The full plan, decisions and acceptance criteria live in the Qubit repository at
`docs/QUBIT-OFFICE-STANDALONE-PLAN.md`.

## What this repository does not do yet

- It does not call Qubit yet.
- It is not rebranded yet.
- It is not installed by the Qubit dashboard yet.
- It does not include LimeZu paid art.
