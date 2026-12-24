import { groundFinish } from '../../art/town/surfaces';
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
  c.fillStyle=groundFinish(c,'crystal');
  c.fillRect(-7,-66,14,66);
  for(const u of [-7,6]){
    block(u,-66,1,66,'#604563');
    for(let i=0;i<8;i++)block(u,-62+i*8,1,3,'#f3c07d');
  }
  // Let the exposed rock taper off into heather beside the shrine walk.
  for (const sign of [-1, 1]) {
    const moss = c.createRadialGradient(25 * sign, -57, 6, 25 * sign, -57, 32);
    moss.addColorStop(0, '#463850ac');
    moss.addColorStop(1, '#5d476500');
    c.fillStyle = moss;
    c.fillRect(sign > 0 ? 6 : -44, -80, 38, 58);
    for (let i = 0; i < 29; i++) {
      const u = sign * (10 + ((i * 13 + sign) % 31));
      const v = -71 + ((i * 23 + sign) % 14);
      const size = 1 + ((i * 7) % 4) * (v < -65 ? 1 : 0.6);
      oval(u, v, size, size * 0.55, '#41374b');
      oval(u, v - 1, size * 0.85, size * 0.54, '#836988');
      block(u - 1, v - size * 0.55 - 1, size, 0.7, '#c994ac');
    }
    for (let i = 0; i < 24; i++) {
      const u = sign * (10 + (i * 7) % 32);
      const v = (i % 2 ? -15 : -61) + (i * 5 + sign) % 10;
      oval(u, v, 2.5, 1.5, '#35564b');
      for (let j = -1; j <= 1; j++) {
        const h = 2 + (i + j + 4) % 3;
        block(u + j, v - h, 1, h, j ? '#729056' : '#9da85b');
        if (i % 3) block(u + j, v - h, 1, 1.5, j ? '#a979b3' : '#ffbaea');
      }
    }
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
        if (u) {
          for (let i = 0; i < 6; i++) {
            const f = (t / 2.8 + i / 6) % 1;
            const dx = Math.sin(f * 9 + i + u) * 7;
            ctx.fillStyle = u < 0 ? '#b9fff8' : '#f7beff';
            ctx.fillRect(dx, 6 - 17 * f, 1, 1.8 * Math.sin(f * Math.PI));
          }
        } else ctx.scale(1, 0.73);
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
