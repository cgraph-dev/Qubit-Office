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
4. For a supported live agent, **Draft message** prepares the role, instructions and request for inspection. Check the destination and text before sending. Session sends use that worker's own account, tools and permissions. Terminal input queues a prompt where supported. It does not open a shell.

For a fresh checkout run `node scripts/install-city-skills.mjs` in the repository. Local work needs the Strata endpoint on 127.0.0.1 port 8090. The browser workspace key links the profile to local server records. Clearing site data or switching browsers starts a separate workspace. Direct and room threads are separate histories within one workspace, without multi-user access controls.

## Scope of the integrations

| Reference | In the city | Outside this implementation |
| --- | --- | --- |
| OneManCompany | 20 skill documents, hiring, office assignment, role instructions, task review and handoff | Separate employee processes, automatic staffing and full company automation |
| StarNet | 102 skill documents, searchable specialties and shared work | Running external tools, marketplace services and network peers |
| [Paperclip documentation](https://paperclip.ing/docs) | Assignment, inbox, review decisions and local receipts | Synchronized projects, goal hierarchy, budget enforcement and remote approvals |
| Icon Design | Pixel icons checked for readability at toolbar size | No external icon service |

The local model reads instructions for each assigned role. A skill that needs a repository, website or other tool can produce instructions or a draft here. Performing the action requires a connected worker with that access. No automatic fallback sends local prompts to paid providers.
