import { gateway } from './clips';
import { building, entranceScale } from './architecture';
import { facade } from './facades';

type C = CanvasRenderingContext2D;
export type StreetLayer = {
  x?: number;
  y: number;
  paint: (c: C, time: number, openings: Map<string, number>) => void;
};

// Authored coordinates are half world units. Cache each silhouette separately so
// a roof can hide a passerby and the same passerby can walk in front of the steps.
export function frontage(id: string, cx: number, base: number, w: number, h: number): StreetLayer {
  const sprite = document.createElement('canvas');
  const pad = 10;
  sprite.width = (w + 2 * pad) * 3;
  sprite.height = (h + 2 * pad) * 3;
  const g = sprite.getContext('2d')!;
  g.scale(3, 3);
  g.translate(pad, pad);
  const cavern = id === 'cave' || id === 'dungeon';
  const built = !cavern && id !== 'zoo';
  if (!built) {
    g.scale(w / 122, h / 65);
    facade(g, id, 2);
  } else {
    building(g, id, w / 2, h, w, h);
    // Recessed plinth, top-lit stairs and threshold at the physical path endpoint.
    for (let i = 0; i < 3; i++) {
      const r = Math.min(13, w * 0.13) + i;
      g.fillStyle = '#373248';
      g.fillRect(w / 2 - r, h - 3 + i, 2 * r, 1.4);
      g.fillStyle = i % 2 ? '#cfb99a' : '#f6dfb6';
      g.fillRect(w / 2 - r + 0.5, h - 3 + i, 2 * r - 1, 0.65);
    }
  }
  const x = cx * 2,
    y = base * 2;
  const left = x - w - pad * 2,
    top = y - 2 * (h + pad);
  const width = (sprite.width * 2) / 3,
    height = (sprite.height * 2) / 3;
  const { sx, sy } = entranceScale(w, h);
  const neon = ['cabaret', 'arcade', 'cinema'].includes(id);
  return {
    y,
    paint(c, t, openings) {
      const m = c.getTransform();
      if (
        left * m.a + m.e > c.canvas.width ||
        (left + width) * m.a + m.e < 0 ||
        top * m.d + m.f > c.canvas.height ||
        (top + height) * m.d + m.f < 0
      )
        return;
      c.save();
      c.imageSmoothingEnabled = m.a < 1.5;
      c.drawImage(sprite, left, top, width, height);
      c.translate(x, y);
      const open = openings.get(id) ?? 0;
      if (built && open > 0) {
        const half = w * sx * 0.18 * open,
          high = h * sy * 0.31;
        c.fillStyle = '#241f34';
        c.fillRect(-half, -high - 4, half * 2, high);
        c.fillStyle = '#ffcb75';
        for (const side of [-1, 1]) c.fillRect(side * half - 1, -high - 4, 2, high);
        c.fillStyle = '#ffd28299';
        c.beginPath();
        c.moveTo(-half, -4);
        c.lineTo(half, -4);
        c.lineTo(half * 1.6, 6);
        c.lineTo(-half * 1.6, 6);
        c.fill();
      }
      if (built) {
        // Warm entrance sconces pulse independently of the door animation.
        for (const side of [-1, 1]) {
          const u = side * w * sx * 0.32;
          const v = -h * (0.06 + sy * 0.26);
          const radius = 5 + Math.sin(t * 2 + x + side) * 0.8;
          const light = c.createRadialGradient(u, v, 0, u, v, radius);
          light.addColorStop(0, '#fff5a8b0');
          light.addColorStop(1, '#ffab3d00');
          c.fillStyle = light;
          c.fillRect(u - radius, v - radius, radius * 2, radius * 2);
        }
      }
      if (id === 'police') {
        c.fillStyle = '#22213b';
        const length = Math.cos(t * 9) * w * 0.53;
        c.fillRect(w * 0.07 - length, -h * 1.92, 2 * length, 1.8);
      }
      if (id === 'fire' || id === 'hospital') {
        for (const d of [-1, 1]) {
          c.fillStyle = Math.sin(t * 5) * d > 0 ? '#fff6db' : '#f85243';
          c.fillRect(d * w * 0.65 - 2, -h * 1.63, 4, 2);
        }
      }
      if (neon) {
        for (let j = -4; j <= 4; j++) {
          c.fillStyle = (Math.floor(t * 6) + j + 4) % 4 ? '#ff7b99' : '#fff3a7';
          c.fillRect((j * w) / 5 - 1, -h * 0.49, 2, 2);
        }
      }
      if (id === 'cafe' || id === 'restaurant') {
        for (let i = 0; i < 7; i++) {
          const u = (t * 0.45 + i / 7) % 1;
          c.globalAlpha = (1 - u) * 0.68;
          c.fillStyle = '#fff8ec';
          c.fillRect(Math.sin(7 * u + t) * 4 + u * 9, -h * 1.92 - u * 23, 3 + u * 3, 4);
        }
      }
      if (cavern) {
        gateway(c,t,h);
        for (let j = 0; j < 12; j++) {
          const u = (t * 0.3 + j / 12) % 1;
          c.globalAlpha = Math.sin(Math.PI * u);
          c.fillStyle = id === 'cave' ? '#86f7ff' : '#ffa356';
          c.fillRect(Math.sin(j * 47 + u * 3) * w * 0.28, -u * h * 0.8, 2, 3);
        }
      }
      c.restore();
    },
  };
}
