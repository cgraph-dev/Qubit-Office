# Running a business from the city

[Current implementation handbook](QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) · [Evidence and migration status](HANDBOOK-STATUS.md)

[Island HQ plan and editable checklist](ISLAND-HQ-PLAN.md) · Add your ideas there and keep W1–W12 here as the business milestones.

Use this plan for business workflows. The [city gallery](../README.md) uses demo sessions and provides no evidence of live approvals or spending.

A room is where a team works on a goal. The desk points to an existing session. A room name is a label, never a grant of access or an instruction to an agent.

## HQ block boundary

The new HQ floor shows up to six current sessions. Seats here are temporary visual placements. The assigned workrooms, room notes, reports and draft controls still live in the harbor. W1 and W2 apply there. Keep stable room and session IDs when connecting the two. A rendered desk, local interaction or game reward confers no authority to send, spend or start work.

## Who is in the building

The tech office, studio, City Hall and financial buildings open on the Office floor. In all, 23 venues support workrooms. Choose **Offices** at a workplace to see its floor. The floor includes shared facilities, a room for the venue, custom rooms and the projects of current visitors. Selecting a project or a visitor zooms in. Use **Explore** to watch the venue's current activity and **Work desks** for assignments and notes.

The other 25 venues, including the zoo and beach, keep their local activities without desk controls. An idle visit can end as soon as work resumes. The phone portrait signals the handoff to HQ. It does not initiate a work session or book transport. Previously stored notes and reservations remain in browser storage.

A reservation can point to a session working at HQ. That session stays visible in the desk controls but cannot appear in the local cast. A visitor returning to work leaves the cast and the venue stops requesting their project room when its last visitor leaves. The local room view runs only while open. Its animations and dialogue never publish work, tasks or balances.

## City Hall today

Open **Map → Destinations → City Hall → Mission control**. **All sessions** shows visible main sessions. Select **Needs you** for permission requests, questions and waiting sessions. Click a row to inspect that agent in Office. Escape closes the board and leaves City Hall open.

For example, select **Creative · Cinema → Work desks**, choose a regular room and assign a session to a desk. Write a goal in **Work plan**. Return to City Hall and select Creative again to see the plan and the assigned session. The overview reads City Hall plans. Each department reads its own regular room plans. The nine filters are shortcuts to existing buildings. The notes are local to this browser and the assignments describe where to report work. They grant no access and start no jobs.

Reported cost is the sum of available session estimates in the current selection. The fraction beside it counts sessions with an estimate. A dash means no estimate. A session can include tasks from outside the room. Keep invoices, per-task charges and remaining budget separate. Live and simulated amounts never add together. On a mixed connection, use **Simulation** to view demo sessions separately. The seeded local simulator has its own notebooks.

The most urgent session determines the building light. Gold indicates a permission request, red a blocked reply, amber a wait or question, green work or a shell, and blue idle or finished. Unassigned sessions report at HQ. Leisure visits can animate a window without moving the work signal. An unassigned building has no signal. Replay and disconnect clear current session data.

## Business workspaces on this computer

Open **City Hall → Mission control → Businesses** from the live view on the server computer. Choose **Create local account** for plans that only that account can open through City Hall. Keep the password safe. There is no password reset. To work on existing shared records, choose **Open shared area**. Anyone using the local Office server can view and edit that area.

Choose a business or create one. Enter a name, owner and workspace, then select at least one of the nine departments. Each department has its own plan. Save to persist the brief, goal and plans across restarts. Two businesses can use the same workspace name.

- To copy a room note, choose the business and department first. Select a note from that venue, compare it with the plan and review the proposed addition. Apply it to the draft, then save. The original room note stays in this browser.
- If another tab saves first, export your draft before reloading. Compare it with the latest version before reapplying your edits.
- **Export** downloads the current draft as JSON. **Restore a copy** opens a new draft. Saving assigns a new ID and leaves the original intact. The backup excludes live sessions and desk assignments.
- To bring an earlier business into your account, export it from the shared area, close the editor, sign in, restore the file and save. This makes an independent copy. The original remains shared. Export files are plain JSON.
- **Sign out** or close the editor to end access in that tab. Sessions expire after eight hours or a server restart. If a session ends during editing, export your draft before signing back in.
- Access follows the account that saved the record. Changing the business owner label has no effect on access. Server files remain accessible to the machine operator. Accounts separate business records only. Room notes belong to the browser, and other Office features retain their own access rules. Remote access to business records is disabled. Saving never starts tasks or spends money.


## Try it locally

1. Open Map or select **Full map** from HQ street. Choose **Hotel** for Reception, Management or Meetings. Use **Offices** at a workplace such as the station to reach its workrooms. The harbor HQ tower opens the original live workspace. Choose **Work desks** or click a desk inside the room. Select a floor or create a room such as Customer support or SaaS operations. **Back to room** leaves the controls. **Back to city** returns to the map.
2. Use the desk buttons to switch seats. Choose a main session. Assigning the same session elsewhere moves its desk. Choose **Free desk** to remove the assignment. A disconnected session stays unavailable until it returns or you replace it.
3. Write in **Ideas**, **Work plan** or **Reports**. The report lists the current tasks from assigned sessions, including work outside the room. It does not measure sales, revenue or worker receipts.
4. Choose **Draft message** to put the current note in a message for the selected agent. Review the destination and text before sending. The command keeps any existing draft. Provider support determines whether messaging and terminal controls are available. Qubit work requests may enter a worker queue. Use **Open agent** for details or the terminal for the conversation.
5. The local browser stores room names, notes and assignments on this origin. Use the same host and browser to return. Demo data is separate. Tabs in the same browser profile receive saved rooms, desk changes and notes on this origin. They do not share simulated visitors or drafts. If simultaneous edits trigger a save warning, copy unsaved notes before refreshing. Avoid credentials and sensitive customer data. Clearing browser storage removes this local record.

## City integration contract

Use the same venue and room identifiers across overview, street view and Old town. Changing camera, taking a train, entering a venue or leaving a leisure activity must preserve assignments, notes, drafts and selected provider identity. A venue can host several businesses. Reception handles intake, meetings record decisions and operational desks prepare reviewed work. Keep live task outcomes distinguishable from staged animation. Test this in [M8](CHECKLIST.md#m--harbor-city-and-street-scale) before claiming continuity. W3–W12 remain separate from visual progress.

## Business roadmap

W4–W7 apply to the [local Mansion pilot](HANDBOOK-STATUS.md#w4w7--local-mansion-workflow). The Qubit tab reads connected seats. The meeting chair uses dedicated local Strata seats. This checklist does not authorize dispatch from the default profile.

The operator should be able to ask what happened, inspect the evidence, change the plan and stop future work without searching the map. This track has its own acceptance checks alongside the [city checklist](CHECKLIST.md).

- [x] W1 Create local rooms at each type of venue, assign a session to a desk and show unavailable sessions without substituting a different agent.
- [x] W2 Separate ideas, plans and reports. Prepare a message with an explicit review step. Show assigned sessions' live task progress.
- [x] W3 Give each business a durable server ID, named owner, workspace, access policy and editable departments. Migrate local notes with explicit destination and conflict preview. Verify account separation, export and restore.
- [x] W4 Connect stable Qubit worker seats to rooms independently of temporary chat sessions. Show provider, model, supervisor, capabilities and budget. Keep other providers optional.
- [x] W5 Add a meeting thread. Invite named agents, capture attributed replies, decisions, dissent and open questions. Separate discussion from executable tasks. Attach sources and save a meeting summary.
- [x] W6 Convert an approved plan to a task board with owner, reviewer, dependencies, deadline, acceptance test and spend limit. Link the actual Office task ID and receipt. Keep already queued work unchanged.
- [x] W7 Run recurring jobs through the existing worker with the browser closed. Add schedule, time zone, missed-run policy, heartbeat, bounded retries, duplicate prevention and a business-wide pause. Test restart midway and reconciliation after loss of connectivity.
- [x] W8 Add a report inbox with time window, sources, measured outcomes, failed jobs, provider charges, unresolved approvals and next decisions. Distinguish stale data and unavailable data from zero.
- [x] W9 Pilot SaaS operations with synthetic support tickets. Triage, draft responses, reproduce issues locally and report on unresolved items. Require review before customer contact or deployment.
- [x] W10 Pilot a store with a test catalog. Compare inventory and supplier availability, draft listing changes and flag exceptions. Keep purchases, refunds and publication behind explicit permissions.
- [x] W11 Pilot a trading research room using paper execution and recorded data. Audit each decision, simulated exposure and stop condition. Live trading is outside this pilot.
- [ ] W12 Qualify a dedicated business test profile across an overnight window and a restart. Demonstrate no duplicate actions, unrelated queue changes or cross-business data leaks. Record evidence before enabling ongoing operation.

## Example meeting

At the hotel reception, collect recurring customer questions. Upstairs, the operations agent groups them into proposed help articles. The reviewer checks examples against the product and flags unverified claims. The manager approves a draft or sends it back. The next report links the approved text and remaining questions. The first release supports manual handoffs through room notes and the selected agent. Automated handoffs depend on W3–W8.

### Live project floors

Open the workroom in Tech or Hotel. The project floors marked ● follow the same project IDs as the Office sidebar. Tech groups working and shell sessions. Hotel groups waiting, idle and finished sessions. Each floor has three desks, with overflow on additional floors. A manually assigned session keeps its chosen desk and stays out of these automatic groups. Choose a regular room to change assignments.

The desk list uses visible connected main sessions. A replay or disconnect clears live occupancy. Project notebooks can persist locally, but automatic desk assignments are rebuilt from the snapshot. Changing place never starts or transfers work.

### Demo and regular City

See the [W1–W12 audit and connection guide](HANDBOOK-STATUS.md#workstream-review-and-connections) for what runs locally, how to start an approved action and the outstanding overnight check.

In Settings, turn on Demo for synthetic SaaS support, catalog and order scenarios and the Paper replay. Turn Demo off to import your own support tickets and supplier snapshots. Both modes use local workers, separate task histories and explicit review. See [the operating notes](HANDBOOK-STATUS.md#city-modes-and-paper-research) for import fields and overnight evidence.

## One city for several businesses

The owner's December 14 city brief and [the nine department guide](https://docs.google.com/document/u/0/d/16RKSTbYzbiVX_1eUy-33ve3lYiFzMhNhTT8AitgtBCU/mobilebasic) inform this work. All communication lives in Qubit Office. There is no Slack dependency. The W1–W12 checklist above remains the delivery record. The following design breaks it down into smaller steps.

### How a goal moves through the city

1. Select the business at City Hall. Set its owner, customers, offer, brand examples, region, short and long term objectives, spending cap and required approvals. Start with one fictional business and one objective. Activate departments as needed.
2. The owner gives the COO a goal. The COO returns a plan with team leads, deliverables, costs and dates. Only approved leads assign work to their workers. Each participant needs a charter with a mission, inputs, outputs, allowed tools, forbidden actions, reviewer, escalation rule and up to three measurable outcomes.
3. Keep one internal thread per goal, with replies, files, handoffs, dissent, decisions and open questions. Clicking a courier should open the actual transfer. Viewing an event, opening a building or playing an animation cannot submit or approve work.
4. Hospital reviews quality. Police reviews compliance. Dungeon hosts prelaunch review. Quarantine holds failed or looping work. Human review is required before spending, refunds, external messages, publishing, changes to access or production, agent activation, destructive actions or commitments. Bind each decision to the exact business, action, recipient, amount, version and expiry. Invalidate it on edits. Do not retry an uncertain external result without reconciliation.
5. The Library stores approved knowledge with version, source, author and scope. School proposes revisions. The evening report shows outcomes and unresolved decisions. Finance reconciles reported costs and actual charges weekly. Share lessons across businesses only after explicit review.

### Internal panels

| Team | Primary venue | What the panel should show |
| --- | --- | --- |
| Marketing | Neon Alley | Plans, audiences and campaign results |
| Creative | Cinema | Scripts, assets, sources and usage rights |
| UGC | Studio | Creator briefs, consent and deliveries |
| SEO | Central Station | Topics, evidence and content queue |
| Support | Restaurant | Tickets, policy sources, draft replies and escalations |
| Product | Arcade | Customer feedback, priorities and acceptance tests |
| QA | Hospital | Independent checks, evidence and rework requests |
| Model operations | Tech | Model usage, latency, failures, spend and limits |
| Agent builder | School | Proposed charters, allowed tools, trials and activation review |

Use explicit assignments. Never infer a team from an agent's name or from a leisure visit. Keep City Hall as the overview and HQ as the default for unassigned sessions. The owner receives approval requests on the island. Start with COO, finance, compliance, QA, knowledge, research, product, engineering, brand and sales roles. These are templates and carry no permissions by default. Software, media, retail, agency, education, local services, games and paper trading share one geography. Their briefs select different teams.

### Implementation and acceptance order

- W3–W5. Put the overview, department filters, pending decisions and agent drill-down in City Hall. Add durable tenant and seat IDs, membership, internal inbox and meetings. Test two businesses with the same project name and no cross-tenant access. Keep the existing room editor and local notes available during migration.
- W6–W8. Add a goal queue, approval inbox, Library, proposal editor, cost ledger and event history. Walk a synthetic launch through independent QA, rejection, revision, approval and archive. Test duplicate deliveries, stale decisions, malformed outputs, over-budget jobs, offline recovery, pause and restore before a live pilot.
- Show a gold request for a human, red for an explicit block, amber for review, green for work and blue for idle. Provide text equivalents. Only active locations should show work lights after dark. Keep clock and weather controls available. Link weather to measured incidents, stalled queues and outcomes only when those data exist. Unknown cost or activity stays unknown.
- Retain the current roads and venue IDs first. Add mail and meeting rooms, a Library, vault, customer street, tram between station and airport, owner ferry, news desk and construction stages for new projects. Mark actual task transfers on connected routes. Drive workload traffic, building effects, alerts and celebrations from recorded events. Separate local idle animation from the work feed.
- Add area filters, profiles and histories, team pairings, measured quality and cost comparisons, smooth camera transitions, regional ambience and muted alerts. Use opt-in sound and honor reduced motion. Verify the feedback when events stop or a session goes offline.
- W9–W12. Pilot one small department at a time. Review practical savings, error rates, provider costs and approval records before expanding. Simulated customers, earnings and approvals never become live business facts.


### First pilot and responsibility checks

Use a fictional shop with one goal, a draft FAQ for a simulated delivery delay. Keep spending at zero and use sample records only. The first exercise is a manual walkthrough of the planned workflow. No public delivery or account access is needed.

| Starter role | Location | Deliverable and escalation |
| --- | --- | --- |
| COO | City Hall | Proposed tasks, owners and deadlines. Ask the owner about missing scope. |
| Finance lead | Stock exchange | Estimate and cap. Flag an unknown charge before a paid run. |
| Compliance lead | Police | List claims needing approval and remove identifying customer details. Refer policy decisions to the owner. |
| QA lead | Hospital | Verify examples against the sample policy. Send unsupported answers back for revision. |
| Knowledge keeper | Library, initially Homes | Index the approved version, evidence, audience and expiry. Keep private notes in their original business. |
| Market researcher | Crystal Cave | Summarize the sample questions with source references. Mark uncertain conclusions. |
| Product lead | Arcade | Specify covered situations and observable acceptance criteria. Escalate conflicting requirements. |
| Engineering lead | Garage | Prepare an offline preview and reproduction steps. Flag any external dependency. |
| Brand lead | Cinema | Draft clear responses in the approved voice. Flag promises absent from policy. |
| Sales lead | Airport | Check the draft against typical objections. Keep all outbound communication on hold. |

Before activation, complete every charter with business, mission, inputs, outputs, allowed tools, forbidden actions, reviewer, approval triggers, success measures, escalation path and reporting format. Record the brief with the offer, audience, region, competitors, budget, 30 and 90 day targets, brand examples and banned claims. A title alone never activates a worker.

1. Prepare the brief and charters, then select only the roles needed for the draft.
2. Walk a sample ticket from City Hall through the lead, draft and QA panels. Include one unsupported refund promise and require rejection.
3. Correct the draft. Check that the earlier decision cannot authorize the revision. Reconcile estimates against receipts and confirm no outbound action.
4. Save the reviewed example and lessons. Check the evening report and the weekly cost summary before proposing a limited live trial. Record missing panels as open work.

Use the current map for the pilot. Establish department names, zone filters and signal labels before changing roads. Test the Airport–City Hall–Harbor corridor, plaza ring, west and coastal paths and owner crossing before considering any relocation.

## Owner brief coverage

Source in the sibling Qubit checkout is `docs/de facut.txt` at `fc7c477d8`. These references map requirements to existing checks. They do not award extra credit for restating an idea. Use the same records for the city and the internal Office panels. Keep business execution deferred during regional design.

| Brief lines | Work to verify | Existing checks |
| --- | --- | --- |
| 1–24 | City Hall goals, costs and approvals, mail, meeting hall, Library, vault, customer street, airport tram, owner ferry, news desk and construction stages. Open the corresponding record from each location. | F1, F3, F6, E4–E5, W5–W8 |
| 25–51 | Profile history, relationships, events, quality and cost rankings, blocked and department filters. Match gestures, travel, courier and work signals to the same agent or transfer. | C4, D1–D5, R16, W4–W8 |
| 52–90 | Status lights and approval hand first. Test night windows, weather, event effects, camera and optional muted audio with real, idle and missing data. Ambient wildlife and weather previews do not report work. | I2, I5–I7, W6–W8 |
| 91–171 | Separate shared platform roles from departments per business. Check template selection, charter, reporting line, budget, brief and access boundaries. | W3–W5, W9–W11 |
| 172–212 | Walk the ten starter roles through proposal, approval, handoff, review, revision, report and archive. Use the fictional pilot above. | W4–W8 |
| 213–287 | Check the ten zones and street routes below before moving lots. | M4–M8, K01–K23 |
| 288–305 | First week starts with charters and brief, then synthetic goal, approval caps, QA and independent review. Require explicit permission before any real pilot. End with cost review, concurrency limits and archived lessons. | W4–W12 |

### District review in map order

Keep existing entrances and saved IDs first. Use a department overlay independent of the four regional art styles. The following assignments are proposed, pending review.

| Zone | Role and location |
| --- | --- |
| Government and finance | Central City Hall, Exchange, Bank and Hospital for planning, finance and QA |
| Security | Police and Base for reviews, Prison for paused work and Dungeon for independent checks |
| Product | Western Garage, Harbor, Arcade and Iron Borough for development, delivery and prototypes |
| Media | Eastern Studio, Cinema and Neon Alley for media, western Central Station for distribution |
| Customers | Airport for inbound leads, Restaurant and Marina for support and partners |
| Research | Northern cave, castle and cemetery for experiments and archives |
| Data | Farm and Gardens for collection and content pipelines |
| Learning | School and Library for training, Homes for profiles and memory, Suburbs for community |
| Leisure | Park, Woods, Pool, Zoo, Beach and table tennis for idle visits and conversations |
| Owner | Southeast island for goals and approvals. Crossing the bridge never grants approval. |

Review in this order before closing the corresponding parent checks.

1. Assign roles, consolidate the two zoo entrances under one label and distinguish Homes from Suburbs. Check department-first labels, agent names, queue counts and status text at street zoom.
2. Test a zone legend and filter with subtle ground tints. Use gold for government, red for security, blue for product, purple for media, green for data and grey for leisure. Keep status readable independently of color.
3. Trace Airport–City Hall–Harbor, the plaza ring, western dead ends, island connection, southern coastal road and east block widths. Check pedestrian leisure paths independently of vehicle lanes.
4. Only consider relocating Exchange, Prison or Base if the route review demonstrates a problem. Recheck crossings, saved destinations and clearance after any move.
