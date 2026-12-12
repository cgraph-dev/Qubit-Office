import { ghostOffset } from './effects';
export function dragon(c: CanvasRenderingContext2D, x: number, y: number, t: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const flap = Math.sin(6 * t);
  function poly(pts: number[], fill: string) {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = '#352841';
    c.lineWidth = 1.5;
    c.stroke();
  }
  poly([-2, 1, -17, -18 - 8 * flap, -31, -12 - 9 * flap, -23, -10 - 5 * flap, -14, 2], '#79374a');
  poly([22, -3, 10, -4, 4, -1, -6, -2, -22, 4, -39, -1, -30, 6, -6, 9, 10, 7, 18, 2], '#d15347');
  poly([-4, 8, -9, 12, -4, 13, 1, 7, 5, 7, 4, 13, 11, 12, 10, 7], '#fdb855');
  poly(
    [
      9,
      0,
      4,
      -12 - 9 * flap,
      -18,
      -22 - 13 * flap,
      -12,
      -12 - 8 * flap,
      -24,
      -8 - 7 * flap,
      -13,
      -5 - 4 * flap,
      -12,
      1,
      0,
      3,
    ],
    '#e66c43',
  );
  poly([5, 0, -12, -17 - 10 * flap, -6, -8 - 5 * flap, -13, -6 - 4 * flap, -5, -4, 0, 2], '#ffb957');
  poly([10, 1, 10, -9, 6, -16, 16, -11, 23, -12, 25, -7, 31, -5, 30, 1, 21, 3], '#dc5147');
  c.fillStyle = '#ffedab';
  c.fillRect(17, -8, 6, 5);
  c.fillRect(22, 0, 6, 2);
  c.fillStyle = '#30213e';
  c.fillRect(21, -8, 2, 4);
  c.restore();
}
export function sky(c: CanvasRenderingContext2D, t: number) {
  const a = ghostOffset(t);
  dragon(c, Math.round((t * 32 + 815) % 1400) - 60, 66 + a.y, t);
  for (let i = 0; i < 8; i++) {
    const x = ((t * 38 + i * 121) % 1320) - 20,
      y = 800 + Math.sin(i * 15 + t) * 9;
    c.beginPath();
    c.moveTo(x - 7, y + Math.sin(7 * t + i) * 4);
    c.lineTo(x, y + 3);
    c.lineTo(x + 7, y + Math.sin(7 * t + i) * 4);
    c.strokeStyle = '#f9ffff';
    c.lineWidth = 2;
    c.stroke();
  }
  const p = ((t * 94 + 215) % 2400) - 100;
  if (p < 1400) {
    c.save();
    c.translate(Math.round(p), Math.round(177 - p * 0.065));
    c.rotate(-0.07);
    c.beginPath();
    for (const [x, y] of [
      [-36, -1],
      [-32, -11],
      [-28, -11],
      [-24, -4],
      [-7, -4],
      [-18, -26],
      [-11, -26],
      [7, -4],
      [29, -4],
      [36, 0],
      [29, 4],
      [7, 4],
      [-11, 26],
      [-18, 26],
      [-7, 4],
      [-24, 4],
      [-28, 11],
      [-32, 11],
    ])
      c.lineTo(x, y);
    c.closePath();
    c.fillStyle = '#fff9de';
    c.fill();
    c.strokeStyle = '#475478';
    c.stroke();
    c.fillStyle = '#dc6049';
    c.fillRect(-28, -2, 43, 4);
    c.fillStyle = '#316086';
    c.fillRect(24, -3, 4, 6);
    c.restore();
  }
}
