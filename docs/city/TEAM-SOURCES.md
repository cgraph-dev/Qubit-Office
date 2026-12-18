# City team references

The city uses original role and workflow code. Local skill reference files are read as plain text, never executed or bundled as plugins. Individual skill notices and license terms apply.

| Repository | Revision | Source | License |
| --- | --- | --- | --- |
| [OneManCompany](https://github.com/1mancompany/OneManCompany) | 3fde1888941248351e5cfc0b153d9149fda73d81 | company/human_resource/employees/*/skills, src/onemancompany/default_skills and talent_market SKILL.md files | Apache-2.0 |
| [StarNet](https://github.com/androoAGI/starnet) | 9e6b45c9d78dc24815656131853732ffc798b7ee | website/skills/*/*/SKILL.md and skills-catalog/skills/*/SKILL.md | MIT, per-skill licenses apply |
| [Icon Design](https://github.com/Jaksenc/icon-design) | da41f91f2d72e467571eb4332a8c0d113279b795 | skills/icon-design interface guidance and SVG audit | MIT |

The install script pins each skill to the recorded revision and Git blob ID. The original files stay outside version control. No external skill scripts, command hooks, services or provider settings are installed.

## Working in the city

1. Open [Qubit City](http://127.0.0.1:4747/?city=1&lang=en). Use Buildings on the right to travel. The left roster follows the room. Map restores the city roster.
2. Open People, search by name or specialty and choose a person. Under **Role and hiring**, choose one to four skills and an office. **Hire and assign** moves the person there. Choose Visitor and save to release the assignment.
3. Write to one person or start a room conversation and add collaborators. Send with Strata for local text work. Review the result, ask for another attempt or hand it off. Only the same channel supplies recent context.
4. For automatic staffing, open **People → Find a specialist**, pick the office and specialty and press **Auto hire**. The first choice is someone already working there. Next is an available specialist, then a visitor with a free skill slot. Other offices and live sessions keep their assignments.
5. Under **Inspect repository**, choose a read-only Git operation. The Office server supplies the tracked status, source filenames or change statistics to the model. Under **Local worker**, select **Qubit CLI · Strata** to run a native worker in a disposable home with the task-planning tool and local model. Each run records the session ID, metering and a digest of the request, report and answer. Leaving the browser open is optional. Stopping the server interrupts active work.
6. **Share task with Paperclip** copies the selected brief, roles, outputs and receipt IDs into a local project, issue and approval. The link opens the issue. Approving or returning a linked task in Office updates the board. Use **Sync review** to import a board decision. Refocusing the window also checks the first pending review in view. Direct conversation history is excluded.
7. For a supported live agent, **Draft message** prepares the role, instructions and request for inspection. Check the destination and text before sending. Session sends use that worker's own account, tools and permissions. Terminal input queues a prompt where supported. It does not open a shell.

For a fresh checkout run `node scripts/install-city-skills.mjs` in the repository. Local work needs the Strata endpoint on 127.0.0.1 port 8090. The browser workspace key links the profile to local server records. A fresh browser starts with a separate workspace. Clearing site data removes its access key. Keep the original browser profile available.

## Scope of the integrations

| Reference | In the city | Outside this implementation |
| --- | --- | --- |
| OneManCompany | 20 skill documents, hiring, office assignment, role instructions, task review and handoff | Unsupervised repeated work after a failed run or a pending review |
| StarNet | 102 skill documents, searchable specialties and shared work | Running external tools, marketplace services and network peers |
| [Paperclip documentation](https://paperclip.ing/docs) | Local project, parent and team goals, assignee, issue, approval, decision and budget display | Unassigned work outside the linked workspace, paid execution and remote accounts |
| Icon Design | Pixel icons checked for readability at toolbar size | No external icon service |

Local skills pair instructions with local output contracts, evidence collection and task planning. External provider integrations require an actual connected tool and any associated credentials. A supported external session can use its own tools after the user sends the prepared prompt. City jobs never fall back to a hosted model. A zero estimate for local CLI calls is recorded from the report. It is not a reconciliation of the default profile's billing ledger.

## Goals and local files

**Tasks → New goal** runs a local assignment without requiring a company, a hosted model or a preselected worker. Choose the room and enter the outcome. Strata selects up to four skills from the pinned catalog. If the returned plan cannot be validated, Office routes only the original request to a matching specialist. The room roster shows the hires. A separate local inference checks each step and can request one revision. Only passing results move forward. The final result waits for your decision. The reviewer is another call to the same model, so it can miss errors.

Use **Stop goal** to prevent subsequent steps and discard the current in-flight answer. **Try again** on an interrupted goal uses the saved plan and skips completed steps. The server persists each checked deliverable. The planner, the specialist and the reviewer leave separate receipts. Inspect the work plan and the Local review section to see the individual steps.

Every catalog entry has a local file format. Download the file beside its result. Formats include unsent email, tables, flashcards, HTML pages and slides, subtitles, checklists, notes, reports and source lists. Include a UTC timestamp such as `2027-01-03T11:00Z` to get an importable 30-minute calendar event with a ten-minute alert. Without a usable date or structured table, Office preserves the text as Markdown. An HTML file stays local. A subtitle file does not render a video. Imported text is untrusted, so review it before use.

Computed evidence includes totals and duplicate counts for simple unquoted CSVs, links in supplied text, and basic HTML counts. In City Link use **Add page audit to draft** to capture page structure, image, heading, language, label and link counts on a selected page. It omits form values. These counts are an initial inspection, not a full accessibility audit.

## Shared rooms and automatic work

- **Buildings → Shared team** creates a single-use invitation valid for ten minutes. Enter it in another local browser on the same host. Room jobs, people and assignments are shared. Each invited browser receives a separate private history. **Return to my team** switches back to the original workspace. Leaving removes the joined device key from this profile. A new invitation creates a new private history.
- **Tasks → Automatic work** accepts a standing brief, office, skill and interval from five minutes to one week. Start runs it immediately. Each office can have its own routine. The scheduler processes due offices in order and runs one job per workspace at a time. Each routine recruits an available specialist and a second contributor when available. They submit separate proposals and the lead combines them. The next cycle in that office waits for a decision. Other offices can proceed. A failed run pauses the routine. Pause stops future work without terminating a job in progress.
- **Sync all room tasks to Paperclip** shares existing and future room jobs with the local board. Direct messages require separate, explicit sharing. **Run assigned Paperclip tasks with Strata** opts into incoming work. Assign a to-do issue to a linked staff member. Office checks every 30 seconds, runs the brief with the local CLI and posts the result to that issue for review. The stored issue ID prevents duplicate pickup. Enable **Plan and run unassigned Paperclip tasks** to discover unassigned to-do issues on the linked board, staff them at City Hall and return results to their original issue. Stopping sync disables both intake options.
- **Inbox → Local tools** accepts a small text attachment within the 6,000-character brief limit. Copy the message, open a VS Code draft, use the browser share sheet when available or open a separate Linux terminal. Desktop launch is a local action. The browser supplies no terminal arguments. Use **Download result** to keep the answer and receipt as text.
- The interactive terminal inside Office needs `QUBIT_OFFICE_PTY=1`, node-pty and a compatible Claude Code installation. The regular local service has this enabled for its current session. A native terminal uses its own account. Local Strata is the free city execution path.
- Room checkpoints store walkable tiles and camera state in the browser, plus the start time of each activity. A reloaded room uses the current roster. Live animations and in-flight walks are reconstructed. Switching browsers does not copy the viewport.
- Only share invitations with trusted people. The local browser has access to other Office features on this computer. Invitation separation applies to conversation data and does not provide an operating-system security boundary.

## Codex, browsers and VS Code

**Local worker** offers direct Strata, Qubit CLI and Codex CLI. All three send inference to the loaded Strata model on this machine. Local Codex uses a fresh temporary profile, read-only sandbox and local Responses API on port 8090. A single-use loopback endpoint bounds generation to 1,536 tokens and forwards no credentials or tools. Office records the returned answer and usage. Review factual statements against the supplied evidence before accepting them. Follow-up prompts receive recent conversation context. **Send to session** remains a separate action for an existing agent and uses that session's own permissions and billing.

**Inbox → Local tools → Open connected browser** starts a separate Chromium profile with Qubit City Link. Open the inbox in that profile and select a conversation. On another tab select text or focus an editable field, then open Qubit City Link from Extensions. Choose the destination and either add the selection to the draft or insert the draft into the page. The extension requires a visible city inbox on port 4747. It never submits forms. If the browser already has a profile in use, the local folder `browser/city-link` can also be loaded as an unpacked extension in a compatible Chromium browser. Protected pages, password inputs and some custom editors reject insertion. For other applications drag the message from **Local tools** or use Copy.

**VS Code** has a local extension, `qubit-office-local.city-inbox`. Use a one-use invitation from **Buildings → Shared team** in **Qubit City: Join Shared Team**. Select code or text and run **Qubit City: Send to Agent** from the context menu. Pick the person, the private editor conversation or office room, and a local model route. Only the selection and entered request are sent after confirmation. **Qubit City: Open Inbox** shows results in a plain text editor. **Qubit City: Disconnect Team** removes the device key. The key is saved by VS Code SecretStorage. A private editor conversation is separate from the owner's browser conversation.

Rebuild the editor package with `python3 scripts/package-city-editor.py` and install with `code --install-extension dist/city-inbox.vsix`. The connected browser uses the Linux Chromium installation under ~/.cache/ms-playwright. Browser and editor handoffs do not grant third-party service credentials.

## Local services

- Office serves the browser on port 4747. Strata must already have a model loaded on port 8090. The native route requires the Qubit CLI on PATH or in ~/.local/bin.
- This machine uses Paperclip 2026.1214.0 with a separate Node 24 runtime. Run `scripts/start-city-paperclip.sh` after reboot to start the board on 127.0.0.1 port 3149. The launcher passes no provider environment and disables scheduled heartbeats. Local board access is trusted for processes on this machine. Each browser workspace gets its own board when first sharing a task.
- The local install is under ~/.local/share/qubit-office-paperclip and ~/.local/share/qubit-office-paperclip-node. The installer rejected Copilot executable permissions. Copilot is unused here. Package lifecycle scripts were skipped and the bundled Linux x64 PostgreSQL library links were initialized separately. Keep the data directory when changing the runtime.
- The board uses local records for assignees. Executable actions run through Office. Board assignment cannot start a second paid worker. Budget fields report the board's values. City inference is restricted to local Strata regardless of board settings.
- Run `scripts/check-city-worker.mjs` with Node, CHROMIUM_PATH and CITY_URL for a live local round trip. It creates a separate browser workspace, inspection and approved test issue. The background exercise in `scripts/check-city-background.mjs` uses port 4747 and a fresh workspace for independent CLI sessions.
