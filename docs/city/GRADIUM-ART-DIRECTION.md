# City visual direction

Updated 19 December 2026 after reviewing the saved Gradium reference contact
sheet at `/tmp/gradium-overview.jpg` and the approved City captures in
`/home/trick/Projects/Qubit-City-Review`.

## Direction

Qubit City keeps its readable pixel-art language while borrowing the useful
structure from the reference. Rooms should read as compact workspaces with a
clear focal station, a dark depth frame, a strong material identity and one
controlled light source. Rooms remain walkable and every character stays
visible above the scenery.

## Implemented in the renderer

- Every room receives a deterministic ceiling rail and depth grid.
- Every art pack receives a different focal station. Studio rooms use consoles,
  civic rooms use briefing tables, theatre rooms use stages, coast rooms use
  marina surfaces, grove rooms use planters, crystal rooms use archive nodes,
  transit rooms use route boards and hearth rooms use service counters.
- Focal stations pulse with the room's existing light cycle and use the stable
  room variant seed, so reopening a room preserves its identity.
- Existing furniture, collision, speech bubbles, agents, reduced-motion support
  and lighting remain in their current render order.

## Acceptance target

The visual pass is accepted when each building family has a distinct room
language at native scale, the focal station reads without labels, agents remain
legible, and the frame-budget check stays within its current budget.
