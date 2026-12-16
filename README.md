# Qubit City

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md)

**A city for your agents**

Start at a desk. Follow a colleague across town. Return to the same project when a request comes in. Qubit City gives your local agent sessions a shared pixel-art world, from the offices in the tower to the cable cars above Crystal Cave.

![Qubit City · A city for your agents](docs/screenshots/city/overview.png)

## Open the city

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

| Crystal Cave and the ridge | Cinema district at night |
| --- | --- |
| ![Cable cars cross the snowy ridge above a cabin and grazing deer](docs/screenshots/city/ridge.png) | ![Illuminated façades and streets beside the cinema](docs/screenshots/city/neon.png) |

[Open the illustrated field guide](docs/README.md) for the farm, mobile layout, live weather and a route back to HQ.

## Explore further

[Operations manual](docs/manual/en.md) · [Atlas](docs/README.md) · [Qubit](QUBIT-INTEGRATION.md) · [Design](docs/city/GDD.md) · [Changelog](CHANGELOG.md)

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE) · [Provenance](PROVENANCE.md)

Built on the MIT-licensed work of Márcio Junior and contributors.
