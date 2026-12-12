# Qubit Office — integration guide

Qubit Office includes Habblaud 1.0.8 and adds Qubit alongside Claude Code, Codex,
Grok Build, OpenCode and the external event source. See [provenance](PROVENANCE.md)
for the upstream commit and local changes.

## What this app is

A standalone pixel-art office for agents. It runs as its own app on its own port
(default 4747) and keeps Habblaud's behaviour: it reads Claude Code sessions and Codex
events, and exposes the same UI and server features.

Connecting Qubit adds it as another source alongside the other enabled sources.

The Qubit dashboard becomes a **launcher** for this app, not an iframe host: the sidebar
link checks `GET /health` and opens the configured `office.url` in a new tab.

## Run and configuration

| Variable | Default | Meaning |
|---|---|---|
| `QUBIT_OFFICE_PORT` | `4747` | Listening port. |
| `QUBIT_OFFICE_HOST` | `127.0.0.1` | Bind address. Keep loopback unless you have a network plan. |

`GET /health` is the lightweight launcher probe and returns `{ok, name, version}`.
For source status and available Office features, use `GET /api/health`.

The upstream `HABBLAUD_*` variables were renamed to `QUBIT_OFFICE_*` as part of the
rebrand. The app is a new standalone product, so there is no compatibility alias layer.

## Confirmed decisions

1. Repo: `cgraph-dev/Qubit-Office`, public.
2. Current upstream: Habblaud 1.0.8 at `3c59c8d437f9d743bd3b6ebfe2e8253cbaedb587`.
   Local themes and animation work can be developed separately.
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

Open [Qubit Office](http://127.0.0.1:4747/) and check
[`/health`](http://127.0.0.1:4747/health). Office can open with an empty workspace.
Existing Claude Code and Codex sessions are discovered from local files when present.
Leave the Qubit connection variables unset for Office-only operation. To keep it
standalone when a local Qubit dashboard is also running, start Office with
`QUBIT_OFFICE_DISCOVERY=0`.

| Source | Automatic discovery | Optional setup |
| --- | --- | --- |
| Claude Code | Reads `~/.claude*` accounts with session or project data, or `CLAUDE_CONFIG_DIR`. | `npm run mod:install` adds usage, permission handling, and messaging. |
| Codex | Reads `CODEX_HOME` and `~/.codex*` accounts with session data. | `npm run codex:install`, then approve the hooks in Codex with `/hooks` for live activity and approvals. Docker messaging uses the host bridge. |
| Qubit | Discovers Qubit’s private socket when both apps run locally under the same user. | Set `QUBIT_OFFICE_QUBIT_PROFILE` to choose a profile or use the manual connection. |

See the [README](README.md) for provider-specific options and terminal setup.

## Connect a local Qubit profile

On Linux or macOS, run the updated Qubit dashboard and start Office with
`npm start` under the same OS user. Either app can start first. Office discovers
the listener and reconnects when it comes back. No URL or token setup is needed.
If several profiles are running, Office prefers `default` for its first connection.
Set `QUBIT_OFFICE_QUBIT_PROFILE` to restrict discovery to one profile.
Set `QUBIT_OFFICE_DISCOVERY=0` to turn off automatic discovery.

Both services use `${XDG_RUNTIME_DIR}/qubit-office-bridge`, or
`${XDG_STATE_HOME}/qubit-office-bridge` and then `~/.local/state/qubit-office-bridge`
when the earlier variables are unset. Both services must see the same directory.
Discovery requires a loopback listener and host Node mode. The local socket and
registration are private to the user. Use host Node mode for the Qubit adapter.
The stock Docker deployment supports Office on its own. For Windows or services
with different runtime directories, use the manual connection with both apps
listening on loopback.

### Manual connection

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

### Use Qubit agents in Office

When Qubit is missing or stopped, its Office header card offers **How to connect Qubit**.
Once connected, the card shows the Qubit profile and the counts of recent chats and
worker seats. The Qubit account also appears in the left sidebar. **Qubit Chats** shows recent interactive
sessions from the connected profile. Open a chat to return to the original Qubit
session. Office worker seats use their own rooms and can receive assignments.

1. Open Office and look for the Qubit source, its rooms, and its seated and unassigned agents. Select
   an agent to see activity history from Qubit. Each synced seat has an Office ID
   that includes its owning profile. Claude Code and Codex remain available in the
   same Office. To choose a model, open a Qubit worker or chat, select **Model & provider**,
   choose a provider, filter its model list if needed, then select **Save model** and
   confirm. Worker seats can choose **Use profile default**. Recent Qubit chats show the
   current model and queue the requested selection for the next eligible terminal turn.
2. To assign work, type a task in the agent drawer and confirm the send. Office
   reports when Qubit has assigned it to that seat. The Office worker processes
   the queue. The CEO can receive tasks here. Its reply goes to owner review.
   Other seats keep their regular supervisor review.
3. Choose **Open terminal** in the agent panel to read that agent's saved conversation
   inside Office. A new worker has an empty conversation until its first turn.
   The worker's terminal composer uses the same task assignment flow as the agent panel.
   **Open in Qubit dashboard** opens the saved session in a separate tab.
   Use **Find Qubit session** to refresh that dashboard link after the first turn.
   Use **Send and run** to send a new prompt and start just that task. The next
   turn receives the seat's saved conversation. Press Enter to queue it without
   starting it. If immediate scheduling fails, the delivered task stays in
   **Office tasks**. The terminal previews partial replies from tasks started in
   Office. When the run saves its final reply, the transcript displays that reply.
   In the Office terminal, expand **Office tasks** and choose **Run task** to process
   one selected task immediately using Qubit's metered runner. It uses the seat's
   model, existing consent rules and turn budget. The panel shows the resulting
   queue or review state. When a CEO task reaches owner review, use **Accept** or
   **Reject** in the panel. The separate recurring worker is optional.
   Choose **Stop task** on an active Office-started task to interrupt its turn.
   If the provider has not reported its final charge, the panel shows the run receipt ID and the usage remains open for review.
   After a restart, a task with a saved receipt and no recorded outcome shows **Interrupted**.
   Its receipt stays available for review. Tasks waiting for their first receipt remain queued.
   **Office tasks** lists unsettled charges across the connected Qubit profile.
   Use **Record charge** to enter the provider's amount in USD and confirm the exact
   receipt. When the provider charge is unavailable, **Book cap** records the run's
   displayed cap as the owner's accounting choice and labels it as a cap.
   Settling the charge preserves the interrupted task and its transcript.
4. If the dashboard launcher uses a custom port, set Qubit's `office.url` to the same
   local HTTP address as the Office listener. For example, `http://127.0.0.1:4847/`
   pairs with `QUBIT_OFFICE_PORT=4847`.

For a connection problem, check Office's local `/api/health` source status. The
manual HTTP bridge returns 503 when its token or profile home is missing, 401
for a wrong token, and 403 for a mismatched profile. For automatic discovery,
check that both services are local and see the same private directory.

The connection reads the roster, rooms, activity state, and agent history.
Use **Send and run** in the Office terminal to start a turn for a Qubit seat.
The task panel shows partial replies, **Stop task**, and pending tool requests with
**Allow once** and **Deny**. The implementation and acceptance checklist
live in `docs/QUBIT-OFFICE-STANDALONE-PLAN.md` in the Qubit repository.

## Run assigned tasks while Office is closed

Qubit owns the task queue and runs the same native agent as its other entry points.
The worker uses the running profile's enabled skills, MCP servers, runtime plugins,
and tools. Provider and tool approvals remain in Qubit. A worker reply moves the
task to review. Acceptance is a separate step.

Preview only the tasks assigned through the Office composer. Use the same
profile and configuration as the dashboard, and add `--pool` with the seat IDs
you intend to schedule if you want to limit which seats run.

```sh
qubit office dispatch --office-messages-only --rounds 1 --dry-run
```

For unattended work on Linux, put a oneshot service and timer in
`~/.config/systemd/user/`. Set the absolute Qubit CLI path and give the service
the same Qubit profile, configuration, working directory, and provider environment
as the dashboard. This example uses a metered provider. First test the service
with `--dry-run` in place of `--confirm`. Check the journal for a preview, a
budget or receipt block, or `HALTED` if the emergency stop is active.

```ini
# qubit-office-worker.service
[Unit]
Description=Process one approved Qubit Office task

[Service]
Type=oneshot
ExecStart=/absolute/path/to/qubit office dispatch --office-messages-only --rounds 1 --metered --confirm
```

```ini
# qubit-office-worker.timer
[Unit]
Description=Check the Qubit Office task queue every five minutes

[Timer]
OnCalendar=*:0/5
Persistent=true
Unit=qubit-office-worker.service

[Install]
WantedBy=timers.target
```

Once you have checked the queue and configured the intended provider and budgets,
use `systemctl --user daemon-reload` and
`systemctl --user enable --now qubit-office-worker.timer`. Check runs with
`journalctl --user -u qubit-office-worker.service`. Disable it with
`systemctl --user disable --now qubit-office-worker.timer`.
The host and its user service manager must stay available for work to continue.
An unsettled receipt pauses new runs. The timer can still fire successfully
while each invocation reports `BLOCKED` with `ran: 0`. Review the receipt in
**Office tasks** before expecting the queue to move.
