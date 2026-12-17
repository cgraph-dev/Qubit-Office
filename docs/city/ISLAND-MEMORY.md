# Keep an Island HQ project in Obsidian

Save the company, then open **Map → Billionaire Island → Island HQ → Memory**. Export **Markdown** and **Canvas**. Keep the same company, report and interface language selected for both downloads.

The note contains the company name, owner, workspace, revision, current goal, brief and plans for enabled departments. A nonempty report gets its own section. The note records the company ID, revision and department IDs as properties. Plan and report text stays inside literal blocks so a pasted link or snippet remains an example.

Review the note before sharing it or placing it in a synced vault. A report can contain private details. The downloads are snapshots. Editing them in Obsidian leaves the company in Qubit Office unchanged. Use the company JSON backup for restoration.

## Open the board

1. Put the matching `.md` and `.canvas` files at the **root of the same vault**. Keep the original filenames. If the browser added ` (1)`, check for an older copy before removing the suffix. You can also open a new folder containing just the pair as a vault.
2. Open the note and follow **Canvas**. If the board does not open, enable [Canvas](https://obsidian.md/help/plugins/canvas) under **Settings → Core plugins**.
3. Check the center card against the company and revision you selected. Each side card points to one heading in the note. Edit a plan below its heading and reopen the card to see that change. If a card is blank, check the note path and heading, or restore the original pair.

The standalone note works in a text editor. For the visual board, get Obsidian from its [public releases](https://github.com/obsidianmd/obsidian-releases/releases). The [release repository](https://github.com/obsidianmd/obsidian-releases) also catalogs community extensions. This export uses the built-in Canvas feature.

## Optional OpenViking search and import

The OpenViking search in **Memory** is read-only. You can export the files without configuring it. Neither download sends your note to OpenViking.

To index a reviewed copy separately, use an [OpenViking](https://github.com/volcengine/OpenViking) connection you trust. Check the configured account and any model providers that process uploads. The commands below send the Markdown note to that service. The Canvas only stores links and layout, so leave it in the vault.

With the [CLI configured](https://docs.openviking.ai/en/getting-started/05-cli-setup), replace the example filename with the actual note path.

```sh
ov health
ov add-resource ./island-example.md --parent-auto-create 'viking://~/resources/island-hq' --wait
ov find 'What is the current goal?' --uri 'viking://~/resources/island-hq'
```

The [home alias](https://docs.openviking.ai/en/concepts/04-viking-uri) selects the authenticated user's resource area. [Importing under a parent](https://docs.openviking.ai/en/api/02-resources) lets the service assign the new resource a name. Save the returned URI. If several revisions match, open the relevant file with `ov read "<file-uri>"` and check its revision against the local note. A later change in the vault requires a fresh import.

## File formats

The [Obsidian Markdown guide](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-markdown) describes note properties and internal links. The [Canvas guide](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/json-canvas) and [JSON Canvas 1.0 specification](https://jsoncanvas.org/spec/1.0/) describe file cards, heading references and edges.
