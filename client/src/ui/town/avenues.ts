import { crossings, roads } from './streets';

// Keep kerbs, centre markings and traffic on the same centre lines.
const circuits = [
  'M 95 328 H 885 Q 972 328 972 409 V 544 Q 972 608 908 608 H 550 C 484 608 488 620 422 620 H 130 Q 29 620 29 555 V 434 Q 29 328 95 328 Z',
  'M 1040 328 H 1288 C 1360 328 1340 317 1424 317 H 1828 Q 1895 317 1895 388 V 550 Q 1895 608 1837 608 H 1720 C 1600 608 1620 592 1500 592 H 1040 Q 972 592 972 525 V 396 Q 972 328 1040 328 Z',
  'M 356 328 H 420 Q 484 328 484 395 V 534 Q 484 620 420 620 H 365 Q 306 620 306 548 V 390 Q 306 328 356 328 Z',
  'M 1360 328 L 1550 317 Q 1611 317 1611 385 L 1611 510 Q 1611 600 1540 594 L 1370 592 Q 1278 592 1278 510 L 1278 410 Q 1278 328 1360 328 Z',
];
const links = [
  'M0 328H130 M885 328H1050 M1810 317H1920',
  'M0 620H140 M900 608Q972 608 1040 592 M1820 608H1920',
  'M972 192V748',
  'M1278 168V748',
  'M1611 172V748',
  'M 484 192 V374',
  'M 306 551 V721',
];
function samples(d: string) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  return Array.from({ length: Math.floor(length) }, (_, i) => {
    const p = path.getPointAtLength(i),
      q = path.getPointAtLength((i + 2) % length);
    const angle = Math.atan2(q.y - p.y, q.x - p.x);
    return { x: p.x, y: p.y, angle };
  });
}
let routes: ReturnType<typeof samples>[] | undefined;
export function drive(i: number, j: number, time: number) {
  routes ??= circuits.map(samples);
  const line = routes[i],
    reverse = j % 2 === 0;
  const d = Math.floor((j / [14, 14, 4, 6][i]) * line.length + time * (reverse ? 44 : 49)) % line.length;
  const p = line[reverse ? line.length - 1 - d : d];
  const angle = reverse ? p.angle + Math.PI : p.angle;
  return { x: Math.round(p.x - 9 * Math.sin(angle)), y: Math.round(p.y + 9 * Math.cos(angle)), angle };
}
export function avenues(c: CanvasRenderingContext2D) {
  c.save();
  const all = new Path2D([...circuits, ...links].join(' '));
  c.lineJoin = 'round';
  for (const [w, color] of [
    [53, '#564e51'],
    [50, '#c7bca4'],
    [46, '#f1dfbf'],
    [40, '#262938'],
    [37, '#666675'],
    [33, '#46485a'],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(all);
  }
  c.setLineDash([9, 9]);
  c.lineWidth = 1.5;
  c.strokeStyle = '#ede8cb';
  c.stroke(all);
  c.setLineDash([]);
  for (const x of crossings) {
    for (const y of roads) {
      const cy = y === 328 ? (x > 1304 ? 317 : 328) : x < 484 ? 620 : x > 1000 && x < 1632 ? 592 : 608;
      c.fillStyle = '#efeada';
      for (let i = -16; i <= 16; i += 5) c.fillRect(x - 8, cy + i, 16, 2);
    }
  }
  for (const x of [306, 484, 972, 1278, 1611])
    for (const y of [376, 560, 288, 656]) {
      if ((x === 306 && y === 288) || (x === 484 && y === 656)) continue;
      for (let j = -15; j <= 16; j += 5) c.fillRect(x + j, y - 6, 2, 12);
    }
  for (const [x, y] of [
    [972, 328],
    [972, 601],
    [1278, 328],
  ]) {
    for (const [radius, color] of [
      [37, '#262938'],
      [35, '#555767'],
      [20, '#ede4ca'],
      [18, '#62785a'],
      [15, '#40946b'],
      [10, '#b9af91'],
      [8, '#62bdd4'],
      [5, '#c5f9ff'],
    ] as const) {
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
    }
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#f39490' : '#fff79e';
      c.fillRect(
        x + Math.round(13 * Math.sin((i * Math.PI) / 8)),
        y + Math.round(13 * Math.cos((i * Math.PI) / 8)),
        2,
        2,
      );
    }
  }
  c.restore();
}
