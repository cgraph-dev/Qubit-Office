# SleepyToken usage snapshots

Use a status snapshot to see remaining quota or a morning report to review a night's work. If you already have SleepyToken installed, export one of the files below. The reader also accepts an existing nightly `REPORT.md` directly.

```sh
sleepytoken status --json > status.json
sleepytoken report --json > report.json
```

Select the file for the company you want to review. The export describes the SleepyToken installation or night that produced it. It has no Office company ID. The reader does not launch agents, start a night, schedule work, contact a provider or change a budget.

| File | Included metrics |
| --- | --- |
| Status JSON | Installed and enabled counts, pinned ideas and remembered items. Installed, enabled agents show the remaining percentage, weekly percentage and any reset or block times in UTC. A dash means no reading. Zero means no quota left in that window. |
| Report JSON or Markdown | Night date, local start and end times, agents, runs, limits hit and tasks completed, in progress or abandoned. A matching agent table adds runs, minutes and limits hit per agent. |

These are snapshots. A percentage describes an allowance at export time. It cannot establish a token count or cost.

The reader accepts UTF-8 `.json` and `.md` files up to 256 KiB. It returns a fixed source label and at most 1,500 characters of metrics. A final `… +N` counts omitted rows. Only recognized built-in names appear verbatim. Custom agents use a numbered label. Notes, directories, task details, report prose, filenames and extra fields stay out of the summary. Keep the original export private.

If the reader rejects a file, check that it is a supported export, within the size limit, and has valid dates and counter values. A report's agent table must agree with the totals. A terminal transcript, ideas export or event log is unsupported.

## Format references

The reader follows the [SleepyToken status export](https://github.com/erkamyaman/sleepytoken/blob/f4c0dcf3f9e653d78781fb91a091b48e1ff981d5/src/main.rs#L396-L424), [agent status fields and report JSON wrapper](https://github.com/erkamyaman/sleepytoken/blob/f4c0dcf3f9e653d78781fb91a091b48e1ff981d5/src/main.rs#L532-L557), [nightly Markdown header and agent table](https://github.com/erkamyaman/sleepytoken/blob/f4c0dcf3f9e653d78781fb91a091b48e1ff981d5/src/report.rs#L184-L256) and [built-in names](https://github.com/erkamyaman/sleepytoken/blob/f4c0dcf3f9e653d78781fb91a091b48e1ff981d5/src/agents.rs#L43-L245).

Run `npm test -- shared/island-usage.test.ts` to check synthetic examples, invalid files, redaction and length limits.
