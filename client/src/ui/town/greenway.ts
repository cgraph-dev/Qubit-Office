import { bed, seat, turf, tools } from './horticulture';
type C = CanvasRenderingContext2D;

// One continuous promenade between the station and the theatre. Boundaries
// follow the pedestrian path, the metro trench and the adjacent civic road.
export function promenadeGround(c: C) {
  const { box, oval, stroke } = tools(c);
  c.save();
  const shade = c.createRadialGradient(54, 130, 22, 54, 130, 172);
  shade.addColorStop(0, '#1c563acc');
  shade.addColorStop(1, '#23623c00');
  c.fillStyle = shade;
  c.fillRect(0, 0, 245, 310);
  const apron = new Path2D(
    'M50 300V275Q50 235 96 235H136Q152 235 152 215V200L196 160H332L364 132L396 120H468V301H165L152 300Z',
  );
  c.strokeStyle = '#637446';
  c.lineWidth = 6;
  c.stroke(apron);
  c.strokeStyle = '#8c7564';
  c.lineWidth = 3;
  c.stroke(apron);
  c.clip(apron);
  box(45, 115, 425, 192, '#b5a68c');
  for (let y = 116; y < 301; y += 5)
    for (let x = 45 + (y % 2) * 4; x < 470; x += 8) {
      box(x, y, 7.6, 4.7, (x * 7 + y) % 11 < 4 ? '#d1c4a8' : '#d9cdb5');
      box(x, y, 7.6, 0.5, '#fffada88');
    }
  for (const x of [165, 271]) {
    box(x, 257, 76, 15, '#7e7259');
    box(x + 1, 258, 74, 13, '#719c50');
    turf(c, x + 2, 259, 72, 11);
    for (const a of [x + 6, x + 49]) {
      c.save();
      c.translate(a, 268);
      c.scale(0.54, 0.54);
      bed(c, 0, 0, 38, x % 4);
      c.restore();
    }
  }
  // Formal gardens leave an open centre aisle to the eastern tunnel.
  for (const x of [355, 399]) {
    box(x, 154, 26, 85, '#697150');
    box(x + 1, 155, 24, 83, '#638e48');
    turf(c, x + 1, 155, 24, 83);
    for (const y of [181, 207, 234]) {
      c.save();
      c.translate(x + 4, y);
      c.scale(0.5, 0.5);
      bed(c, 0, 0, 36, 2);
      c.restore();
    }
  }
  for (const [radius, color] of [
    [15, '#766655'],
    [14, '#efe0c4'],
    [12, '#665457'],
    [11, '#58d8d1'],
    [9, '#248ab1'],
    [4, '#ffecb6'],
  ] as const)
    oval(382, 252, radius, radius * 0.79, color);
  for (const x of [181, 234, 289, 342]) {
    c.save();
    c.translate(x, 291);
    c.scale(0.55, 0.55);
    seat(c, 0, 0);
    c.restore();
  }
  stroke('M48 297H405', 2, '#766755');
  stroke('M48 296H405', 1, '#fff3d4');
  c.restore();
}

export function parkLife(c: C, t: number) {
  const { box, oval } = tools(c);
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 124 : 50) + Math.sin(i + t) * 8,
      y = 86 + i * 3;
    box(x, y, 6, 1, '#b7fff2');
  }
  for (let i = 0; i < 3; i++) {
    const x = 136 + Math.sin(t * 0.7 + i * 0.49) * 13 - i * 5,
      y = 85 + i * 6 + Math.sin(t * 2 + i);
    const d = Math.cos(t * 0.7 + i * 0.49) > 0 ? 1 : -1;
    oval(x, y + 1, 6, 2, '#256f82');
    oval(x, y - 1, 4, 3, i ? '#ffd972' : '#fff7da');
    oval(x + 3 * d, y - 4, 2.5, 2.5, i ? '#ffe593' : '#345548');
    box(x + 3 * d, y - 5, 1, 1, '#242433');
    box(x + 5 * d - 1, y - 4, 3, 1.5, '#f69248');
  }
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.44 + i * 0.25) % 1,
      x = 314 + Math.sin(7 * p + i) * 7,
      y = 85 - p * 33;
    box(x, y, 4, 2, '#fff1aa');
    box(x + 3, y - 6, 1, 6, '#fff1aa');
    box(x + 3, y - 6, 3, 2, '#fff1aa');
  }
}
