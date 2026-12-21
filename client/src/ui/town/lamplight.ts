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

// A bounded set of soft sprites shared by lanterns, shelter lights and the runway.
const bulbs = new Map<string, HTMLCanvasElement>();
export function lamp(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  strength: number,
  color: 'amber' | 'ice' | 'rose' | 'mint' = 'amber',
) {
  if (strength <= 0.01) return;
  let bulb = bulbs.get(color);
  if (!bulb) {
    bulb = document.createElement('canvas');
    bulb.width = bulb.height = 64;
    const g = bulb.getContext('2d')!;
    const shade = { amber: '#ffac3a', ice: '#68dbff', rose: '#ff5b83', mint: '#46ffc0' }[color];
    const glow = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, '#fffce7');
    glow.addColorStop(0.17, shade + 'cd');
    glow.addColorStop(0.52, shade + '4a');
    glow.addColorStop(1, shade + '00');
    g.fillStyle = glow;
    g.fillRect(0, 0, 64, 64);
    bulbs.set(color, bulb);
  }
  c.save();
  c.globalAlpha *= Math.min(strength, 1);
  c.globalCompositeOperation = 'screen';
  c.drawImage(bulb, x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}
