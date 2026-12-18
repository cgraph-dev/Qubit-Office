# Qubit City field guide

[Current implementation handbook](city/QUBIT_CITY_ULTIMATE_IMPLEMENTATION_PLAN.md) · [Evidence and migration status](city/HANDBOOK-STATUS.md) · [Remaining-work checklist](city/CITY-REMAINING-WORK.md)

[Home](../README.md) · [Connect Qubit](../QUBIT-INTEGRATION.md) · [Operations manual](manual/en.md) · [Design reviews](city/GDD.md#milestones) · [Island HQ checklist](city/ISLAND-HQ-PLAN.md)

The tower is your workspace. The map shows where agents spend their breaks. The sidebar is the quickest way to get back to a real session, even when its character is across town.

## First trip

Start the [local app](../README.md#open-the-city), then choose a starting point.

| Open | What to look for |
| --- | --- |
| [Office demo](http://127.0.0.1:4747/?mock=1&city=0&sessions=9) | Pick a portrait. Compare the room name with the project in the sidebar. |
| [Map demo](http://127.0.0.1:4747/?mock=1&city=1) | Find the tower near the waterfront. Click its façade to go inside. |
| [Guided tour](http://127.0.0.1:4747/?mock=1&city=demo) | Let the camera move between districts. Drag the map to take over. |
| [Connected workspace](http://127.0.0.1:4747/) | Check the account and project before replying or approving anything. |

![Office overview with shared rooms across the hall from project desks](screenshots/city/office.png)

### From a project to the street

Choose **Map** in the header. The overview, minus, plus and tag icons control framing and labels. Click a building to see its rooms. Use **Back to city** or Escape to leave the room. Selecting the tower returns to the office.

Use the **magnifying glass** beside the map labels for search, tracking and transport. Search for *City Hall* and press Enter to frame the civic district. Use **Follow** to track an available colleague. A working agent can leave the list when their break ends. If a location looks empty, check the project roster before assuming a session closed.

![Theatre, City Hall, hotel and hospital around the central square](screenshots/city/downtown.png)

### From the farm to the ridge

At **Farm**, look between the barn and the lane for the hens. At **Crystal Cave**, zoom out and drag down to see the ridge. Deer graze west of the cabin. Cable cars cross above the cave and birds circle the peaks. The cable cars are scenery. The transport menu lists the routes you can actually take.

| Farm | Northern ridge |
| --- | --- |
| ![Livestock, growing beds, a barn and three hens](screenshots/city/farm.png) | ![The snowfield with deer, cable cars and the cave entrance](screenshots/city/ridge.png) |

### Light, weather and sound

Select **Automatic** under the day/night cycle to use the device clock. If you allow location access, the client requests weather from Open-Meteo using coordinates rounded to one decimal place. The visible app refreshes conditions about every 30 minutes. The snowy ridge has local wind and snow effects even when downtown is clear.

The header clock uses local time. At night, room activity and visits affect lighting. Window scenes reflect the surrounding terrain, time and weather through drawn scenery.

<table><tr><td width="72%"><img src="screenshots/city/neon.png" alt="Cinema and television studio after dark"></td><td><img src="screenshots/city/phone.png" alt="Portrait phone with map controls beside the theatre district"></td></tr></table>

## Light, weather and sound

In **Settings**, choosing **Automatic** under Day/night cycle follows local time and requests local weather. Pick a weather button to override the forecast. **Clear skies** stops the forecast. Set weather back to **Automatic** to resume it.

In **Sounds**, enable Office sounds and raise Volume. **Street music** plays a preview when enabled, then plays on the map and in the park. **Street** controls cars and doors independently. A hidden tab keeps only the request chime.

## What can change a real session?

- Watching an outing, moving the camera or opening a venue is local. Ambient visitors can appear without a connected provider.
- The [Qubit adapter](../QUBIT-INTEGRATION.md) connects actual seats. Check the provider, profile and project in the agent panel. A reply, task or approval can trigger real work.
- The local map works without signing into **World**, a separate online service. See the [privacy guide](world/privacidade.md) and [World configuration](manual/en.md#qubit-office-world) before enabling sharing. Local storage and provider credentials stay subject to the [security policy](../SECURITY.md).

## Reference shelf

| Goal | Read |
| --- | --- |
| Install, update or troubleshoot | [English](manual/en.md) · [Português](manual/pt-BR.md) · [Español](manual/es.md) · [Français](manual/fr.md) |
| Understand the city | [Districts](city/features/districts/design.md) · [Interiors](city/features/interiors/design.md) · [Activities](city/features/activities/design.md) · [Regional styles](city/REGIONS.md) |
| Review progress | [Implementation checklist](city/CHECKLIST.md) · [Open work](city/IMPLEMENTATION.md) · [Street review](city/STREETS.md) · [Eight walkthroughs](city/GDD.md#milestones) · [Business roadmap](city/BUSINESS.md) |
| Contribute | [Developer guide](../CONTRIBUTING.md) · [Server](../server/README.md) · [Claude Code mod](../mod/README.md) · [Art tools](../scripts/assets/README.md) · [World protocol](../shared/world/README.md) |

## Reproduce the gallery

The seven screenshots show the local demo in Chromium with simulated sessions. From the repository root, build and start the app, then run `node scripts/city-gallery.mjs` in another terminal. Set `CHROMIUM_PATH` to an installed Chromium executable if Playwright cannot find its browser. The script opens an isolated session on port 4747 and writes to `docs/screenshots/city/`. No screenshots are used as map textures.
