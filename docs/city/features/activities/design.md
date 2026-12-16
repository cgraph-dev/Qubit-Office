# Activities

**Design brief** · [Field guide](../../../README.md) · [Walkthroughs](../../GDD.md#milestones)

Follow an idle agent into town. Check that work interrupts the outing and the same session appears only once. Wildlife and passersby do not represent provider activity.

An idle agent can take a break and stay selectable. Ambient residents and animals are local scenery. Only actual agent IDs can open a session. Never issue a model request for play.

## Local routines in the city

Choose **Map** and open a destination. If you land on a court, workroom or other primary scene, choose **Explore**. At the station choose **Offices** first. Select a routine by name. The left and right halves of the stage replay the first and last choices. Use **Offices** to return to work controls. Back to city exits the venue. The tower still opens the original workspace.

The cast uses up to three eligible idle agents and fills empty roles with local visitors. A roster change restarts the action when the participants change. Each normal sequence approaches, performs, returns and rests before cycling. Reduced motion shows the central pose. No session message, account transfer or real-world event results. The staged theft and bank heist use fictional tokens. The cabaret is a clothed fan dance.

Choose **Play timing challenge** at the marina, beach, pool, arcade, cave or dungeon. Hit the green zone three times using the button or canvas. A miss costs one point down to zero. Reduced motion fixes the marker in the hit zone. Selecting an action exits the challenge.

### Catalog

The 72 entries in `client/src/ui/town/repertoire.ts` share 64 action identifiers, 25 environment themes and the Office pose library. Some props and choreography repeat. The scenes use scripted positions. Free navigation, reservable objects, agent-selected social partners and persistent outcomes remain future work.

| Venue ID | Actions |
|---|---|
| alley | Swipe a fictional token · Return a wallet |
| arcade | Chase the high score · Controller duel |
| bank | Play a fictional bank heist · Count coins |
| beach | Surf fishing · Collect shells |
| brokerage | Trade tokens · Compare portfolios |
| cabaret | Watch burlesque · Request an encore |
| cafe | Pull an espresso · Coffee chat |
| castle | Read a spell · Dance with ghosts |
| cave | Tune crystals · Survey the grotto |
| cemetery | Light candles |
| cinema | Movie date · Share popcorn |
| court | Call a huddle |
| depot | Restore a taxi · Wash a car |
| dungeon | Match runes · Discover treasure |
| exchange | Read the ticker · Present trends |
| farm | Pack produce |
| fire | Rehearse a rescue · Wash equipment |
| football | Warm up the squad |
| forest | Campfire team building · Tell campfire stories |
| garden | Grow roses |
| hall | Vote on the plaza · Award medals |
| homes | Bake cookies · Game night |
| hospital | Visit a patient · Check charts |
| hotel | Hand over a key · Carry luggage |
| marina | Fish off the pier · Release a fish |
| market | Sell fruit · Restock shelves |
| park | Have a picnic |
| police | Log lost property · Return a bag |
| pool | Swim relay |
| port | Load the ship · Stamp the manifest |
| prison | Yard exercise · Reading circle |
| restaurant | Cook ramen · Serve dinner |
| school | Teach fractions · Quiz contest |
| square | Busk in the square |
| station | Stamp tickets · Greet travelers |
| studio | Host the news · Record an interview |
| suburb | Host a neighbor · Plant herbs |
| tech | Test the robot · Pair debug |
| theatre | Rehearse an aria · Take a bow |
| zoo | Feed rabbits · Watch butterflies |

## Target choreography

Reuse client/src/world/sim/spots.ts for reservations and the roles in client/src/world/social/gathering.ts where possible. Approach → reserve → face partner → anticipate → contact → react → release. Cancel on status change, removal or interruption. A missing partner gets a solo ending.

- Basketball uses a hand anchor, bounce, pass, catch, jump shot, rim response and rebound. Spectators cheer on contact. Football and volleyball change foot contact, trajectory and goals.
- Café partners order, pour, carry, sit and toast. A baker hands over a loaf. A courier rings, hands off a parcel and cycles away.
- A zookeeper sets down food, steps back and watches a penguin waddle over. Birds take off at the pier. A gardener waters a bed and butterflies gather.
- A ghost peeks out, floats, startles a visitor and retreats. Light a crypt candle, rotate a mirror, open a secret door, lower a bridge and lead a companion home.

## Owner effects

Attach each supplied clip by event, anchor, layer, frame size, timing, loop, blend, scale and reduced-motion fallback. Examples include fountain spray, ball impact, steam, hoof dust, spectral trails, torch embers and portal glow. Keep effects optional and decorative. Missing art must never block a door. Dispose emitters on exit. Verify permission and provenance before distributing files.

**History** · 2026-12-13 · Added the local catalog and timing controls.

2026-12-13 · Added creature, sport and seasonal scenes.
