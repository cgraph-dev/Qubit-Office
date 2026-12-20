# City design audit implementation status

Updated 2026-12-20 after the first renderer pass.

## Applied in code

- The exterior meadow now uses a denser, layered high-resolution material with
  contact shadows, directional blades, clump variation and flower highlights.
- The settled coast tile now has deterministic asphalt grain, wet specular
  flecks and separate primary-road and collector cues.
- The modern road data exports an explicit hierarchy in
  `client/src/ui/town/geography.ts`.
- The map remains on the existing city geometry and preserves its district
  identity, coastline and landmark placement.

## Verified

- `npm run typecheck`
- `npm run build:client`
- Local desktop and close-zoom captures at `/tmp/qubit-city-audit-pass.png` and
  `/tmp/qubit-city-audit-zoom.png`

## Still requiring implementation or editor evidence

The audit package contains planning requirements that cannot be honestly
marked complete from a screenshot or a renderer pass. Road-node connectivity,
turning radii, emergency alternate routes, airport/harbor service separation,
ferry or bridge engineering, utility systems, flood evacuation, and the full
district masterplan still need explicit code or editor changes and dedicated
tests. This status file keeps those items open instead of treating visual
styling as infrastructure completion.
