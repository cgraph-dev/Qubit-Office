import type { StreetLayer } from './frontage';

// Gate-local coordinates, in harbor units. The floor is baked with the ground.
// Keep the two plinths north of the visitor stops so the readers face the stones.
export function ruinCourt(c: CanvasRenderingContext2D, x: number, y: number): StreetLayer {
  c.save();
  c.translate(x, y);
  function oval(u: number, v: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(u, v, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function block(u: number, v: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(u, v, w, h);
  }
  for (const u of [-26, 26]) {
    oval(u, -34, 17, 20, '#47434566');
    oval(u, -36, 16, 19, '#4d5e51');
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      const dx = u + Math.cos(a) * 15, dy = -36 + Math.sin(a) * 17;
      oval(dx, dy, 3, 2.8, '#424155');
      oval(dx, dy - 1, 2.7, 2, '#877a89');
      block(dx - 1, dy - 2, 2, 1, '#c6b6ab');
    }
    for (let j = 0; j < 5; j++) {
      const dx = u + Math.sign(u) * (8 + j % 3), dy = -43 + 4 * j;
      oval(dx, dy, 3, 2, '#20404b');
      oval(dx, dy - 1, 2, 2, '#519273');
      block(dx - 1, dy - 2, 2, 1, '#b8e4a7');
    }
  }
  for (let i = 0; i < 9; i++) {
    for (let j = -4; j <= 4; j++) {
      if (i !== 4 && j !== 0) continue;
      const u = j * 7 - 5, v = -8 * i - 8;
      block(u, v, 10, 8, '#514758');
      for (let row = 0; row < 2; row++) {
        const seam = (i + j + row) % 2 ? 3 : 6;
        block(u, v + row * 4, seam, 3.5, '#a39294');
        block(u + seam + 0.5, v + row * 4, 9.5 - seam, 3.5, '#8e8591');
        block(u, v + row * 4, seam, 0.8, '#d6c6b5');
      }
    }
  }
  for (const u of [-26, 26]) {
    oval(u, -42, 8, 3, '#242038');
    for (const [dy, w] of [[0, 7], [-3, 6], [-6, 4], [-9, 6]]) {
      block(u - w, -45 + dy, 2 * w, 3, '#362c47');
      block(u - w + 1, -45 + dy, 2 * w - 2, 2, '#887a97');
      block(u - w + 1, -45 + dy, w, 1, '#e8b988');
    }
  }
  for (const [radius, color] of [[12, '#383246'], [11, '#9b869e'], [10, '#514760'], [8, '#bb9365'], [7, '#433552']] as const)
    oval(0, -34, radius, radius * 0.77, color);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    block(9 * Math.cos(a) - 0.7, 7 * Math.sin(a) - 35, 1.5, 2, '#ffdc9b');
  }
  c.restore();
  return {
    y: 2 * (y - 40),
    paint(ctx, t) {
      ctx.save();
      ctx.translate(x * 2, y * 2);
      ctx.scale(2, 2);
      for (const u of [-26, 26, 0]) {
        const v = u ? -60 + 1.5 * Math.sin(t * 2 + u) : -34;
        ctx.save();
        ctx.translate(u, v);
        if (!u) ctx.scale(1, 0.73);
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 11);
        glow.addColorStop(0, u < 0 ? '#81fff6aa' : '#dc8fffbb');
        glow.addColorStop(1, '#9b62ff00');
        ctx.fillStyle = glow;
        ctx.fillRect(-11, -11, 22, 22);
        if (!u) ctx.rotate(t * 0.42);
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 5);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fillStyle = u < 0 ? '#3083ad' : '#9346bb';
        ctx.fill();
        ctx.strokeStyle = u < 0 ? '#8bfffc' : '#ffc7ff';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = '#fff6ff';
        ctx.fillRect(-1, -3, 1, 4);
        ctx.restore();
      }
      ctx.restore();
    },
  };
}
