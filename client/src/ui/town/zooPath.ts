// Half-scale landscape coordinates, shared by the west path and the visitor route.
// The bridge meets the viewing walk at the giraffe enclosure.
export const zooWest = { x: -98, y: 296, w: 96, h: 288 };
export const annexPitch = .85;
export const picnicOffset = 76;
export const bridgeY = 432.5;
export const boardwalkX = -12;
export const zooDeckRise = 52;
export const overlooks = [
  [-57, 360],
  [-56, bridgeY],
  [-57, 504],
  [-56, 576],
] as const;

// Leave the keeper on the public deck, outside both rows of enclosures.
// Objects move only after the keeper has reached the matching hand-off.
export function feedingRail(selected: number, elapsed: number) {
  const travel = 0.7;
  const walk = selected < 0 ? 1 : Math.max(0, Math.min(1, elapsed / travel, (4 - elapsed) / travel));
  const destination = selected < 0 ? 192 : selected % 2 ? 287 : 95;
  const x = Math.round(192 + (destination - 192) * walk);
  const headingRight = destination > 192 !== elapsed > 2;
  return {
    x,
    y: 121,
    walk,
    headingRight,
    progress: walk === 1 && selected >= 0 ? (elapsed - travel) / (4 - 2 * travel) : 0,
  };
}

// The keeper wakes each group as it approaches. Stagger rests between
// groups so a quiet enclosure never freezes the whole annex.
export { animalCycle } from '../../world/render/habitats';
