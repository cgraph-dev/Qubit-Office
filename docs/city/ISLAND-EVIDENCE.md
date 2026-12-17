# Review evidence in Island HQ

Select one UTF-8 text file up to **256 KiB**. The reader builds a plain-text index of at most 1,500 characters. An ellipsis means more entries exist in the source file. The index omits free text, credentials in that text, local paths, URLs, images and audio. The reader never executes instructions, follows links, starts a program or uploads the file.

The source label identifies a supported format. It cannot establish which app created the file or whether its contents are accurate.

## OpenCognit project decisions

Choose the project's **AGENTS.md**. [OpenCognit](https://github.com/OpenCognit/OpenCognit/tree/1b7abcfaadacd703d8fa953c8106e08eb5334cca) uses this shared Markdown file for project instructions. Its [Harness guide](https://opencognit.com/docs/en/harness/) describes how decisions are stored there with dates.

The reader looks under a Markdown heading such as `## Decisions` or `## Entscheidungen`. Use a list item per decision. A line containing a date in `YYYY-MM-DD` form also counts. The index shows the original byte count, number of matching lines, line numbers and valid calendar dates. A dash marks an item without a valid date. Fenced examples are skipped. A document without matching entries is rejected.

For example, if the index shows `L19 · —`, open line 19 in the original file to check whether the decision still applies. Only the line reference and date are included in the index. The reader has no access to the OpenCognit desktop app, task state or session history.

## Clipy recording timeline

Choose the **recording.arec** text file in a local recording folder. The [Clipy walkthrough](https://github.com/clipy-recorder/clipy/blob/db7cee28f9c0f6b5bbc9b91addb76cf6bee46073/docs/arec-walkthrough.md) explains how the file relates to the video and screenshots. The reader supports the [recording example](https://github.com/clipy-recorder/clipy/blob/db7cee28f9c0f6b5bbc9b91addb76cf6bee46073/docs/examples/sample/recording.arec) layout.

* The AREC 1.x header must identify the `recording` profile. The Metadata section must give a duration in milliseconds and a status of Complete, Preparing, Partial or Failed.
* The Key moments section must start with a fenced JSON array. Every item needs an integer `t_ms` from zero through the recording duration. Unknown event labels are omitted.
* The preview shows the reported status, duration, count and seek times. Use the timestamps to review the original recording yourself. A Partial or Failed status can mean evidence is missing.

The linked 30-second sample produces two click entries at `00:00:12.961` and `00:00:20.460`. The reader needs only the AREC file. Video files, screenshots, JSON sidecars and hosted recording links are outside this reader's format.
