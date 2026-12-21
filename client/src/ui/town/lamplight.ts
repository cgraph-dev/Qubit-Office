import { eastLots } from './eastLots';

// Position pools of light in the same local coordinates as the painted doors.
// A long runway or a large garden should not flood the street across from it.
export function entryLight(id: string, [x, y, w, h]: number[]) {
  const plot = eastLots[id];
  if (!plot) return { x, y: y - 8, radius: Math.min(42, w * 0.24) };
  const [width, height] = plot.art;
  const [u, v, span] = plot.door;
  return {
    x: x + w * (u / width - 0.5),
    y: y + h * (v / height - 1) - 5,
    radius: Math.min(42, ((span * w) / width) * 1.65),
  };
}

export { lamp } from '../../art/town/lamp';
