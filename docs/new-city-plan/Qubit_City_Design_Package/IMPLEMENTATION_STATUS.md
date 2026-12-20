# City design audit implementation status

Updated 2026-12-20 after the terrain and infrastructure renderer pass.

## Applied in code

- The exterior meadow now uses a denser, layered high-resolution material with
  contact shadows, directional blades, clump variation and flower highlights.
- The settled coast tile now has deterministic asphalt grain, wet specular
  flecks and separate primary-road and collector cues.
- The modern road data exports an explicit hierarchy in
  `client/src/ui/town/geography.ts`.
- The map remains on the existing city geometry and preserves its district
  identity, coastline and landmark placement.
- The audit's district plan is now a runtime contract in
  `client/src/ui/town/cityInfrastructure.ts` with eight districts, critical
  access alternates, four utility compounds, three flood zones, a ferry
  schedule and seven visible system anchors.
- The settled map now paints a station interchange, a transit spine, civic
  forecourt, airport loop, waterfront promenade, ferry terminal, freight gate,
  coast-guard marker, flood-control berms, retention ponds and utility sites.
- The road hierarchy remains explicit in the renderer and the audit now checks
  28 critical route pairs, 47 crossings, destination presence and system
  coverage.

## Verified

- `npm run typecheck`
- `npm run build:client`
- `npm run city:infrastructure-check` — 40 infrastructure checks
- `npm run city:audit-check` — 28 route pairs, 47 crossings and 7 map systems
- Local desktop and close-zoom captures at `/tmp/qubit-city-audit-pass.png` and
  `/tmp/qubit-city-audit-zoom.png`
- Current infrastructure capture at `/tmp/qubit-city-infrastructure-wide.png`

## Still requiring implementation or editor evidence

## Still requiring live/editor evidence

- Vehicle-specific turning-radius and emergency dispatch runs in the editor.
- Live ferry movement, airport service vehicles and harbor freight simulation.
- Utility failure, flood evacuation and alternate-route behavior under a
  running simulation.
- Owner approval of the latest visual capture at full and close zoom.

The Qubit-native map contract and its visible systems are implemented and
covered by focused checks. These live/editor gates remain open because a
static renderer test cannot prove them.
