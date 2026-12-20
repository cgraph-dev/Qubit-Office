import { crossings, roads } from './streets';

// Keep kerbs, centre markings and traffic on the same centre lines.
export const islands = [[972, 328], [972, 601], [1278, 328]] as const;
export const carBounds = { width: 42, height: 20 };
export const fleets = [14, 14] as const;
export const circuits = [
  'M 95 328 H 885 Q 972 328 972 409 V 544 Q 972 608 908 608 H 550 C 484 608 488 620 422 620 H 130 Q 29 620 29 555 V 434 Q 29 328 95 328 Z',
  'M 1040 328 H 1288 C 1360 328 1340 317 1424 317 H 1828 Q 1895 317 1895 388 V 550 Q 1895 608 1837 608 H 1720 C 1600 608 1620 592 1500 592 H 1040 Q 972 592 972 525 V 396 Q 972 328 1040 328 Z',
  'M 356 328 H 420 Q 484 328 484 395 V 534 Q 484 620 420 620 H 365 Q 306 620 306 548 V 390 Q 306 328 356 328 Z',
  'M 1360 328 L 1550 317 Q 1611 317 1611 385 L 1611 510 Q 1611 600 1540 594 L 1370 592 Q 1278 592 1278 510 L 1278 410 Q 1278 328 1360 328 Z',
];
// The audit uses four route classes. The current exterior has two drawable
// classes already, so keep the geometry stable and make the distinction
// visible through markings instead of redrawing the city into a grid.
export const links = [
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
// Keep the secondary streets for local access. Sending a second fleet along
// those loops used to duplicate vehicles on both through avenues.
export function trafficLine(d: string, reverse: boolean) {
  const path = samples(d);
  if (reverse) path.reverse();
  const lane = path.map((p) => {
    const heading = p.angle + (reverse ? Math.PI : 0);
    let x = p.x - 9 * Math.sin(heading), y = p.y + 9 * Math.cos(heading);
    for (const [cx, cy] of islands) {
      const dx = x - cx, dy = y - cy, dist = Math.hypot(dx, dy);
      if (dist >= 58) continue;
      // Smoothly join the circular lane and keep the vehicle's side clear.
      const radius = 38 + 20 * (dist / 58) ** 3;
      x = cx + radius * dx / dist;
      y = cy + radius * dy / dist;
    }
    return { x, y };
  });
  const result: { x: number; y: number }[] = [];
  let distance = 0;
  for (let k = 0; k < lane.length; k++) {
    const a = lane[k], b = lane[(k + 1) % lane.length];
    const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    for (; distance < length; distance++)
      result.push({ x: a.x + dx * distance / length, y: a.y + dy * distance / length });
    distance -= length;
  }
  return result.map(({ x, y }, i) => {
    const a = result[(i + result.length - 4) % result.length], b = result[(i + 4) % result.length];
    return { x, y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
  });
}
let routes: ReturnType<typeof trafficLine>[][] | undefined;
export function drive(i: number, j: number, time: number) {
  routes ??= fleets.map((_, n) => [trafficLine(circuits[n], true), trafficLine(circuits[n], false)]);
  const line = routes[i][j % 2];
  return line[Math.floor((j / fleets[i]) * line.length + time * 44) % line.length];
}
export function streetSurface() {
  return new Path2D([...circuits, ...links].join(' '));
}

export function roadHierarchy() {
  return {
    primary: new Path2D(circuits.join(' ')),
    collector: new Path2D(links.join(' ')),
  } as const;
}

export function avenues(c: CanvasRenderingContext2D) {
  c.save();
  const all = streetSurface();
  const hierarchy = roadHierarchy();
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
  // Keep the road surface continuous and smooth at close zoom. Fine grain is
  // provided by the animated exterior material pass instead of a repeating
  // pixel texture over the whole street network.
  c.strokeStyle = '#45485c';
  c.lineWidth = 33;
  c.stroke(all);
  // Primary routes receive a longer centre cadence. Collectors use a shorter
  // cadence and a cooler edge tint, which makes the hierarchy readable at a
  // glance while preserving the smooth road material at close zoom.
  c.setLineDash([18, 13]);
  c.lineWidth = 1.55;
  c.strokeStyle = '#f2e7c7d9';
  c.stroke(hierarchy.primary);
  c.setLineDash([6, 12]);
  c.lineWidth = 1.05;
  c.strokeStyle = '#d7e2d59c';
  c.stroke(hierarchy.collector);
  c.setLineDash([]);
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
  for (const [x, y] of islands) {
    for (const [radius, color] of [
      [48, '#262938'],
      [46, '#46485a'],
      [17, '#ede4ca'],
      [16, '#62785a'],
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
