import { holiday } from './holiday';
import type { StreetLayer } from './frontage';

type C = CanvasRenderingContext2D;

// Local coordinates are centred on the basin. The arcades open at the
// four compass points, leaving the full perimeter walk outside the beds.
export function plaza(c: C, x: number, y: number, w: number, h: number): StreetLayer {
  const cy = y - h / 2;
  c.save();
  c.translate(x, cy);
  function circle(radius: number, color: string, dy = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, dy, radius, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 13);
  c.clip();
  c.fillStyle = '#95836e';
  c.fillRect(-w / 2, -h / 2, w, h);
  for (let row = -10; row < 10; row++)
    for (let col = -8; col < 8; col++) {
      c.fillStyle = ['#e3cfab', '#ebdab9', '#d9c5a6'][Math.abs(row * 7 + col * 5) % 3];
      c.fillRect(col * 9 + (row % 2) * 4, row * 6, 8.6, 5.6);
    }
  for (const [radius, color] of [
    [37, '#886a5c'],
    [36, '#ffecbd'],
    [35, '#987456'],
    [33, '#f3d9b3'],
  ] as const)
    circle(radius, color);
  for (let i = 0; i < 48; i++) {
    c.rotate(Math.PI / 24);
    c.fillStyle = i % 3 ? '#ac7556' : '#397979';
    c.fillRect(-1.3, 29, 2.6, 3);
  }
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    for (const [pad, col] of [
      [0, '#85664e'],
      [1, '#ffedbe'],
      [3, '#355d49'],
      [4, '#649a48'],
    ] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(13 + pad, 49 - pad);
      c.lineTo(13 + pad, 40 + pad / 2);
      c.quadraticCurveTo(32 + pad, 33 + pad, 40 + pad / 2, 13 + pad);
      c.lineTo(49 - pad, 13 + pad);
      c.arcTo(49 - pad, 49 - pad, 13 + pad, 49 - pad, 8);
      c.fill();
    }
    for (let n = 0; n < 34; n++) {
      const u = 19 + ((n * 17) % 25),
        v = 19 + ((n * 11) % 25);
      if (u + v < 65) continue;
      c.fillStyle = ['#ffbb6e', '#ffebbc', '#f07a87', '#a0c95d'][n % 4];
      c.fillRect(u, v, 1.8, 1.7);
    }
  }
  circle(24, '#70534877', 3);
  circle(23, '#614e52', 1.5);
  circle(23, '#fff2c7');
  circle(21, '#85685a');
  circle(20, '#237595');
  circle(18, '#43b9c9');
  circle(15, '#68d2cc');
  circle(9, '#288ca5', 2);
  circle(7, '#ffdf9a');
  c.restore();
  return {
    x: x * 2,
    y: cy * 2,
    paint(ctx, t, _open, _night, _drill, _visitors, _age, theme = 'none') {
      ctx.save();
      ctx.translate(x * 2, cy * 2);
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        for (let j = 0; j < 12; j++) {
          const f = (t * 0.86 + j / 12 + i * 0.137) % 1;
          const u = Math.cos(a) * f * 36,
            v = Math.sin(a) * f * 36 - 16 * (1 - f) - 18 * Math.sin(f * Math.PI);
          ctx.fillStyle = j % 3 ? '#e1ffff' : '#9ae8ff';
          ctx.fillRect(u, v, 2, 2);
        }
      }
      ctx.fillStyle = '#a57d55';
      ctx.fillRect(-5, -19, 10, 21);
      ctx.fillStyle = '#ffeab0';
      ctx.fillRect(-4, -19, 6, 20);
      ctx.fillRect(-11, -20, 22, 4);
      ctx.fillStyle = '#bffaff';
      for (let i = 0; i < 6; i++) ctx.fillRect(-5 + 2 * i, -25 - 5 * Math.sin(t * 5 + i), 2, 7);
      holiday(ctx, 'square', theme, t, w, h);
      ctx.restore();
    },
  };
}
