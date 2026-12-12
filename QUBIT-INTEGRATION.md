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

## Use Office without Qubit

Install dependencies, build, and start Office from this repository.

```sh
npm ci
npm run build
npm start
```

Open [Qubit Office](http://127.0.0.1:4747/). Existing Claude Code and Codex sessions
are discovered by their own sources. Follow the [README](README.md) for the optional
Claude Code mod, Codex hooks, and terminal setup. Leave the Qubit connection variables
unset for this setup.

## Connect a local Qubit profile

1. Install Qubit separately. Run its dashboard on loopback with the profile you want
   Office to read. The examples below use the `default` profile and port `8890`.
2. Generate a dedicated bridge token in a terminal and start Qubit from that same
   environment. Use the Qubit Python environment that contains your updated checkout.

   ```sh
   export QUBIT_OFFICE_BRIDGE_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')"
   python -m voicebridge run
   ```

   If a service manager starts Qubit, put the same token in that service's private
   environment and restart it. Exporting a variable in a terminal leaves an already
   running service's environment as it was.
3. In the Office service's private environment, set the identical token value, then
   configure the Qubit address and the owning profile.

   ```sh
   export QUBIT_OFFICE_QUBIT_URL=http://127.0.0.1:8890/
   export QUBIT_OFFICE_QUBIT_PROFILE=default
   npm run build
   npm start
   ```

   Keep both listeners on loopback. The Qubit source requires Office's optional remote
   listener to be disabled. Keep the token out of URLs and the repository.
4. Open Office and look for the Qubit source, its rooms, and its seated and unassigned agents. Select
   an agent to see activity history from Qubit. Each synced seat has an Office ID
   that includes its owning profile. Claude Code and Codex remain available in the
   same Office. To choose a model, open a Qubit agent, select **Qubit model**,
   choose a provider/model pair or **Use profile default**, then choose
   **Save model** and confirm. The setting applies to that Qubit seat.
6. To assign work, type a task in the agent drawer and confirm the send. Office
   reports when Qubit has assigned it to that seat. Check Qubit for execution
   status and any runtime approvals.
5. If the dashboard launcher uses a custom port, set Qubit's `office.url` to the same
   local HTTP address as the Office listener. For example, `http://127.0.0.1:4847/`
   pairs with `QUBIT_OFFICE_PORT=4847`.

For a connection problem, check Office's local `/api/health` source status. The
private Qubit bridge returns HTTP 503 when its token is missing or the profile home
cannot be identified, 401 for a wrong token, and 403 for a mismatched profile.
Check that Qubit is listening and that both service environments contain the same token.

The current connection reads the roster, rooms, activity state, and agent
history. Qubit agent creation, interactive terminals, and in-Office runtime approval actions are pending. The implementation and acceptance checklist
live in `docs/QUBIT-OFFICE-STANDALONE-PLAN.md` in the Qubit repository.
