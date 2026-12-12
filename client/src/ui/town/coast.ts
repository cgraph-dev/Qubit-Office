import { dock, tide } from './waterfront';
import { building } from './architecture';
import { propSprite } from '../../world/render/props';
import type { ExteriorProp } from '../../world/layout/types';
import { outdoors } from './outdoors';
import { facade } from './facades';
import type { WalkGrid } from '../../world/path/grid';
export function coast(
  doors: Record<string, [number, number, number, number]>,
  lanes: string[],
  network: WalkGrid,
  art?: HTMLImageElement,
) {
  const tile = document.createElement('canvas');
  tile.width = 3600;
  tile.height = 2400;
  const c = tile.getContext('2d')!;
  c.scale(3, 3);
  let seed = 762;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const disc = (x: number, y: number, s: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
  };
  function prop(kind: ExteriorProp['kind'], x: number, y: number, k = 0.55) {
    const s = propSprite({ kind, x, y, seed: rand(100) });
    c.drawImage(s.canvas, x - s.ax * k, y - s.ay * k, s.canvas.width * k, s.canvas.height * k);
  }
  function line(path: Path2D, width: number, color: string, dash: number[] = []) {
    c.setLineDash(dash);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(path);
    c.setLineDash([]);
  }
  const ink = '#242437',
    stone = '#cec1aa',
    cream = '#fff0c8';
  const depth = c.createLinearGradient(0, 633, 0, 800);
  depth.addColorStop(0, '#31c8c0');
  depth.addColorStop(0.42, '#0e99c7');
  depth.addColorStop(1, '#095caa');
  c.fillStyle = depth;
  c.fillRect(0, 0, 1200, 800);
  c.save();
  c.translate(0, 630);
  tide(c, 1200, 170, 0);
  c.restore();
  for (let i = 0; i < 6800; i++)
    r(rand(1200), 620 + rand(180), 1 + rand(6), 1, rand(3) ? '#348bb4' : '#78cecf');
  const shore = new Path2D(
    'M0 0H1200V748H1000V700Q1000 800 884 748L892 641H832L808 669H760L732 638H420L318 672V773H0Z',
  );
  line(shore, 30, '#38ddeb55');
  line(shore, 13, '#b3ffea99');
  c.fillStyle = '#82ad59';
  c.fill(shore);
  line(shore, 8, '#525267');
  line(shore, 6, stone);
  line(shore, 5, '#837562', [1, 6]);
  c.save();
  c.clip(shore);
  for (const [x, y, w, h, color] of [
    [0, 0, 170, 306, '#376d4b'],
    [830, 0, 370, 158, '#c7e4f6'],
    [290, 149, 744, 474, '#bdb39b'],
    [836, 389, 192, 153, '#54445d'],
    [0, 505, 312, 258, '#7f7976'],
    [1010, 616, 190, 124, '#848388'],
  ] as const) {
    r(x, y, w, h, color);
    for (let j = 0; j < h; j += 6)
      for (let k = 0; k < w; k += 9) r(x + k, y + j, 8, 5, rand(2) ? '#fffcd71c' : '#3126330e');
  }
  for (let i = 0; i < 16000; i++) r(rand(1200), rand(763), 2, 1, i % 2 ? '#ffffff26' : '#26332a30');
  for (let y = 0; y < 780; y += 11)
    for (let x = rand(14); x < 1200; x += 14) {
      if (
        rand(4) === 1 ||
        Object.values(doors).some(
          ([a, b, w, h]) => Math.abs(a - x) < w / 2 + 3 && y > b - h - 3 && y < b + 13,
        )
      )
        continue;
      if (network.nearestWalkable(Math.round(x / 4), Math.round(y / 4), 2)) continue;
      if (x < 165 || y < 130 || x > 1040 || rand(3) === 0)
        prop(y < 160 || x > 1020 ? 'pine' : 'tree', x, y, 0.4 + rand(30) / 100);
      else prop(rand(2) ? 'flowers' : 'bush', x, y);
    }
  c.restore();
  const water = new Path2D('M78 -20 Q43 52 98 77 T64 178 Q-10 230 20 323');
  line(water, 35, '#527954');
  line(water, 29, '#80e1d3');
  line(water, 24, '#308dbc');
  for (let y = 0; y < network.h; y++)
    for (let x = 0; x < network.w; x++)
      if (network.walkable(x, y)) {
        r(x * 4 - 4, y * 4 - 4, 9, 9, '#b1a08a');
        r(x * 4 - 3.5, y * 4 - 3.5, 8, 8, '#e1cfad');
      }
  c.lineJoin = 'round';
  const roads = new Path2D(
    lanes.slice(0, 4).join(' ') +
      ' M 294 328H442 M480 28V149 M674 30V138 M294 434H266V328 M410 537H290Q270 537 270 568V625 M1029 533H1170 M954 618H1199',
  );
  for (const [n, col] of [
    [31, ink],
    [30, stone],
    [27, cream],
    [24, ink],
    [22, '#484b5d'],
  ] as const)
    line(roads, n, col);
  line(roads, 1, '#ffecbc', [6, 5]);
  for (const [x, y] of [
    [530, 288],
    [614, 306],
    [824, 308],
    [128, 491],
    [185, 491],
    [454, 537],
    [292, 329],
    [618, 618],
    [535, 618],
    [595, 29],
    [947, 618],
    [357, 328],
    [735, 138],
  ]) {
    for (let j = -10; j <= 10; j += 2.5) r(x - 5, y + j, 10, 1.3, cream);
    prop('lamp', x - 8, y - 10, 0.45);
    prop('lamp', x + 8, y + 12, 0.45);
  }
  for (const [x, y] of [
    [534, 537],
    [748, 308],
    [1029, 470],
  ]) {
    for (const [s, k] of [
      [16, ink],
      [15, stone],
      [14, '#47485b'],
      [7, cream],
      [6, '#417853'],
      [3, '#83ccd3'],
    ] as const)
      disc(x, y, s, k);
  }
  const rail = new Path2D(lanes.slice(4).join(' '));
  line(rail, 16, '#211d3644');
  line(rail, 12, ink);
  line(rail, 10, '#78747b');
  line(rail, 9, '#373542', [2, 2]);
  line(rail, 6, '#b0a998');
  line(rail, 4, '#353441');
  for (const x of [499, 531, 580, 655, 692, 743]) {
    r(x, 632, 13, 71, ink);
    for (let j = 0; j < 14; j++) r(x + 1, 633 + j * 5, 11, 4, '#b78150');
  }
  for (const [x, y] of [
    [399, 735],
    [850, 732],
    [343, 713],
  ]) {
    disc(x, y, 28, '#62bfc6');
    disc(x, y, 24, '#665851');
    disc(x, y, 20, '#76a453');
    for (let i = 0; i < 12; i++) prop('rock', x + 21 * Math.cos(i * 0.52), y + 22 * Math.sin(i * 0.52), 0.5);
    prop('tree', x + 12, y);
    if (x === 399) {
      for (let j = 0; j < 38; j++) r(x - 8 + j / 10, y - j, 16 - j / 5, 1, j % 14 < 7 ? '#bf3e37' : cream);
      r(x - 7, y - 42, 14, 9, ink);
      r(x - 5, y - 40, 10, 5, '#ffd250');
      disc(x, y - 44, 5, '#9b3028');
    }
  }
  for (const [id, [x, y, w, h]] of Object.entries(doors)) {
    c.save();
    if (id === 'forest') {
      for (let j = 0; j < 80; j++) {
        const u = x - w / 2 + rand(w);
        if (Math.abs(u - 78) > 22) prop('pine', u, y - h + rand(h), 0.67);
      }
    } else if (outdoors.some((o) => o === id)) {
      // Live activity areas are composed after the static terrain.
    } else if (id === 'port') {
      dock(c);
    } else if (id === 'square') {
      disc(x, y - 40, 39, '#527041');
      disc(x, y - 40, 34, '#f3d9aa');
      for (let j = 0; j < 12; j++)
        prop('flowers', x + 34 * Math.cos(j * 0.524), y - 37 + 35 * Math.sin(j * 0.524));
      for (const [radius, col] of [
        [19, ink],
        [18, cream],
        [16, '#4699c5'],
        [13, '#6ed3e0'],
        [7, '#ede2c5'],
        [4, '#549fd6'],
      ] as const)
        disc(x, y - 40, radius, col);
      r(x - 2, y - 58, 4, 18, cream);
      disc(x, y - 58, 5, '#fec754');
    } else if (id === 'cemetery') {
      const l = x - w / 2;
      r(l, y - h, w, h, '#4e674f');
      r(x - 4, y - h + 10, 8, h - 10, '#b19b7c');
      r(l + 6, y - 33, w - 12, 7, '#b19b7c');
      for (const k of [-1, 1]) {
        for (let i = 0; i < 32; i++) {
          r(x + k * (6 + i * 1.2), y - 6, 0.65, 6, ink);
          r(x + k * (6 + i * 1.2), y - h, 0.65, 6, ink);
        }
        for (const y0 of [y - 49, y - 16])
          for (const dx of [15, 29]) {
            const u = x + k * dx;
            r(u - 4, y0 - 7, 8, 11, ink);
            r(u - 3, y0 - 7, 6, 10, '#938c9e');
            disc(u, y0 - 7, 3, '#b8b2bc');
            r(u - 1, y0 - 6, 2, 4, ink);
            r(u - 2, y0 - 5, 4, 1, ink);
            prop('flowers', u + 3, y0 + 5, 0.37);
          }
        prop('pine', x + k * 37, y - 40, 0.6);
      }
    } else if (['cave', 'dungeon', 'zoo', 'port'].includes(id)) {
      c.translate(x - w / 2, y - h);
      c.scale(w / 122, h / 65);
      facade(c, id, 2);
    } else if (id !== 'court' && id !== 'football') {
      r(x - w / 2 - 2, y - h + 5, w + 4, h - 1, stone);
      const slot = [
        'hotel',
        'theatre',
        'castle',
        'hall',
        'hospital',
        'police',
        'cafe',
        'market',
        'homes',
      ].indexOf(id);
      if (art && slot >= 0) {
        c.save();
        c.shadowOffsetX = 8;
        c.shadowOffsetY = 9;
        c.shadowColor = '#18213c66';
        const cuts = [0, 404, 836, 1254],
          row = Math.floor(slot / 3);
        c.drawImage(art, (slot % 3) * 418, cuts[row], 418, cuts[row + 1] - cuts[row], x - w / 2, y - h, w, h);
        c.restore();
      } else building(c, id, x, y, w, h);
      for (const dx of [-0.42, 0.42]) {
        prop('bush', x + dx * w, y + 2, 0.45);
        prop('flowers', x + dx * w + 4, y + 3, 0.43);
      }
    }
    c.restore();
  }
  return tile;
}
