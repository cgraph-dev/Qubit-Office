import { animals } from './habitats';
import { exhibits } from '../layout/venue';
import type { AreaLayout } from '../layout/types';
import type { Place } from '../layout/grounds';
import { exhibitSprite } from './exhibits';
import { departmentArt } from './departmentArt';
import type { Department } from '../layout/departments';
import { TILE } from '../constants';

type C = CanvasRenderingContext2D;
const ink = '#272b45',
  cream = '#fff1cc',
  wood = '#95543d',
  gold = '#ffc45f',
  teal = '#388c90',
  red = '#bc4157';
function brush(c: C) {
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 2, y + 2, w - 4, h - 4, color);
    r(x + 2, y + 2, w - 4, 2, '#ffffff50');
    r(x + 2, y + h - 5, w - 4, 3, '#20142755');
  }
  function oval(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    c.fill();
  }
  function tree(x: number, y: number) {
    oval(x + 3, y, 13, 4, '#1d362c52');
    r(x - 2, y - 14, 5, 14, wood);
    for (const [u, v] of [
      [-6, -14],
      [6, -15],
      [0, -22],
    ]) {
      oval(x + u, y + v, 9, 10, '#24483e');
      oval(x + u, y + v - 2, 8, 8, '#418454');
      oval(x + u - 2, y + v - 5, 5, 4, '#79b85b');
      r(x + u - 4, y + v - 7, 4, 2, '#bdd863');
    }
  }
  return { r, box, oval, tree };
}
export function paintGround(c: C, a: AreaLayout) {
  const t = a.ground;
  if (!t) return;
  const { r, box, tree } = brush(c),
    w = a.rect.w * TILE,
    h = a.rect.h * TILE;
  const path = a.kind === 'corridor';
  const colors = {
    sand: '#efc687',
    pier: '#bc8456',
    grass: '#79a558',
    court: '#589078',
    stone: '#b5afa0',
    rock: '#595572',
    pool: '#86b8c2',
  };
  r(0, 0, w, h, colors[t]);
  if (t === 'pier' || t === 'stone' || t === 'pool' || t === 'rock') {
    const step = t === 'pier' ? 9 : 16;
    for (let y = 0; y < h; y += step) {
      r(0, y, w, 1, '#362a414a');
      r(0, y + 1, w, 1, '#ffffff48');
      for (let x = ((y / step) % 2) * 16; x < w; x += t === 'pier' ? 64 : 32) {
        r(x, y, 1, step, '#23273855');
        r(x + 3, y + 3, 2, 2, '#fff6d34d');
      }
    }
  } else {
    for (let i = 0; i < (w * h) / 92; i++) {
      const x = (i * 173 + 42) % w,
        y = (i * 47 + Math.floor((i * i) / 19)) % h;
      r(x, y, 3, 1, '#384a3340');
      r(x + 2, y - 2, 2, 2, '#fffaaf73');
      if (i % 11 === 0 && t === 'grass') {
        r(x - 1, y - 2, 5, 2, cream);
        r(x, y - 3, 2, 4, gold);
      }
    }
  }
  const paving = t === 'rock' ? '#88809b' : t === 'pool' ? '#d7e8e5' : '#e4be8b';
  function lane(x: number, y: number, width: number, height: number) {
    r(x, y, width, height, '#593e4155');
    r(x + 2, y + 2, width - 4, height - 4, paving);
    for (let j = y + 4; j < y + height - 2; j += 13)
      for (let i = x + 4; i < x + width - 4; i += 18) {
        r(i, j, 12, 1, '#fffada58');
        r(i, j + 1, 1, 9, '#69423c22');
      }
  }
  if (path) {
    lane(0, 0, w, h);
    return;
  }
  // Match the opening to the navigation grid, including the wider entrance.
  const door = a.door ?? { x: a.rect.x + 6, y: a.rect.y + 11, w: 4 };
  const northEntry = door.y === a.rect.y;
  lane((door.x - a.rect.x) * TILE, northEntry ? -4 : h - 42, door.w * TILE, northEntry ? 152 : 46);
  if (!a.feature) {
    // Patios follow the same footprints as the fixtures in the collision grid.
    const planks = t === 'pier' || t === 'sand' || t === 'grass';
    for (const pad of a.blocked ?? []) {
      const x = (pad.x - a.rect.x) * TILE,
        y = (pad.y - a.rect.y) * TILE;
      const width = pad.w * TILE,
        height = pad.h * TILE + 26;
      box(x - 4, y - 5, width + 8, height + 6, planks ? '#b87e53' : '#758199');
      for (let v = y; v < y + height - 4; v += 8) {
        r(x - 1, v, width + 2, 1, '#fff2b875');
        r(x, v + 1, width, 1, '#31233365');
        r(x + 4, v + 3, 2, 2, ink);
        r(x + width - 6, v + 3, 2, 2, ink);
      }
      if (y + height < 135) lane(x + width / 2 - 13, y + height, 26, 138 - y - height);
    }
  }
  lane(10, 131, w - 20, 36);
  for (const y of [10, h - 9]) {
    const gap = door && (door.y === a.rect.y) === (y === 10) ? door : undefined;
    for (let x = 0; x < w; x += 16) {
      if (!a.door && y !== 10) continue;
      if (gap && x >= (gap.x - a.rect.x) * TILE && x < (gap.x - a.rect.x + gap.w) * TILE) continue;
      if (t === 'grass' || t === 'court') {
        box(x, y - 4, 17, 10, '#356449');
        r(x + 2, y - 4, 13, 4, '#83ba59');
        r(x + 4, y - 5, 3, 3, x % 48 ? cream : '#e88998');
      } else {
        r(x, y, 16, 3, ink);
        r(x, y - 1, 16, 2, cream);
        box(x, y - 5, 6, 12, t === 'rock' ? '#908ca5' : wood);
      }
    }
  }
  if (t === 'grass') {
    tree(13, 36);
    tree(w - 14, 36);
  }
}

// Each indoor hall has a functional backdrop, a signature pair of props and
// its own materials. Keep stage furniture clear of the two side aisles.
const halls = {
  cinema: ['screen', '#43214d'],
  theatre: ['stage', '#861d3e'],
  studio: ['sound', '#2c4966'],
  alley: ['sound', '#64246e'],
  cabaret: ['stage', '#8b2156'],
  redstreet: ['booth', '#742140'],
  vice: ['clinic', '#295463'],
  borough: ['tools', '#84523a'],
  hospital: ['beds', '#208593'],
  prison: ['guard', '#424753'],
  police: ['data', '#33497c'],
  fire: ['supply', '#b83939'],
  base: ['brief', '#485438'],
  depot: ['tools', '#445666'],
  airport: ['gate', '#256798'],
  station: ['platform', '#265558'],
  bank: ['vault', '#614a31'],
  exchange: ['trade', '#154445'],
  brokerage: ['trade', '#37487b'],
  hall: ['office', '#625075'],
  school: ['library', '#863f33'],
  tech: ['data', '#294878'],
  hotel: ['suite', '#804450'],
  homes: ['dining', '#91462e'],
  suburb: ['garden', '#40754b'],
  cafe: ['bakery', '#7a4331'],
  restaurant: ['dining', '#83302d'],
  market: ['produce', '#487943'],
  arcade: ['play', '#5c3088'],
  castle: ['shrine', '#563561'],
  cave: ['gems', '#463884'],
  dungeon: ['vault', '#513653'],
  trailers: ['camp', '#74563a'],
  port: ['supply', '#595977'],
  island: ['suite', '#20787b'],
} as const satisfies Partial<Record<Place, readonly [Department, string]>>;
export function paintFeature(c: C, id: Place) {
  const { r, box, oval, tree } = brush(c);
  c.imageSmoothingEnabled = false;
  const [family, left, right] = exhibits[id];
  function prop(item: typeof left | typeof right, x: number, y: number) {
    c.drawImage(exhibitSprite(item).base.canvas, x, y);
  }
  if (id === 'court' || id === 'football' || id === 'pingpong') {
    const pitch = id === 'football',
      table = id === 'pingpong';
    box(0, 0, 192, 80, table ? '#287177' : pitch ? '#33704d' : '#93493a');
    for (let i = 0; i < 12; i++) r(6 + 15 * i, 5, 15, 68, i % 2 ? '#ffffff0e' : '#ffe99521');
    if (table) {
      box(34, 8, 124, 62, '#2464a2');
      r(37, 39, 118, 2, cream);
      r(95, 4, 3, 70, ink);
      r(94, 4, 2, 70, cream);
      for (const x of [18, 174]) {
        r(x, 41, 4, 14, gold);
        oval(x, 35, 9, 11, ink);
        oval(x, 34, 8, 9, x === 18 ? red : teal);
      }
      return;
    }
    c.strokeStyle = cream;
    c.lineWidth = 2;
    c.strokeRect(10, 7, 172, 66);
    r(95, 7, 2, 66, cream);
    c.beginPath();
    c.ellipse(96, 40, 15, 13, 0, 0, Math.PI * 2);
    c.stroke();
    for (const x of [10, 182]) {
      c.strokeRect(x === 10 ? 10 : 158, 24, 24, 32);
      if (pitch) {
        box(x - 5, 22, 10, 36, '#98b7ac');
        for (let y = 24; y < 56; y += 4) r(x - 4, y, 8, 1, cream);
      } else {
        box(x - 4, 24, 8, 31, '#b3dce7');
        oval(x === 10 ? 17 : 175, 40, 6, 6, '#ef5933');
        oval(x === 10 ? 17 : 175, 40, 4, 4, ink);
      }
    }
    return;
  }
  if (
    id === 'marina' ||
    id === 'beach' ||
    id === 'pool' ||
    id === 'zoo' ||
    id === 'park' ||
    id === 'forest' ||
    id === 'square'
  ) {
    const pool = id === 'pool',
      sea = id === 'marina' || id === 'beach';
    if (sea || pool) {
      box(0, 0, 192, 80, '#208fa7');
      for (let y = 5; y < 74; y += 7) for (let x = y % 13; x < 180; x += 23) r(x, y, 11, 2, '#60d6cc');
    }
    if (pool) {
      for (const y of [20, 40, 60]) for (let x = 5; x < 185; x += 6) r(x, y, 5, 2, x % 4 === 1 ? cream : red);
      for (let i = 0; i < 4; i++) {
        box(1, i * 19 + 5, 10, 11, cream);
        box(181, i * 19 + 5, 10, 11, cream);
      }
    } else if (sea) {
      for (let x = 0; x < 192; x += 12) {
        r(x, 55, 11, 22, '#bb8356');
        r(x, 55, 11, 2, '#ffdc84');
        box(x, 71, 5, 9, wood);
      }
      prop(left, 12, 21);
      prop(right, 135, 27);
    } else if (id === 'square') {
      for (const radius of [37, 27, 15]) {
        oval(96, 40, radius + 8, radius, ink);
        oval(96, 39, radius + 6, radius - 1, cream);
        oval(96, 38, radius + 3, radius - 4, teal);
      }
      tree(22, 51);
      tree(168, 51);
    } else {
      oval(108, 43, 60, 32, '#48664c');
      oval(108, 41, 58, 31, '#dfba78');
      oval(108, 41, 53, 28, '#399ead');
      for (let i = 0; i < 5; i++) {
        oval(81 + i * 16, 51 + (i % 2) * 9, 6, 3, '#80ba65');
        r(80 + i * 16, 47 + (i % 2) * 9, 4, 3, '#ffbdcc');
      }
      for (const x of [12, 35, 173, 184]) tree(x, 32 + (x % 23));
      if (id === 'forest') prop('camp', 12, 33);
      if (id === 'park') {
        for (let y = 7; y < 76; y += 6) box(80, y, 32, 7, '#c28b56');
      }
      if (id === 'zoo') {
        for (let x = 4; x < 187; x += 15) box(x, 65, 6, 14, wood);
        r(4, 69, 183, 3, wood);
      }
    }
    return;
  }
  if (id === 'garden' || id === 'farm' || id === 'cemetery') {
    for (const x of [4, 108])
      for (const y of [3, 42]) {
        box(x, y, 80, 34, id === 'cemetery' ? '#47684b' : '#86492d');
        for (let j = 0; j < 4; j++) {
          const u = x + 9 + j * 18;
          if (id === 'cemetery') {
            box(u, y + 5, 12, 19, '#9b95ab');
            r(u + 3, y + 10, 6, 2, ink);
            r(u + 5, y + 7, 2, 9, ink);
            r(u - 2, y + 24, 16, 4, '#72687e');
          } else
            for (const v of [y + 10, y + 23]) {
              oval(u + 4, v, 8, 5, '#345732');
              oval(u + 2, v - 2, 6, 4, '#82b945');
              oval(u + 5, v - 3, 4, 3, id === 'farm' ? '#ff8b38' : [cream, red, '#e995cc', gold][j]);
            }
        }
      }
    return;
  }
  const [fixture, accent] = halls[id];
  box(0, 0, 192, 80, accent);
  for (let x = 6; x < 190; x += 12) {
    r(x, 4, 6, 68, '#130d2538');
    r(x, 4, 1, 61, '#ffffff29');
  }
  if (family === 'stage' || id === 'redstreet') {
    for (let i = 0; i < 8; i++) {
      r(3 + i * 5, 2, 5, 50 - i * 5, i % 2 ? red : '#781435');
      r(184 - i * 5, 2, 5, 50 - i * 5, i % 2 ? red : '#781435');
    }
    for (let j = 12; j < 190; j += 24) oval(j, 5, 11, 5, gold);
  } else if (family === 'depot' || id === 'station' || id === 'airport') {
    for (const x of [3, 142]) {
      box(x, 4, 47, 51, '#8294a8');
      for (let i = 7; i < 54; i += 5) r(x + 2, i, 43, 2, '#303652');
    }
    for (let i = 0; i < 18; i++) r(5 + i * 10, 66, 6, 8, gold);
  } else if (family === 'grove' || family === 'inn' || family === 'tide') {
    for (let i = 0; i < 18; i++) {
      r(6 + i * 10, 2, 10, 9, i % 2 ? cream : accent);
      oval(11 + i * 10, 11, 5, 4, i % 2 ? cream : accent);
    }
  } else {
    for (const x of [4, 141]) {
      box(x, 6, 47, 63, '#30243f');
      r(x + 3, 9, 41, 3, gold);
    }
  }
  c.drawImage(departmentArt(fixture).base.canvas, 48, 3);
  box(2, 54, 188, 23, accent);
  r(4, 56, 184, 3, gold);
  prop(left, 4, 19);
  prop(right, 140, 19);
  for (let x = 9; x < 188; x += 12) r(x, 68, 4, 2, cream);
}

// Draw only the moving parts. A ball is put in play by an occupied practice spot,
// never by an absent visitor or an agent still on the way onto the field.
export function animateFeature(c: C, id: Place, t: number, visitor: number | null) {
  const { r, oval } = brush(c);
  const wave = Math.sin(t * 3);
  if (id === 'zoo') {
    for (let i = 0; i < 2; i++) {
      c.save();
      c.translate(i * 96 + 1, 7);
      c.scale(0.52, 0.62);
      animals(c, i === 0 ? 0 : 3, t, visitor !== null && visitor < 96 === (i === 0) ? 0.8 : 0);
      c.restore();
    }
  } else if (id === 'football' || id === 'court' || id === 'pingpong') {
    const left = visitor !== null && visitor < 96;
    const p = visitor === null ? 0.5 : (1 - Math.cos(t * 2.7)) / 2;
    const x = visitor === null ? 96 : visitor + ((left ? 175 : 17) - visitor) * p;
    const y = 40;
    const height = (id === 'football' ? 5 : 30) * 4 * p * (1 - p);
    oval(x, y + 2, 5, 2, '#192e4455');
    const radius = id === 'pingpong' ? 3 : 5;
    oval(x, y - height, radius + 1, radius + 1, ink);
    oval(x, y - height, radius, radius, id === 'court' ? '#ff8b38' : cream);
    r(x - 2, y - height - 3, 2, 2, '#ffffff');
    if (id === 'football') r(x - 1, y - height - 1, 3, 3, ink);
  } else if (id === 'square') {
    for (let i = -4; i <= 4; i++) {
      const p = (t * 1.1 + Math.abs(i) * 0.19) % 1;
      r(95 + i * 7 * p, 36 - 92 * p * (1 - p) + i * i * 0.5, 3, 4, '#a4fcff');
    }
  } else if (['pool', 'park', 'marina', 'forest', 'beach'].includes(id)) {
    const pool = id === 'pool',
      pond = id === 'park' || id === 'forest';
    for (let i = 0; i < 12; i++) {
      const x = ((t * 11 + i * 37) % (pond ? 37 : 166)) + (pond ? (i % 2 ? 108 : 53) : 7);
      r(x, 11 + ((i * 19) % (pool ? 60 : 34)) + wave, 6, 1, '#e1ffffab');
    }
    if (pond) {
      const x = 124 + Math.sin(t * 0.6) * 15;
      oval(x, 38, 7, 4, cream);
      oval(x + 4, 34, 4, 4, cream);
      r(x + 6, 34, 4, 2, gold);
      r(x + 4, 33, 1, 1, ink);
    }
  } else if (id === 'cinema' || id === 'studio') {
    r(58, 12, 76, 31, '#30365e');
    oval(114, 23, 7, 7, gold);
    for (let i = 0; i < 38; i++) {
      const h = Math.round(12 + 6 * Math.sin(t + i * 0.27) + 4 * Math.cos(i * 0.52 + t));
      r(58 + i * 2, 43 - h, 2, h, '#527e98');
      r(58 + i * 2, 43 - h, 2, 2, '#ffecaf');
    }
  } else if (id in halls) {
    for (let j = 0; j < 15; j++)
      r(9 + j * 12, 68, 4, 2, (Math.floor(t * 5) + j) % 5 === 0 ? '#fffbd9' : '#f3a955');
  } else {
    for (let j = 0; j < 5; j++) r(15 + j * 39, 24 + Math.sin(t + j) * 8, 3, 2, '#ffe9a7');
  }
}
