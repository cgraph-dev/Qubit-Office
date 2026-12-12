# Activities

**Status:** designed · **Updated:** 2026-12-12 · [GDD](../../GDD.md)

An idle agent can take a break and stay selectable. Ambient residents and animals are local scenery. Only actual agent IDs can open a session. Never issue a model request for play.

## Choreography

Reuse client/src/world/sim/spots.ts for reservations and the roles in client/src/world/social/gathering.ts where possible. Approach → reserve → face partner → anticipate → contact → react → release. Cancel on status change, removal or interruption. A missing partner gets a solo ending.

- Basketball uses a hand anchor, bounce, pass, catch, jump shot, rim response and rebound. Spectators cheer on contact. Football and volleyball change foot contact, trajectory and goals.
- Café partners order, pour, carry, sit and toast. A baker hands over a loaf. A courier rings, hands off a parcel and cycles away.
- A zookeeper sets down food, steps back and watches a penguin waddle over. Birds take off at the pier. A gardener waters a bed and butterflies gather.
- A ghost peeks out, floats, startles a visitor and retreats. Light a crypt candle, rotate a mirror, open a secret door, lower a bridge and lead a companion home.

## Owner effects

Attach each supplied clip by event, anchor, layer, frame size, timing, loop, blend, scale and reduced-motion fallback. Examples include fountain spray, ball impact, steam, hoof dust, spectral trails, torch embers and portal glow. Keep effects optional and decorative. Missing art must never block a door. Dispose emitters on exit. Verify permission and provenance before distributing files.

**History** · 2026-12-12 · Added creature, sport and seasonal scenes.
