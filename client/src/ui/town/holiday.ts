import type { SeasonalTheme } from '../../world/api';
import type { SeasonalProp } from '../../art/seasonal';
import { insignia } from './signage';
import { prop } from '../../world/render/seasonal';

type C = CanvasRenderingContext2D;

// Paint after the cached masonry, in facade coordinates. Never bake a theme
// into the town or change the walkable area when the preference changes.
export function holiday(c: C, id: string, theme: SeasonalTheme, t: number, w: number, h: number, party = false) {
  if (theme === 'none') return;
  const plaza = id === 'square', home = id === 'homes', hotel = id === 'hotel';
  if (!plaza && !home && !hotel && id !== 'market' && id !== 'cafe' && id !== 'restaurant') return;
  c.save();
  c.imageSmoothingEnabled = false;
  function sprite(kind: SeasonalProp, x: number, y: number, scale: number) {
    const s = prop(kind);
    c.drawImage(s.canvas, x - s.ax * scale, y - s.ay * scale, 40 * scale, 64 * scale);
  }
  function dot(x: number, y: number, color: string, size = 2) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), size, size);
  }
  if (theme === 'christmas') {
    if (plaza) {
      // North-west flower bed. Leave both approaches to the basin open.
      c.translate(-68, -66);
      sprite('tree', 0, 0, 1.4);
      for (const [i, [x, y]] of [[-11,-38],[7,-44],[-3,-55],[13,-22],[-13,-28],[0,-66]].entries()) {
        c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2 + i);
        dot(x - 2, y - 2, '#ffc14c66', 7);
        dot(x, y, '#fffbd7', 3);
      }
      c.globalAlpha = 1;
      sprite('gift', 14, 4 - 2 * Math.max(0, Math.sin(t * 2)), 0.8);
    } else {
      const y = -h * (home ? 1.08 : hotel ? 1.56 : 0.77);
      const span = w * (hotel ? 0.81 : 0.91);
      for (let i = 0; i <= 48; i++) {
        const x = span * (i / 24 - 1);
        const v = y + Math.sin((i % 12) * Math.PI / 12) * 5;
        dot(x - 2, v, i % 2 ? '#245940' : '#348858', Math.ceil(span / 24) + 1);
        if (i % 3 === 0) {
          c.globalAlpha = 0.78 + 0.22 * Math.sin(t * 2 + i);
          dot(x, v + 3, i % 2 ? '#ff6361' : '#ffeb91', 3);
          c.globalAlpha = 1;
        }
      }
      if (hotel) sprite('wreath', 0, -h * 0.8, 1.2);
      else if (home) for (const side of [-1, 1]) sprite('wreath', side * w * 0.65, -h * 0.71, 0.8);
      else sprite('gift', (id === 'market' ? -1 : 1) * w * 0.6, -6, 0.85);
    }
    if (party) for (let i = 0; i < 10; i++) {
      const f = (t + i * 0.3) % 1;
      dot((i - 5) * 5 + Math.sin(t * 4 + i), -h * 0.35 - 18 * Math.sin(Math.PI * f), i % 2 ? '#ffd465' : '#ec5378');
    }
  } else {
    if (plaza) c.translate(66, -68);
    c.save();
    c.translate(plaza ? -28 : -w * 0.94, plaza ? -45 : -h * 1.52);
    c.strokeStyle = '#e7dcffba';
    c.lineWidth = 0.85;
    c.beginPath();
    for (let j = 0; j <= 5; j++) {
      const angle = j * Math.PI / 10;
      c.moveTo(0, 0);
      c.lineTo(22 * Math.cos(angle), 22 * Math.sin(angle));
      if (!j) continue;
      for (const radius of [6, 12, 19]) {
        const previous = angle - Math.PI / 10;
        c.moveTo(radius * Math.cos(previous), radius * Math.sin(previous));
        c.quadraticCurveTo((radius - 3) * Math.cos(angle - Math.PI / 20),
          (radius - 3) * Math.sin(angle - Math.PI / 20), radius * Math.cos(angle), radius * Math.sin(angle));
      }
    }
    c.stroke();
    c.restore();
    sprite('ghost', plaza ? 0 : -w * 0.8, (plaza ? -14 : -h * 1.3) + 3 * Math.sin(t * 2), 1);
    sprite('pumpkin', plaza ? 7 : w * 0.68, -4, 0.9);
    if (home) insignia(c, 'tragedy', 0, -h * 0.9, 10, 1);
    // A haunted book with glowing eyes and a cluster of taper candles.
    if (hotel || plaza) {
      const x = plaza ? -24 : -w * 0.68, y = -6;
      for (let i = 0; i < 3; i++) {
        const u = x + 5 * i, v = y - 10 + i * 2;
        c.fillStyle = '#fff2c9';
        c.fillRect(u, v, 3, y - v);
        dot(u, v - 4 + Math.sin(t * 3 + i), '#ff9b39', 3);
      }
    } else {
      const x = -w * 0.66, y = -11 + Math.sin(t * 2) * 2;
      for (const side of [-1, 1]) {
        dot(x + side * 5 - 5, y - 9, '#542359', 10);
        dot(x + side * 5 - 4, y - 9, '#bd80d6', 8);
        dot(x + side * 4 - 2, y - 7, '#221734', 4);
        dot(x + side * 4 - 1, y - 6, '#fff993');
      }
    }
    sprite('bat', plaza ? -12 : w * 0.72, (plaza ? -42 : -h * 1.6) + Math.sin(t * 4), 0.8);
  }
  c.restore();
}
