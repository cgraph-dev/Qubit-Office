# Island HQ · City team

[Current implementation handbook](QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) · [Evidence and migration status](HANDBOOK-STATUS.md)

**December 18, 2026** · The city now opens directly to buildings, people and conversations. The owner retired business setup and sign-in from this workflow. Older company milestones below describe the previous interface. Existing records stay on disk. See [City team](TEAM-SOURCES.md) for hiring, local work, session messaging and the remaining integration gaps.

Room scenes resume from browser checkpoints. Separate local browsers can join a shared roster and room history with a one-use invitation. Hiring, roles, local messages and reviews survive reloads in the same browser profile. The native Qubit CLI delivered work through Strata on the regular Office server. Its usage reports and Office result digests are separate from receipts issued by the default profile’s managed queue.

**Owner's working checklist** · [Business milestones W1–W12](BUSINESS.md) · [Field guide](../README.md)

Start here to add an idea. Copy the first empty line below, give it the next ID, and say what you should see when it works. Keep IDs stable when moving ideas into a milestone. Mark a box only when its specific test passes. Attach a test name, screenshot or redacted run ID. Leave the live run open if only a demo passed.

## My improvements

- [ ] **IDEA-001** I want … · In this building … · I will know it works when … · Priority … · Evidence …
- [ ] **IDEA-002** I want … · In this building … · I will know it works when … · Priority … · Evidence …

**My next three priorities**   1. ______   2. ______   3. ______

## How I want to run the city

I go to Billionaire Island and tell my assistant, “Customers keep asking where their orders are. How could we reduce those tickets?” She brings back two options with costs, assumptions and risks. I pick a small trial. Support drafts the FAQ, Product checks tracking data, and QA challenges the promises. Each supervisor can send work back with a reason. My assistant gives me one short report with evidence, exceptions and the decision I still need to make. Next week I can see whether tickets went down.

The **company** owns its workspace, people, spending rules and memory. A **building** hosts a department with a particular capability. A **room** hosts a project or a meeting. This lets two businesses use the same hospital for QA without sharing customer records. A long-running project can get a dedicated building. Moving a sprite never grants access. The original office in the tower remains available for regular work.

| Place | What I can do there | What I should see |
| --- | --- | --- |
| Billionaire Island | Discuss goals, select a company, approve a trial, pause work | Assistant, decisions, exceptions, next review |
| City Hall | Follow work across departments | Goals, work in progress, owners, costs, review queue |
| Neon Alley, Cinema, Studio, Central Station | Run marketing, creative, video and search teams | Campaign brief, variants, evidence and approvals |
| Restaurant, Arcade, Hospital | Handle support, product and quality | Ticket, proposed change, failing check, corrected result |
| Tech hub, School | Manage model capacity and train agents | Cost per accepted task, lesson, evaluation, supervisor sign-off |
| Bank and exchange | Set limits, compare research, inspect receipts | Reserved and actual spending separately, paper results only |
| Library, mail desk, newsroom | Find decisions, hand off files, read the daily summary | Source, date, revision, sender, recipient and open questions |

## First business walkthrough

1. Open **Map → Billionaire Island**. Click a worker to open their Agent panel directly. For company setup, click the **Company ledger** or use **Island HQ** at City Hall.
2. Choose the shared area or sign into a local account. Expand **Getting started** for help. Choose **Create or edit company**, enter a name, workspace and goal, enable the departments you need and save. Reopen HQ with the same account and select your company.
3. In **Assistant**, choose **Use example** for a fictional delivery FAQ. Pick a local Qubit worker. Check its account and permissions. The company and workspace are included in the message and do not restrict the worker's access.
4. Choose **Review message**. Check the recipient and exact request. **Send and run** starts a single job that may use credits. Without a local worker you can still prepare a draft.
5. Open the agent to read the response. Open the **Delegation board** in the room or choose **Departments** in HQ. Pick different workers and choose **Save assignments** to reuse the selections for this company. Ask the workers for alternatives. For example, have Support draft the FAQ and have Quality flag unsupported promises. Send each request separately.
6. In **Memory**, record what you decided, who owns the next step and when to review it. Download Markdown and Canvas before leaving. Closing HQ, opening an agent or switching companies clears temporary drafts.
7. In **Goal history**, expand the goal, check each receipt and open the worker or reviewer to inspect the result. Enter the evidence before choosing **Accept result** or **Request correction**. **Prepare correction** returns the failed check to the original worker’s draft for another review.
8. Select **Resume goal** to bring the goal back to the assistant. Use **Add decision to request** to include the decision from Memory. Review the new message before sending.

### What the signals mean

| Signal | What to do |
| --- | --- |
| Idle or working | The worker is available or busy. Check the job record for the outcome. |
| Scheduled or queued | Wait for execution. Avoid sending the same request again. |
| Waiting, blocked or needs a decision | Open the agent from the alert. Read the request before approving anything. |
| Failed | Check the error and retry just the affected department. |
| No confirmation | Inspect the queue first. The job may already exist. |

Alerts follow selected workers across the three tabs while HQ is open. They are in-app notices. The animated skyline is decorative.

- [x] Show setup help for a first company and open the company editor with the current login. Browser fixture in `scripts/check-island-hq.mjs`.
- [x] Surface a waiting worker once across tabs and clear the previous company's notices and drafts when switching. Same browser fixture with simulated workers.

## Build order and acceptance tests

These are smaller tests under W1–W12. They do not change the separate Qubit release or city design counts. The first release target is **one supervised business loop**, then unattended maintenance. Each phase depends on the one above it.

**Evidence key for A–E** · Checkmarks below record local acceptance. The HQ fixture is `scripts/check-island-hq.mjs`, the city fixture is `scripts/check-city-companies.cjs` and the overnight pilot is `scripts/check-island-overnight.ts`. Company tests live in `server/model/companies.test.ts`, operations tests in `server/model/island-operations.test.ts`, and dispatch tests in `server/model/island-dispatch.test.ts`. The Qubit dispatch checks used isolated fixtures. The live local Strata run is recorded below.

### A · A useful Island HQ today · W1–W3

- [x] A01 Save a company, its goal and enabled departments. Reopen the same revision in its own workspace. See the company store and Office business workspace tests.
- [x] A02 Keep Qubit seats, Codex/Claude sessions, city visitors and demo activity distinct. Only real local Qubit worker seats qualify for task dispatch. See the town recruitment seat filter.
- [x] A03 Open Island HQ from the map and return to the same city view. Switch companies without carrying drafts, assignments or search results across them. See `scripts/check-city-companies.cjs` for keyboard entry and return and `scripts/check-island-hq.mjs` for company isolation.
- [x] A04 Choose an assistant, prepare a proposal request, inspect the exact text, send deliberately and return to that seat's conversation. HQ fixture · exact preview, explicit send and the original job-1 agent button.
- [x] A05 Ask two different departments for independent proposals. Show successes and failures separately. A failed second handoff must never resend the first. HQ fixture · the first request stays disabled while the second retries with identical text.
- [x] A06 Bring a reviewed summary back to the assistant and export the decision to Markdown and Canvas. Confirm a fresh company has no prior notes. HQ fixture · job-5 acceptance, assistant summary, linked downloads and empty South company.
- [x] A07 See all 13 reference projects accounted for below. The base flow must work with none installed. The 13 rows below are accounted for. The base HQ fixture runs with synthetic sources and no external service.

### B · Real team meetings and review · W4–W6

- [x] B01 Save a server-side roster per company and department, with profile, seat, role, tools, model, supervisor, limits and substitutes. Deny cross-company assignments and supervisor cycles. Company tests · saved profile, separate companies, alternate, reporting cycles and closed departments. City fixture · mismatched destination rejected.
- [x] B02 Pin the assistant to the island. Start a scoped thread per goal. Switching companies and reopening the browser must preserve the right thread. HQ fixture · save a note on a second goal, reopen the company, restore that thread and confirm the other company cannot see it. Overnight pilot · reopen the browser with the saved roster. Threads are scoped inside Office.
- [x] B03 Create a room from a meeting event. Invite the lead, two specialists and a critic. Collect separate options, costs, disagreement and missing evidence before the lead recommends a plan. HQ fixture · meeting door, four participants, invitation draft, separate opinions and the lead comparison. Operations tests reject early recommendations.
- [x] B04 Show one decision card with scope, deadline, allowed data, maximum cost, tests, external actions and a stop rule. Editing it invalidates earlier approval. HQ fixture · editing the deadline removes the send control. The decision card shows each field before dispatch.
- [x] B05 Turn an approved revision into durable tasks with dependencies and unique dispatch IDs. Double-click, disconnect and retry must still create one task each. Company and dispatch tests · simultaneous reservations, restart, acceptance gates, expired leases and lost confirmation. The HQ fixture blocks a repeat after disconnect.
- [x] B06 Associate every task with its real receipt and result ID. Never attribute a seat's latest message to a project by guesswork. Company tests · reject a different or ambiguous task ID. Overnight pilot · persist only the matched run and receipt. A missing worker ID stays unresolved.
- [x] B07 Route work up the chain. Worker → supervisor → department lead → assistant → owner. Collapse duplicate levels. Reject self-review and escalate missing reviewers or conflicting decisions. Company tests · reject self-review and skipped levels. Conflicting and missing reviews go to the owner. The HQ fixture records an attributed review.
- [x] B08 Return a rejected task with the failing check. Preserve both versions, the evidence and reviewer identity. Only accepted dependencies unlock the next step. Company tests · preserve both versions, original reviewers, owner, evidence and dependency gates. HQ fixture · return job-2 and retry its author.
- [x] B09 Let the owner pause a company, cancel a task and resolve uncertain charges. Never auto-approve payments, publishing, outreach, credential changes or destructive actions. HQ fixture · scoped task 101 stop and cap settlement against a simulated queue. No action on the other task. Dispatch tests · pause and resume. Stopping a worker is separate from closing tracking.

- [x] **A–B local native path** · On December 18, 2026, `scripts/check-city-background.mjs` ran four distinct Qubit CLI sessions on Strata. Studio and School proposed independently. The lead compared the options and a separate reviewer evaluated the recommendation. Office receipt prefixes were `dc7a99a10d75c`, `87e6e87a3ef1d`, `0c63b05e245bb` and `0fe4f7b78a559`. Each report recorded one model call. The test used synthetic roles and real inference.
- [x] **Autonomous local goals** · `scripts/check-city-goal.mjs` exercised a two-step lesson and flashcard assignment with separate Strata reviews. The checked CSV downloaded after browser reload. `CITY_DISCOVER=1 node scripts/check-city-intake.mjs` discovered unassigned QUBAAAAAAAA-1 and verified the assignee, output and review status on the same board issue. The catalog test checks all 122 output contracts. It does not certify third-party services.
- [x] **Local team operations** · `scripts/check-city-sharing.mjs` joined two independent browser contexts, propagated a hire and recovered a room checkpoint. `scripts/check-city-routine.mjs` ran two specialists and a synthesis, then synced QUBAAA-1. `scripts/check-city-intake.mjs` ran the assigned QUBAA-1 once and sent its result back to that issue for review. These isolated test workspaces stopped sync after the checks.
- [x] **Local board review** · `scripts/check-city-worker.mjs` assigned a specialist, inspected Git status and linked a native result to Paperclip issue QUBA-1. The board decision reached Office and survived reload. The opposite direction was checked on QUB-1.
- [ ] **A–B live evidence** · A production owner-directed run must still verify worker conversations, independent proposals, real result IDs and reviewer provenance. No auto-delegation milestone follows from local checks.

### C · Shared knowledge, cost and control · W7–W8

**Local acceptance** · Scheduled Qubit workers used isolated fixtures. No production queue was touched.

- [x] C01 Give each company an approved knowledge folder and a decisions log. Show provenance and conflicting dates. Keep imports read-only until a person selects material. The mapped Markdown and traversal cases in `server/model/island-operations.test.ts`, the policy revision history in `scripts/check-island-hq.mjs` and the explicit import step in `scripts/check-island-memory.mjs` passed.
- [x] C02 Search only mapped memory and board data. Distinguish an empty result from an unavailable service. Test isolation with two companies and a revoked login. `server/island-sources.test.ts` covers scoped requests, foreign rows and unavailable providers. The private business account case in `server/http/http.test.ts` denies cross-account and revoked access to search, project folders and history.
- [x] C03 Add daily, weekly and event-based maintenance with timezone, quiet hours, budgets, concurrency and a named reviewer. Show the next run before enabling it. `server/model/island-operations.test.ts` covers a missed daily review and a weekly daylight-saving change. `server/model/island-dispatch.test.ts` exercises quiet hours, duplicate events, concurrency and reservations. `scripts/check-island-hq.mjs` exercises the schedule and one-run approval controls.
- [x] C04 Let the existing Qubit worker handle approved work with the browser closed. Test missed schedules, expired leases, retry limits, duplicate events and restart recovery. `server/model/island-dispatch.test.ts` connects the Office QubitSource to an isolated loopback worker with no browser. It verifies one confirmed delivery, restart recovery, expired leases, retries and uncertain confirmation. The production worker run remains open below.
- [x] C05 Deliver an island morning report with changes, evidence, budget spent vs reserved, unresolved issues and the next decision. Show unknown costs as unknown. `scripts/check-island-hq.mjs` checks the report after reopening HQ, including receipt, failed-check evidence, unknown costs and the next decision. The dispatch and operations tests reconcile reserved and recorded spend.
- [x] C06 Stop a recurring run during a failure. Confirm no new work starts, pending reviews survive and only an explicit resume restarts it. `server/model/island-dispatch.test.ts` pauses during staging, restarts the server, preserves the review and requires explicit resume. A separate failure case exhausts retries without confirming a job.

- [x] **C04 local native path** · The regular Office instance on port 4747 accepted the approved job while the browser was open. The browser process closed before results arrived. The server persisted both proposals and the synthesis, then accepted the reviewer request without a browser. This confirms continued execution after browser close. It does not test scheduling via the default profile.
- [ ] **C04 live evidence** · With separate authorization, record a redacted production receipt for a single approved run after closing the browser. The loopback exercise does not establish production delivery.

### D · Native city experience · apply throughout

- [x] D01 Build panels inside Office with the existing manga-style frames, pixel icons, keyboard navigation, readable focus, small-screen layout and reduced motion. Keep the map behind them. City, HQ and overnight fixtures · keyboard and pointer access, 390 px and desktop layouts, reduced motion and return to the same room.
- [x] D02 Keep chat, tasks, files, decisions and approval requests in Office. No separate Slack workspace or embedded third-party dashboard is required. HQ fixture · scoped worker controls, review records, conversation routing and downloads stay in Office.
- [x] D03 Light a real occupied room, show an approval bubble for a waiting reviewer and animate a courier only during a tracked handoff. Clicking opens the matching record. HQ fixture · occupied and empty door lighting, permission bubble, clickable in-flight record and removal of the courier on receipt.
- [x] D04 Distinguish working, idle, review, blocked and needs-owner with icons and text as well as color. Test filters by company, department and blocked work. HQ fixture · active department filter, blocked-only filter, company switch and waiting-to-decision change.
- [x] D05 Show a time-stamped event trail and opt-in alert sounds. Weather and idle scenes remain visual. They never represent a provider outage or cause billable work. HQ fixture · one simulated chime after opting in and silence after opting out. Overnight pilot · receipt and cost timeline with no weather trigger.

### E · Pilot before expanding · W9–W12

- [x] E01 Store pilot. Use synthetic orders. Introduce a refund promise missing from the policy. QA must reject it and accept the corrected FAQ. Keep publication off. HQ fixture · reject the unsupported 24-hour refund and accept the corrected FAQ without publishing.
- [x] E02 SaaS pilot. Triage synthetic tickets, group duplicates, draft a fix and attach a reproducible test. Require review before deployment. HQ fixture · group A-17 and C-41, download and execute the isolated Node reproduction. Deployment is unavailable in the exercise.
- [x] E03 Research pilot. Import a paper strategy with assumptions, fees and drawdown. Present a risk review. No brokerage credentials or live orders. HQ fixture · import equal-period series with assumptions and a 20 bp fee. Check 9.80% net return and a 25% maximum drawdown.
- [x] E04 Run an isolated overnight maintenance exercise with a fixed budget. Close the tab, restart the worker and reconcile tasks, receipts and the report. Leave existing queues alone. Overnight pilot · simulated 02:00 UTC, no open browser contexts, new worker and store instances, one receipt per company and a 100-cent cap.
- [x] E05 Repeat with a second company and different seats. Check that search, exports, task history, costs and notifications never cross tenants. Overnight pilot · North and South use separate folders, seats, receipts, reports, exports, alerts and charges of 31 and 32 cents.

## The 13 references and what to borrow

Use Office's own panels and Qubit's existing workers. A file reader accepts an export. A search reads a configured service. Neither gives Office the other project's full runtime. The last column is a test for the deeper integration.

| Source | First connection or design input | Next acceptance test |
| --- | --- | --- |
| [StarNet](https://github.com/androoAGI/starnet) | Preview station layouts. Use buildings for capabilities. | Route one authorized handoff between rooms and refuse an unrelated one. |
| [Autonomous Company](https://github.com/maxmiksa/autonomous-company) | Preview consensus notes. Use bounded work cycles. | Resume an interrupted cycle from the last approved decision. |
| [OneManCompany](https://github.com/1mancompany/OneManCompany) | Read project metadata. Use supervisor-led meetings. | Send a rejected plan back through its original reporting chain. |
| [AgruAI](https://github.com/agruai/multiagent-business-automation) | Read timeline exports. Put review requests in Office. | Reopen a decision from the activity feed with the right evidence. |
| [Paperclip](https://github.com/paperclipai/paperclip) | Search a mapped local company board. | Link a board issue to one goal, cap, worker and receipt without duplicating work. |
| [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills) | Export linked Markdown and Canvas files. | Reopen the vault and follow every plan and report link. |
| [Obsidian Releases](https://github.com/obsidianmd/obsidian-releases) | Compatibility reference for the vault. | Test the pair on a recorded desktop version with community plugins disabled. |
| [OpenViking](https://github.com/volcengine/OpenViking) | Search a scoped folder for short memory summaries. | Retrieve deeper context only on demand and show its source. |
| [OpenCognit](https://github.com/OpenCognit/opencognit) | Index decisions in project instructions. | Cite the source line and flag a decision superseded by a newer one. |
| [SleepyToken](https://github.com/erkamyaman/sleepytoken) | Preview usage and overnight reports. | Warn about low quota without overriding company spending caps. |
| [Clipy](https://github.com/clipy-recorder/clipy) | Read recording event references. | Link a QA failure to the right moment without uploading private recordings. |
| [Vibe-Trading](https://github.com/HKUDS/Vibe-Trading) | Preview paper research. | Compare two simulations with the same period, fees and baseline. |
| [OpenMAIC](https://github.com/THU-MAIC/OpenMAIC) | Preview course and project manifests. | Turn a reviewed mistake into a lesson and evaluate a retry. |

**Connection guides** · [Project exports](ISLAND-IMPORT.md) · [Evidence](ISLAND-EVIDENCE.md) · [Usage](ISLAND-USAGE.md) · [Local search](ISLAND-SOURCES.md) · [Vault](ISLAND-MEMORY.md)

## Decision log

| Date | Decision | Revisit when |
| --- | --- | --- |
| 2026-12-17 | Keep one city and one execution system. Use native Office panels and optional data exchange. No installation of the 13 projects. | A capability needs a new, explicitly approved dependency. |
| 2026-12-17 | Begin with owner-directed handoffs. Move delegation to the worker after company permissions, correlation and replay protection are proven. | B01–B09 have live evidence. |
| YYYY-MM-DD | Your change here | What would change your mind? |

## Room-first revision · 17 December

This revision supersedes toolbar entry instructions. Keep people on the left, the room in the centre and decisions on the right. Clicking a person opens the existing Agent panel with their actual terminal, provider, model and approvals. Clicking a room object opens its work in an Office panel. Never display a visitor as a connected worker.

**People** · Click a character or focus it and press Enter. The Agent panel opens over the room without a business login. Its conversation, terminal, model and character controls depend on local access. Before choosing a company, the assistant seat goes to an eligible assistant, then a CEO, then another local worker. Up to two other workers appear beside them. Empty seats stay empty.

**Objects** · The ledger opens setup and the assistant tab. The board opens enabled departments. The guide offers exploration, the roster and the concierge. Back returns to the city.

**Saved assignments** · Choose the company and select its workers. **Save assignments** stores the assistant and department selections together. Clearing a selection and saving removes it. Reopen that company to restore the same local sessions. A missing or replaced session appears as **Worker unavailable** until it returns or you change the selection. The room prioritizes available assigned leads in department order. Backups omit seat identities. Changing the workspace clears the saved roster, and disabling a department removes its assignment.

**Supervisor** · Select another assigned department as the first reviewer, then save assignments. Cycles and links to unassigned departments block saving. Each request records its reviewer list at dispatch. The list follows supervisors, the department lead and the assistant, skipping the author and repeated sessions. Open the next reviewer and record their evidence. A missing reviewer or disagreement escalates to the owner. The owner records the final decision. Reviewer notes are owner-entered records, not signed statements by a worker.

**Delegation** · Saving assignments sends nothing. Under **Request conditions**, add deadlines, cost guidance, allowed data, tests, external actions and a stop rule. These are instructions in the preview. The reservation check uses the maximum cost in USD. It cannot stop a worker from exceeding the estimate. A dependency must be accepted before review. Editing the message or recipient clears the preview. **Pause dispatch** blocks new Island reservations for this company. It leaves already reserved or running jobs alone.

**Goal history** · The company keeps submitted messages, recipients, review routes, timestamps, receipts and owner notes on the Office server. Each goal has an Office thread. Resume the last thread after selecting its company on the same browser. Worker conversations still belong to their original sessions. Save a goal note for later review. Choose **Bring summary to assistant** on an accepted result to populate Memory and prepare a new assistant request. A reservation is written before the worker request. If the browser loses confirmation, check the worker queue before recording a receipt or confirming that nothing was sent. A queued receipt does not establish a successful result. Closing tracking leaves the worker running. Company backups omit the work log. Anyone with access to the shared company area can read that area’s history.

**Evidence** · `scripts/check-island-hq.mjs` uses simulated workers for retries, corrections, pause, goal recovery and lost confirmations. `scripts/check-city-companies.cjs` checks the native room and company restart. `server/model/companies.test.ts` covers concurrent reservations, dependency gates and supervisor cycles. `server/http/http.test.ts` checks private account boundaries. Live execution, isolated worker threads, signed reviewer decisions, tool enforcement and worker-side cancellation remain open.

### Operating the Island

- **Meeting room** opens from the arched door. Back restores the existing venue. Select four distinct sessions and enter each proposal, missing evidence and cost before recording the recommendation. Choose **Prepare invitation** for each participant, then inspect and send the draft. After all four options are recorded, **Ask lead for recommendation** prepares the comparison. Entries are owner notes. No participant is contacted automatically.
- **Department profile** uses a saved seat. Choose a substitute explicitly. Model, role and tool instructions appear in the preview. Check actual permissions in the Agent panel.
- **Morning report** shows recorded spend, reservations, unknown costs, pending decisions and recent evidence. The company limit and department caps use US cents. With a limit set, an unknown cost blocks another reservation until reconciled. Record the actual cost against a receipt once. The existing Agent panel handles worker approvals and stopping an active run. **Check run** records the exact run ID, status and result supplied by the bridge for the receipt’s numeric task ID. **Task controls** exposes the matching worker controls, including stop and unsettled charges. When an ID is absent, use the receipt to investigate. Office never substitutes the latest conversation.
- **Maintenance** queues daily, weekly or acceptance-triggered reviews. Choose a timezone, quiet hours, reviewer, reservation in US cents and one to four open reviews. Preview the next time before saving. The Office server checks every minute and on startup. It coalesces missed time slots and retains distinct accepted events.
- **Authorize next run only** reserves the displayed amount and binds the exact message to a saved local session and a separate reviewer. It can run with the browser closed. Approval applies once. Further occurrences create reviews until explicitly authorized. Worker spending and tool access still depend on the worker’s own controls. Withdrawing approval before confirmation releases the reservation. To disable the schedule, withdraw any pending authorization first.
- **Recovery** retries staging up to three times. A 30-second lease protects each attempt. A lost confirmation pauses dispatch and leaves the pending task for receipt reconciliation. Never resend until the queue is checked. Pause also preserves pending reviews. Only an explicit resume reopens dispatch. Reopen the ledger to load updates made by the server.
- **Library and decisions** saves the Memory text with a source and timestamp. Select a search result to copy a citation. In **Local exercises**, try the synthetic refund error, duplicate tickets or a two-series comparison. Download the standalone SaaS reproduction with **Download test**. For a paper comparison, import a JSON object with exactly `assumptions` (text), `feeBps` (integer), `strategy` and `baseline` (positive price arrays covering the same dates with equal length and starting capital). Fees apply once to each series. Drawdown uses the gross peak and subsequent trough. The examples never contact a broker or publisher.
- **Voice and transcript** uses on-device recognition where available. Hold to dictate, edit the preview and choose **Use transcript**. Local playback uses installed voices. Optional Gradium playback requires `QUBIT_OFFICE_GRADIUM_KEY` on the server and a voice ID. Confirm each transfer of preview text. Do not include private approvals, financial details or identification documents.
- **Project access** uses an absolute JSON file named by `QUBIT_OFFICE_ISLAND_PROJECTS`. Key each record by company UUID. Supply `workspace` equal to the saved workspace, `root` as an absolute directory and `folders` mapping assistant or enabled department IDs to relative directories. Company roots must be disjoint. Only top-level Markdown is searched. A named edit target must already exist inside a separately provisioned linked Git worktree. Pending and queued reservations exclude another writer to that file. Removing a mapping retains files. These checks cover Island reservations and searches. They do not sandbox other tools on the machine.

### Local Strata · 18 December

In **Island → Ledger → Local Strata**, choose a role and enter the text to send. **Generate local draft** shows the exact prompt for approval. Office calls the loaded Strata model on `127.0.0.1:8090`. It sends only the role and request, has no tool access, rejects redirects and has no provider fallback. An unavailable server leaves a failed draft. The local path does not require OpenCode, a Qubit run or billing settlement.

The server saves the request before inference. Closing the browser leaves the server running. Reopen the same company for the result, model and receipt. Record review evidence and approve the draft or request a correction. Only an accepted result can be copied into Memory for export. The role chooser gives one local model separate prompts. Use the existing worker controls for independently assigned Qubit sessions.

**Live local evidence** · `scripts/check-island-strata.ts --meeting` ran against `qwen4-35b-a3b-gsq-rco-iq2_s` with an isolated fictional company. Playwright approved a support draft via the Office API and closed Chromium while it was running. A fresh store reader found the requested ticket and tracking question under receipt `chatcmpl-217a9…`. The test recorded a synthetic review. Four separate requests returned lead, support, shipping and critic proposals under `chatcmpl-4c113…`, `chatcmpl-fb7f8…`, `chatcmpl-7ce7f…` and `chatcmpl-33ab4…`. No proposal was executed. The temporary records were removed. The production Qubit profile still has an unresolved receipt. Its ledger and queue were left untouched.

**Running preview** · On 18 December the built Office server on loopback port 4748 accepted a local Strata draft through the Island ledger. Chromium closed at the queued state. The saved result for fictional ticket HQ-718 requested a tracking number and retained receipt `chatcmpl-82c7c…` for owner review. No Qubit task was created. This separate user service uses its own company directory and disables worker messaging, terminals, World and update checks. The Voice Bridge instance on 4747 was left running.

### Working with projects and checkpoints

- **Factory** shows the company UUID, workspace and effective folders. On the Office server, set `QUBIT_OFFICE_ISLAND_PROJECTS` to an absolute path outside the project. Give the CLI the same environment. For example, run `node_modules/.bin/tsx scripts/island-factory.ts link "$COMPANY_ID" "$WORKSPACE" "$ROOT" assistant=approvals studio=scripts cinema=cuts`. Reopen HQ. Enable the corresponding departments before dispatch. Run `node_modules/.bin/tsx scripts/island-factory.ts unlink "$COMPANY_ID"` to remove access. This leaves the project files in place. Concurrent writers need different linked worktrees and different relative targets.
- **Execution plan** becomes editable after the meeting recommendation. Set the request, worker, acceptance check and cap in cents for each step. Approval saves the plan. **Prepare next step** fills the editor without sending. Acceptance unlocks the following step. A returned task retains the original author for correction.
- **Link issue** attaches a Paperclip reference to a capped request. **Read source** checks the current OpenViking search again before loading the cited content. **Lesson and evidence** on a returned task accepts a local Clipy file. Only the filename and selected timestamp are recorded.
- **Limits** · Low quota is a warning. A company cap still applies. The sensitive-text guard catches common identifiers and requests another decision for recognized purchase, publication and identity actions. It cannot detect every language or encoding. Keep payment and ID details out of prompts and use provider controls for external actions.

### Build order and acceptance checks

These marks cover local behavior. The browser checks use simulated speech and worker sessions. The city check exercises the projected entrance and Back in a populated venue. Island checks cover keyboard focus, a clickable meeting table, reduced motion and day/night lighting. District entrances reuse the existing venue colors. No separate Infinite Radio asset pack was present in the checkout, so the cutaway uses original projected geometry. Individual districts have not all had visual review.

The [Obsidian release registry](https://github.com/obsidianmd/obsidian-releases) is the compatibility reference. With `OBSIDIAN_APPIMAGE` set to the installed Obsidian 1.14.5 AppImage, `node scripts/check-island-obsidian.mjs` opened a temporary vault with zero community plugins active, resolved the two exported heading targets and displayed the Canvas. The result applies to this installation. No paid Gradium request was made.

- [x] Replace the venue action strip with room controls. Preserve Back, keyboard access and camera position. The Island assistant opens their conversation. The ledger opens company setup and the inbox.
- [x] Group active work by building and department on the right. Select a request to return to its agent with evidence, cost, deadline and the original approval controls. Dismissal never approves.
- [x] Use StarNet's push-to-talk pattern. Preview the transcript before sending. Keep one voice per seat, offer local playback and optional server-side Gradium, stop on interruption and never read private approvals aloud automatically.
- [x] Factory manages one project. Register its root locally, then bind buildings to approved subfolders. Example for a channel project — Studio drafts scripts, Theatre reviews cuts, City Hall schedules, Island approves publication. Show the resolved scope before dispatch. Reject parent traversal, escaping symlinks and cross-company access. Coordinate shared edits with one writer per file and separate worktrees. Unlinking retains files.
- [x] Combine OneManCompany meetings, Autonomous Company checkpoints and Paperclip budgets. A lead splits the approved brief into tasks with owners, caps and review criteria. Failed work returns to its author. Resume from the last accepted checkpoint without duplicating external actions.
- [x] Use AgruAI's timeline pattern for the inbox. Show SleepyToken quota warnings separately from actual spend. Link Clipy moments locally. Require fresh owner confirmation for purchases, publication and identity checks. Keep payment and ID details out of conversations.
- [x] Give the library Obsidian Skills exports and OpenViking retrieval with citations. Use the Obsidian Releases registry for compatibility checks, OpenCognit for decision history, OpenMAIC for reviewed lessons and Vibe-Trading for simulation comparisons only.
- [x] Use the supplied Infinite Radio references for an original 2:1 cutaway. Project floors, doors, walls, furniture and hit targets from the same world coordinates. Start with Island terraces, warm window pools, shaded arcades, planted paths and an accessible meeting room. Door selection expands the connected floor and Back restores the camera. Test occlusion, busy doorways, night lighting and reduced motion before extending to each district.

### Commercial experiment

Keep self-hosted local work free. Test paid hosted uptime, backups and team access first. Offer optional department templates and metered voice separately with visible limits. Measure the first reviewed deliverable and repeat use before adding subscriptions. Review third-party redistribution and commercial voice rights before launch.
