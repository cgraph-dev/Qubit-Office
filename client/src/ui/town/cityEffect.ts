import { gateway, impact } from '../../art/town/clips';
import { pixelClip } from '../../art/town/pixel';

export const lifetime = {
  'cup.steam': 1.4,
  'water.splash': 0.5,
  'ball.rim': 0.5,
  'ghost.appear': 0.48,
  'portal.open': Infinity,
};
export type CityEvent = keyof typeof lifetime;

// Anchors are in scene pixels, before camera scaling. Only the portal persists.
export function cityEffect(
  c: CanvasRenderingContext2D,
  event: CityEvent,
  x: number,
  y: number,
  age: number,
  scale = 1,
  quiet = false,
) {
  if (!Number.isFinite(age) || age < 0 || age >= lifetime[event] || scale <= 0) return;
  if (quiet && event !== 'portal.open') return;
  if (event === 'ball.rim') return impact(c, x, y, age, scale);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (event === 'portal.open') gateway(c, quiet ? 0 : age, scale * 74);
  else if (event === 'ghost.appear') {
    c.globalAlpha *= 0.8 * (1 - age / lifetime[event]);
    pixelClip(c, 'potion', 0, 7, age, scale);
  } else {
    c.scale(scale, scale);
    const p = age / lifetime[event];
    const steam = event === 'cup.steam';
    c.globalAlpha *= steam ? 0.72 * Math.sin(Math.PI * p) : 1 - p * p;
    for (let i = 0; i < (steam ? 3 : 9); i++) {
      const dx = steam ? (i - 1) * 2 + Math.sin(7 * p + i) : (i - 4) * 3 * p;
      const dy = steam ? -p * (9 + i * 2) : -4 * p * (1 - p) * (5 + 3 * (i % 3));
      c.fillStyle = steam ? '#fff5db' : i % 2 ? '#79ecff' : '#f1fdff';
      c.fillRect(Math.round(dx), Math.round(dy) - 2, steam ? 1 : 2, 2);
    }
  }
  c.restore();
}
