# Project notes for Billionaire Island

Use a local handoff file to give the island assistant context about work another team has done. Choose one file under 256 KiB and check the preview before including it in a request. Remove secrets and any instructions you don’t trust. The preview masks common tokens but cannot detect every sensitive detail.

## Which files to use

| Source | File to select | What appears in the preview |
| --- | --- | --- |
| StarNet | Save a [station.plan layout request](https://github.com/androoAGI/starnet/blob/9e6b45c9d78dc24815656131853732ffc798b7ee/docs/station-builder.md) or [station.map response](https://github.com/androoAGI/starnet/blob/9e6b45c9d78dc24815656131853732ffc798b7ee/frontend/app/stationbuilder.js) as JSON. | Up to 16 rooms with their style or type. A map can include two connections per room. |
| Autonomous Company | Use [memories/consensus.md](https://github.com/maxmiksa/autonomous-company/blob/0ace207cec069ab1d52e2c2761afcab50fa285f4/memories/consensus.template.md) from the company workspace. | Current Phase, Active Projects, Next Action and Priority Issues. Keep the Current Phase and Next Action headings. |
| OneManCompany | Select [projects/&lt;slug&gt;/project.yaml](https://github.com/1mancompany/OneManCompany/blob/3fde1888941248351e5cfc0b153d9149fda73d81/src/onemancompany/core/project_archive.py). | Project ID, name, status and optional product ID. Use single-line values for these top-level fields. |
| AgruAI | Choose [data/timeline.json](https://github.com/agruai/multiagent-business-automation/blob/121795b031db69a9972075988d027e7cb80a40aa/data/timeline.json) or [backend/data/timeline.json](https://github.com/agruai/multiagent-business-automation/blob/121795b031db69a9972075988d027e7cb80a40aa/backend/data/timeline.json). | Last six entries in file order. Each shows an agent and its action or status. Execution summaries are included when present. |
| Vibe-Trading | Select the Research Lab [walk-forward report.json](https://github.com/HKUDS/Vibe-Trading/blob/1ea32e993de1cfc4b047abce36742a97a8ee5ee1/agent/src/research_lab/studies.py) from a completed study. | Last four validation folds and the separate holdout if present. Each includes the selected candidate, test period, raw total return, and any numeric drawdown and Sharpe values. |
| OpenMAIC | Extract [manifest.json](https://github.com/THU-MAIC/OpenMAIC/blob/466ced53251ce2ec145f4ccc1912600f6c3acb8a/lib/export/classroom-zip-types.ts) from an exported `.maic.zip` classroom, or choose a [PBL project.json](https://github.com/THU-MAIC/OpenMAIC/blob/466ced53251ce2ec145f4ccc1912600f6c3acb8a/examples/pbl/future-self-lite/project.json). | Version 1 classroom name, language, description and up to eight scene types and titles. A training project shows its ID, title and language. |

For a StarNet plan, retain the outer `layout` object and give each room a `name` and `style`. StarNet maps can include the `map` wrapper or just its contents. OneManCompany imports read simple YAML metadata only. Tags, aliases and multiline values are unsupported. AgruAI entries skip raw errors and output previews.

For Vibe-Trading, the figures represent simulated research results in the report’s original units. The preview does not verify results, recommend trades, connect to brokers or execute orders. For OpenMAIC, select the JSON file alone. The preview skips media, stage actions, agent prompts, executable content and project test commands.

## What this does

The local reader builds a plain text summary of up to 1,500 UTF-16 code units. It ignores other fields, including commands, human overrides and team settings. A file can contain misleading content even in the supported fields. Inspect the preview like any other pasted message.

The reader never connects to another service, changes assignments, creates accounts, authorizes work or starts an agent. The summary is a point-in-time reference. To see newer progress, choose the updated file again. The links above pin the upstream formats used to write this reader. The implementation is original TypeScript and requires no upstream installation.
