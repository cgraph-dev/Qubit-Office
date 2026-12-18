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
5. Under **Inspect repository**, choose a read-only Git operation. The Office server supplies the tracked status, source filenames or change statistics to the model. Select **Qubit CLI · Strata** to run a native worker in a disposable home with the task-planning tool and local model. Each run records the session ID, metering and a digest of the request, report and answer. Leaving the browser open is optional. Stopping the server interrupts active work.
6. **Share task with Paperclip** copies the selected brief, roles, outputs and receipt IDs into a local project, issue and approval. The link opens the issue. Approving or returning a linked task in Office updates the board. Use **Sync review** to import a board decision. Refocusing the window also checks the first pending review in view. Direct conversation history is excluded.
7. For a supported live agent, **Draft message** prepares the role, instructions and request for inspection. Check the destination and text before sending. Session sends use that worker's own account, tools and permissions. Terminal input queues a prompt where supported. It does not open a shell.

For a fresh checkout run `node scripts/install-city-skills.mjs` in the repository. Local work needs the Strata endpoint on 127.0.0.1 port 8090. The browser workspace key links the profile to local server records. Clearing site data or switching browsers starts a separate workspace. Direct and room threads are separate histories within one workspace, without multi-user access controls.

## Scope of the integrations

| Reference | In the city | Outside this implementation |
| --- | --- | --- |
| OneManCompany | 20 skill documents, hiring, office assignment, role instructions, task review and handoff | Persistent autonomous company management |
| StarNet | 102 skill documents, searchable specialties and shared work | Running external tools, marketplace services and network peers |
| [Paperclip documentation](https://paperclip.ing/docs) | Local project, parent and team goals, assignee, issue, approval, decision and budget display | Importing unrelated board work, paid execution and remote accounts |
| Icon Design | Pixel icons checked for readability at toolbar size | No external icon service |

Local skills are text instructions. The available tools are the explicit inspections above and native task planning. A supported external session can use its own tools after the user sends the prepared prompt. City jobs never fall back to a hosted model. A zero estimate for local CLI calls is recorded from the report. It is not a reconciliation of the default profile's billing ledger.

## Local services

- Office serves the browser on port 4747. Strata must already have a model loaded on port 8090. The native route requires the Qubit CLI on PATH or in ~/.local/bin.
- This machine uses Paperclip 2026.1214.0 with a separate Node 24 runtime. Run `scripts/start-city-paperclip.sh` after reboot to start the board on 127.0.0.1 port 3149. The launcher passes no provider environment and disables scheduled heartbeats. Local board access is trusted for processes on this machine. Each browser workspace gets its own board when first sharing a task.
- The local install is under ~/.local/share/qubit-office-paperclip and ~/.local/share/qubit-office-paperclip-node. The installer rejected Copilot executable permissions. Copilot is unused here. Package lifecycle scripts were skipped and the bundled Linux x64 PostgreSQL library links were initialized separately. Keep the data directory when changing the runtime.
- The board uses local records for assignees. Executable actions run through Office. Board assignment cannot start a second paid worker. Budget fields report the board's values. City inference is restricted to local Strata regardless of board settings.
- Run `scripts/check-city-worker.mjs` with Node, CHROMIUM_PATH and CITY_URL for a live local round trip. It creates a separate browser workspace, inspection and approved test issue. The background exercise in `scripts/check-city-background.mjs` uses port 4747 and a fresh workspace for independent CLI sessions.
