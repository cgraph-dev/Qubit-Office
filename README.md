<p align="center">
  <img src="client/public/assets/brand/city-q.svg" width="82" height="82" alt="Qubit City">
</p>
<h1 align="center">Qubit City</h1>

<p align="center">
  <a href="https://github.com/cgraph-dev/Qubit-Office/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/cgraph-dev/Qubit-Office/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/Node.js-22.12%2B-15655b?logo=nodedotjs&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-22213f?logo=typescript">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/MIT-ffbd58?label=license&amp;labelColor=352246"></a>
</p>

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md)

**Your project has a floor in the tower. Your agents have a city to explore.**

Follow a session from its first terminal command to a table tennis match outside HQ. When the next request arrives, the agent can leave the match and get back to work. Its partner can stay.

[Start locally](#open-the-city) · [Connect an agent](#connect-your-workspace) · [Explore the map](#a-walk-after-hours) · [See the latest changes](CHANGELOG.md)

![A simulated lunch break by the fountain, with moving traffic and a table tennis rally](docs/screenshots/city/live.gif)

*Downtown in demo mode. [View the full map as a still image](docs/screenshots/city/overview.png).*

## Open the city

[Download Qubit City desktop](https://github.com/cgraph-dev/Qubit-Office/releases/latest) for Windows x64 (installer), Linux x64 (AppImage) or Apple silicon (DMG). The packages include Node. Stop any existing server on port 4747 before opening the app. These builds are unsigned and macOS is not notarized. Your OS may block installation. The source installation below remains available.

The Windows installer and Linux AppImage check GitHub for newer desktop releases at startup and every six hours. Updates download in the background and install on quit. Keep the AppImage in a writable location. On macOS, download the newer DMG manually. Back up your data before upgrading.

### Run from source

Install Git, Node.js 22.12 or newer and npm. You can explore with no provider account.

```sh
git clone https://github.com/cgraph-dev/Qubit-Office.git
cd Qubit-Office
npm ci
npm run build
npm start
```

Open the [city demo](http://127.0.0.1:4747/?mock=1&city=demo) or the [live workspace](http://127.0.0.1:4747/). The images here use simulated sessions.

Choose **Map**, drag across the streets and click a building. The camera buttons control overview, zoom and labels. Under **Settings**, choose weather and street music. The magnifying glass beside Labels lets you find a place or follow an idle colleague.

![Qubit City · Map](docs/screenshots/city/downtown.png)

## Updating the city

The following instructions apply to source installations.

**Settings → About** checks [published releases](https://github.com/cgraph-dev/Qubit-Office/releases) every six hours by default. You can also check manually. A push to main alone does not trigger a release notice. Installation stays under your control.

For a Git installation on main, stop the server with Ctrl+C. From the project folder run each line separately, stopping if a command fails.

```sh
git pull --ff-only
npm ci
npm run build
npm start
```

This tracks the newest main commit, which can include changes since the last release. To stay on a specific version, fetch tags with `git fetch --tags` and use `git switch --detach TAG` with the published tag in place of the pull command. Use `git switch main` to return to the rolling version. Keep local edits safe and back up your data directory (normally `~/.qubit-office`) before upgrading.

For ZIP installs, extract the new source into a fresh folder and run the three npm commands there. For the Linux user service, replace `npm start` with `systemctl --user restart qubit-office`. Docker users can follow the [manual](docs/manual/en.md).

The browser client and local Node server use the same commands on Windows, Linux and macOS. Check the [CI matrix](https://github.com/cgraph-dev/Qubit-Office/actions/workflows/ci.yml) for recent results. The systemd installer is Linux-specific. Optional terminals, account integrations and desktop notifications depend on the host.

## Three stops on your first visit

| Stop | What to watch for |
| --- | --- |
| **HQ** | Choose a project in the sidebar. Its room shows who is working and who needs a reply. |
| **Park** | Watch a visitor walk into the pavilion during a piano set. When the song ends, follow the path to the benches. |
| **Crystal Cave** | Look up for the dragon and cable cars. Watch for deer grazing below the ridge. |

### Why does someone choose the café?

An idle agent weighs the time of day, recent stops, travel distance and rain. A meal makes a second food stop less likely. After a shared outing, two agents can remember each other and meet again. The simulation makes those choices locally. It sends no prompt to the provider.

<details>
<summary>What stays on this device?</summary>

The browser keeps up to six recent places and twelve friendship records per person, along with simulated needs. Demo and live routines use separate storage keys. The routine history uses hashed identifiers and excludes names, messages and task details. Clearing site data also clears these memories.

</details>

## Inside HQ

The sidebar groups sessions by project. Pick a person to inspect activity or a request for approval. Available replies and terminal controls depend on the connected provider. The activity feed is the place to check what actually ran.

![Qubit City · Inside HQ](docs/screenshots/city/office.png)

## Connect your workspace

| If you use | Start here |
| --- | --- |
| Qubit | Run both apps as the same local user in Node mode. Check [profile discovery and manual pairing](QUBIT-INTEGRATION.md#connect-a-local-qubit-profile). |
| Claude Code or Codex | Start a local session and look for the corresponding source in the header. See the [provider guide](docs/manual/en.md#installation) for optional hooks. |
| OpenCode, Grok Build or another integration | Check [supported sources](docs/manual/en.md#how-to-use) before enabling write access. |

**Map** opens your local city. The optional online **World** has its own account and privacy settings. Set `QUBIT_OFFICE_WORLD=0` before starting to disable World. A visitor, an animation or a completed demo task grants no permission to run tools.

## A walk after hours

Turn on **Street music** with sound enabled, choose Christmas and move away from the park. The city plays *Lanterns on the Quay*, an original 32-bar bell melody. Walk back to the park to hear the piano instead.

| Crystal Cave and the ridge | Cinema district at night |
| --- | --- |
| ![Cable cars cross the snowy ridge above a cabin and grazing deer](docs/screenshots/city/ridge.png) | ![Illuminated façades and streets beside the cinema](docs/screenshots/city/neon.png) |

[Open the illustrated field guide](docs/README.md) for the farm, mobile layout, live weather and a route back to HQ.

## Explore further

[Operations manual](docs/manual/en.md) · [Atlas](docs/README.md) · [Qubit](QUBIT-INTEGRATION.md) · [Design](docs/city/GDD.md) · [Changelog](CHANGELOG.md)

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE) · [Provenance](PROVENANCE.md)

Built on the MIT-licensed work of Márcio Junior and contributors.
